/**
 * BlueAab customers: lookup, update requests and admin actions.
 * A customer is registered once their Customer ID is issued. A lookup emails an OTP, which opens their session.
 */
import { Customer } from '../models/Customer.js';
import { CustomerUpdateRequest } from '../models/CustomerUpdateRequest.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { billingAddressOf, installationPlaceOf } from '../utils/addresses.js';
import { ApiError } from '../utils/ApiError.js';
import { hold, inTransaction } from '../utils/concurrency.js';
import { buildPaginationMeta, escapeRegex, sortSpec } from '../utils/query.js';
import { assertReason, reasonOf } from '../utils/statusReason.js';
import { signCustomerToken } from '../utils/tokens.js';
import { logActivity } from './activity.service.js';
import { checkCode, startVerification } from './customerCode.service.js';
import { listEmails, queueEmail } from './email.service.js';
import { presentPrivateAsset } from './storage.service.js';
import { warrantyOf } from './warranty.service.js';

export const fieldError = (status, field, message) => new ApiError(status, message, [{ field, message }]);
export const customerSnapshot = (customer) => {
  const { name, contactNumber, email } = customer;
  return { name, contactNumber, email, billingAddress: billingAddressOf(customer) };
};

export const contactNumberTaken = () =>
  fieldError(409, 'contactNumber', 'This contact number is already registered. Please continue as an Already Registered Customer.');
const registrationPending = () =>
  fieldError(409, 'contactNumber', 'A registration with this contact number is already being reviewed. We will contact you once it is decided.');

const hasOpenRegistration = (customerRef, session = null) => ProductRegistration.exists({ customerRef, active: true }).session(session);

/** registered: has a Customer ID. pending: first registration under review. new: unknown, or rejected before. */
export async function contactNumberStatus(contactNumber) {
  const customer = await Customer.findOne({ contactNumber }).select('customerId').lean();
  if (!customer) return 'new';
  if (customer.customerId) return 'registered';
  return (await hasOpenRegistration(customer._id)) ? 'pending' : 'new';
}

export async function assertNewContactNumber(contactNumber) {
  const status = await contactNumberStatus(contactNumber);
  if (status === 'registered') throw contactNumberTaken();
  if (status === 'pending') throw registrationPending();
}

/** Saves a customer without a Customer ID. After a rejected registration, the new details replace the old ones. */
export async function holdNewCustomer({ name, contactNumber, email, billingAddress }, session) {
  const known = await hold(Customer, { contactNumber }, session);
  if (!known) return (await Customer.create([{ name, contactNumber, email, billingAddress }], { session }))[0];
  if (known.customerId) throw contactNumberTaken();
  if (await hasOpenRegistration(known._id, session)) throw registrationPending();
  return Customer.findOneAndUpdate({ _id: known._id }, { $set: { name, email, billingAddress } }, { session, returnDocument: 'after' }).lean();
}

/** Gets the customer and locks them until the transaction ends. */
export async function holdCustomer(id, session) {
  const customer = await hold(Customer, { _id: id }, session);
  if (!customer) throw ApiError.unauthorized('Your session has ended. Please enter your details again.');
  return customer;
}

/* ---------- lookup ---------- */

/** Emails an OTP to a registered customer. Another contact number returns `exists: false`; an unknown ID is an error. */
export async function lookupCustomer({ contactNumber, customerId }) {
  const customer = await Customer.findOne(customerId ? { customerId } : { contactNumber }).lean();
  if (!customer?.customerId) {
    if (customerId) throw fieldError(404, 'customerId', 'No customer found with this Customer ID. Please check and try again.');
    return { exists: false, pending: Boolean(customer && (await hasOpenRegistration(customer._id))) };
  }
  return { exists: true, ...(await startVerification(customer)) };
}

/** The correct OTP starts the customer's session. */
export async function verifyCustomer(input) {
  const customer = await Customer.findById(await checkCode(input)).lean();
  if (!customer) throw ApiError.notFound('Customer not found');
  return { token: signCustomerToken(customer._id), profile: await customerProfile(customer) };
}

/* ---------- what the customer sees ---------- */

/** Requests of each type shown in the customer's history. */
const HISTORY_LIMIT = 20;

const historyEntry = (type) => (r) => ({
  _id: r._id,
  type,
  number: r.number ?? '',
  product: r.product ? { modelNumber: r.product.modelNumber, serialNumber: r.product.serialNumber } : null,
  requested: r.requested ?? null,
  status: r.status,
  reason: reasonOf(r),
  scheduledDate: r.scheduledDate ?? null,
  createdAt: r.createdAt,
});

export async function customerProfile(customer) {
  const history = (Model) =>
    Model.find({ customerRef: customer._id }).sort({ createdAt: -1 }).limit(HISTORY_LIMIT)
      .select('number product requested status statusReason statusHistory scheduledDate createdAt').lean();
  const [registrations, tickets, pendingUpdate, setting, installations, services, updates] = await Promise.all([
    ProductRegistration.find({ customerRef: customer._id }).sort({ createdAt: -1 }).lean(),
    InstallationRequest.find({ customerRef: customer._id, status: { $ne: 'cancelled' } }).select('registration number status active').sort({ active: 1 }).lean(),
    CustomerUpdateRequest.exists({ customerRef: customer._id, active: true }),
    WarrantySetting.getSingleton(),
    history(InstallationRequest),
    history(ServiceRequest),
    history(CustomerUpdateRequest),
  ]);
  // The ticket that prevents another one: open or completed. An open one comes last, so it wins.
  const installation = new Map(tickets.map((r) => [String(r.registration), { number: r.number, status: r.status }]));
  return {
    customerId: customer.customerId,
    ...customerSnapshot(customer),
    pendingUpdate: Boolean(pendingUpdate),
    products: registrations.map((r) => ({
      _id: r._id,
      name: r.productName,
      modelNumber: r.modelNumber,
      serialNumber: r.serialNumber,
      purchaseDate: r.purchaseDate,
      dealerName: r.dealerName,
      ...installationPlaceOf(r, customer),
      status: r.status,
      reason: reasonOf(r),
      warranty: warrantyOf(r, setting),
      installation: installation.get(String(r._id)) ?? null,
    })),
    requests: [
      ...installations.map(historyEntry('installation')),
      ...services.map(historyEntry('service')),
      ...updates.map(historyEntry('update')),
    ].sort((a, b) => b.createdAt - a.createdAt),
  };
}

/* ---------- requests to change email or billing address ---------- */

const updateAlreadyOpen = () => new ApiError(409, 'A request to change your details is already being reviewed. We will contact you once it is decided.');

const updateReceipt = ({ customerId, current, createdAt }) => ({ customerId, emailSentTo: current.email, createdAt });

export async function requestUpdate({ email, billingAddress, reason, requestId }, customer) {
  // The record this form already created, if it was sent before.
  const findRepeat = () => (requestId ? CustomerUpdateRequest.findOne({ requestId, customerRef: customer._id }).lean() : null);
  /** The open request may come from this same form, sent twice. */
  const refuseOpen = async () => {
    const saved = await findRepeat();
    if (saved) return updateReceipt(saved);
    throw updateAlreadyOpen();
  };
  const [repeat, open] = await Promise.all([findRepeat(), CustomerUpdateRequest.exists({ customerRef: customer._id, active: true })]);
  if (repeat) return updateReceipt(repeat);

  // Check first, so the answer does not reveal the details on record.
  if (open) return refuseOpen();

  const requested = { email: email === customer.email ? '' : email, billingAddress: billingAddress === billingAddressOf(customer) ? '' : billingAddress };
  if (!requested.email && !requested.billingAddress) {
    throw fieldError(400, email ? 'email' : 'billingAddress', 'This is the same as the details we already have.');
  }

  let record;
  try {
    [record] = await inTransaction(async (session) => {
      const now = await holdCustomer(customer._id, session);
      const details = {
        customerRef: now._id,
        customerId: now.customerId,
        customer: customerSnapshot(now),
        current: { email: now.email, billingAddress: billingAddressOf(now) },
        requested,
        reason,
        requestId,
        statusHistory: [{ status: 'pending', byName: 'Website' }],
      };
      return CustomerUpdateRequest.create([details], { session });
    });
  } catch (err) {
    if (err?.code === 11000) return refuseOpen();
    throw err;
  }
  logActivity({ action: 'update.create', entity: 'updates', entityId: record._id, label: record.customerId, summary: `Customer update request from ${customer.name}` });
  await queueEmail('updateReceived', record.toObject(), { entity: 'updates' });
  return updateReceipt(record);
}

/** Approves or rejects a request, once. */
export async function decideUpdate(id, { status, note }, actor) {
  if (!['approved', 'rejected'].includes(status)) throw fieldError(400, 'status', 'Approve or reject this request');
  assertReason(status, note);
  const record = await CustomerUpdateRequest.findOneAndUpdate(
    { _id: id, status: 'pending' },
    { $set: { status, statusReason: status === 'rejected' ? note : '', active: false, decidedAt: new Date(), decidedBy: actor.name }, $push: { statusHistory: { status, note, byName: actor.name } } },
    { returnDocument: 'after' },
  ).lean();
  if (!record) {
    if (await CustomerUpdateRequest.exists({ _id: id })) throw ApiError.conflict('This request has already been decided');
    throw ApiError.notFound('Customer update request not found');
  }
  // Only older requests have `address`.
  const { email, billingAddress, address } = record.requested;
  if (status === 'approved') {
    try {
      await Customer.updateOne({ _id: record.customerRef }, { $set: { ...(email && { email }), ...(billingAddress && { billingAddress }), ...(address && { address }) } });
    } catch (err) {
      // Not applied, so reopen it for another try.
      await CustomerUpdateRequest.updateOne({ _id: id }, { $set: { status: 'pending', active: true, decidedAt: null, decidedBy: '' }, $pop: { statusHistory: 1 } });
      throw err;
    }
  }
  logActivity({ action: 'updates.status', entity: 'updates', entityId: record._id, label: record.customerId, summary: `Customer update request ${status}`, actor });
  // Also tell the old address, in case the owner did not ask for this.
  const recipients = new Set([record.current.email, status === 'approved' ? email : ''].filter(Boolean));
  for (const to of recipients) await queueEmail('updateDecision', record, { entity: 'updates', to, note });
}

/* ---------- admin ---------- */

async function findCustomer(id, session = null) {
  const customer = await Customer.findById(id).session(session).lean();
  if (!customer) throw ApiError.notFound('Customer not found');
  return customer;
}

/** Customers with their product counts. `registered`: true for those with a Customer ID, false for those still waiting for one. */
export async function listCustomers({ page, limit, search, sort, order, registered }) {
  const filter = {};
  if (registered !== undefined) filter.customerId = registered ? { $type: 'string' } : { $not: { $type: 'string' } };
  if (search) {
    const $regex = escapeRegex(search);
    filter.$or = ['customerId', 'name', 'contactNumber', 'email'].map((field) => ({ [field]: { $regex, $options: 'i' } }));
  }
  const [customers, total] = await Promise.all([
    Customer.find(filter).select('customerId name contactNumber email address createdAt').sort(sortSpec(sort, order))
      .skip((page - 1) * limit).limit(limit).maxTimeMS(10_000).lean(),
    Customer.countDocuments(filter).maxTimeMS(10_000),
  ]);
  const counts = await ProductRegistration.aggregate([
    { $match: { customerRef: { $in: customers.map((c) => c._id) } } },
    { $group: { _id: '$customerRef', products: { $sum: 1 }, approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } } } },
  ]);
  const byCustomer = new Map(counts.map((c) => [String(c._id), c]));
  const items = customers.map((c) => {
    const { products = 0, approved = 0 } = byCustomer.get(String(c._id)) ?? {};
    return { ...c, customerId: c.customerId ?? '', products, approvedProducts: approved };
  });
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

/** The customer with all their records. */
export async function getCustomer(id) {
  const customer = await findCustomer(id);
  const own = (Model) => Model.find({ customerRef: customer._id }).sort({ createdAt: -1 }).select('-requestId -remarks -unitKey').lean();
  const [registrations, installations, services, updates, setting] = await Promise.all([
    own(ProductRegistration), own(InstallationRequest), own(ServiceRequest), own(CustomerUpdateRequest), WarrantySetting.getSingleton(),
  ]);
  const withReason = (r) => ({ ...r, statusReason: reasonOf(r) });
  return {
    ...customer,
    customerId: customer.customerId ?? '',
    billingAddress: billingAddressOf(customer),
    registrations: registrations.map((r) => ({ ...withReason(r), invoice: presentPrivateAsset(r.invoice), warranty: warrantyOf(r, setting) })),
    installations: installations.map(withReason),
    services: services.map(({ photos, ...r }) => ({ ...withReason(r), photoCount: photos.length })),
    updates: updates.map(withReason),
    emails: await listEmails([customer._id, ...[...registrations, ...installations, ...services, ...updates].map((r) => r._id)]),
  };
}

/** Deletes a customer without records. */
export async function deleteCustomer(id, actor) {
  const customer = await inTransaction(async (session) => {
    const found = await findCustomer(id, session);
    for (const Model of [ProductRegistration, InstallationRequest, ServiceRequest, CustomerUpdateRequest]) {
      if (await Model.exists({ customerRef: found._id }).session(session)) throw ApiError.conflict('This customer has registered products or requests, so it cannot be deleted.');
    }
    await Customer.deleteOne({ _id: found._id }).session(session);
    return found;
  });
  logActivity({ action: 'customer.delete', entity: 'customers', label: customer.customerId || customer.name, summary: 'Customer deleted', actor });
}
