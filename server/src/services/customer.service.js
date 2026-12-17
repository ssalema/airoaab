/**
 * BlueAab customers: lookup, update requests and admin actions.
 * A lookup does not prove identity. Only the CAPTCHA and rate limits slow down guessing.
 */
import { Customer } from '../models/Customer.js';
import { CustomerUpdateRequest } from '../models/CustomerUpdateRequest.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { ApiError } from '../utils/ApiError.js';
import { hold, inTransaction } from '../utils/concurrency.js';
import { signCustomerToken } from '../utils/tokens.js';
import { logActivity } from './activity.service.js';
import { listEmails, queueEmail } from './email.service.js';
import { presentPrivateAsset } from './storage.service.js';
import { warrantyOf } from './warranty.service.js';

export const fieldError = (status, field, message) => new ApiError(status, message, [{ field, message }]);
export const customerSnapshot = ({ name, mobile, email, address }) => ({ name, mobile, email, address });

export const mobileTaken = () =>
  fieldError(409, 'mobile', 'This mobile number is already registered. Go back and enter it again to open your customer profile.');

/** Gets the customer and locks them until the transaction ends. */
export async function holdCustomer(id, session) {
  const customer = await hold(Customer, { _id: id }, session);
  if (!customer) throw ApiError.unauthorized('Your session has ended. Please enter your details again.');
  return customer;
}

/* ---------- lookup ---------- */

/** Starts a customer session. A new mobile number returns `exists: false`; an unknown ID is an error. */
export async function lookupCustomer({ mobile, customerId }) {
  const customer = await Customer.findOne(customerId ? { customerId } : { mobile }).lean();
  if (!customer) {
    if (customerId) throw fieldError(404, 'customerId', 'No customer found with this Customer ID. Please check and try again.');
    return { exists: false };
  }
  return { exists: true, token: signCustomerToken(customer._id), profile: await customerProfile(customer) };
}

/* ---------- what the customer sees ---------- */

export async function customerProfile(customer) {
  const [registrations, open, pendingUpdate, setting] = await Promise.all([
    ProductRegistration.find({ customerRef: customer._id }).sort({ createdAt: -1 }).lean(),
    InstallationRequest.find({ customerRef: customer._id, active: true }).select('registration number').lean(),
    CustomerUpdateRequest.exists({ customerRef: customer._id, active: true }),
    WarrantySetting.getSingleton(),
  ]);
  const openInstallation = new Map(open.map((r) => [String(r.registration), r.number]));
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
      status: r.status,
      warranty: warrantyOf(r, setting),
      openInstallation: openInstallation.get(String(r._id)) ?? '',
    })),
  };
}

/* ---------- requests to change email or address ---------- */

const updateAlreadyOpen = () => new ApiError(409, 'A request to change your details is already being reviewed. We will contact you once it is decided.');

const updateReceipt = ({ customerId, current, createdAt }) => ({ customerId, emailSentTo: current.email, createdAt });

export async function requestUpdate({ email, address, reason, requestId }, customer) {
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

  const requested = { email: email === customer.email ? '' : email, address: address === customer.address ? '' : address };
  if (!requested.email && !requested.address) {
    throw fieldError(400, email ? 'email' : 'address', 'This is the same as the details we already have.');
  }

  let record;
  try {
    [record] = await inTransaction(async (session) => {
      const now = await holdCustomer(customer._id, session);
      const details = {
        customerRef: now._id,
        customerId: now.customerId,
        customer: customerSnapshot(now),
        current: { email: now.email, address: now.address },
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
  const record = await CustomerUpdateRequest.findOneAndUpdate(
    { _id: id, status: 'pending' },
    { $set: { status, active: false, decidedAt: new Date(), decidedBy: actor.name }, $push: { statusHistory: { status, note, byName: actor.name } } },
    { returnDocument: 'after' },
  ).lean();
  if (!record) {
    if (await CustomerUpdateRequest.exists({ _id: id })) throw ApiError.conflict('This request has already been decided');
    throw ApiError.notFound('Customer update request not found');
  }
  const { email, address } = record.requested;
  if (status === 'approved') {
    try {
      await Customer.updateOne({ _id: record.customerRef }, { $set: { ...(email && { email }), ...(address && { address }) } });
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

/** The customer with all their records. */
export async function getCustomer(id) {
  const customer = await findCustomer(id);
  const own = (Model) => Model.find({ customerRef: customer._id }).sort({ createdAt: -1 }).select('-requestId -remarks -unitKey').lean();
  const [registrations, installations, services, updates, setting] = await Promise.all([
    own(ProductRegistration), own(InstallationRequest), own(ServiceRequest), own(CustomerUpdateRequest), WarrantySetting.getSingleton(),
  ]);
  return {
    ...customer,
    registrations: registrations.map((r) => ({ ...r, invoice: presentPrivateAsset(r.invoice), warranty: warrantyOf(r, setting) })),
    installations,
    services: services.map(({ photos, ...r }) => ({ ...r, photoCount: photos.length })),
    updates,
    emails: await listEmails([customer._id, ...[...registrations, ...installations, ...services, ...updates].map((r) => r._id)]),
  };
}

/** Deletes a customer without records. The Customer ID is never reused. */
export async function deleteCustomer(id, actor) {
  const customer = await inTransaction(async (session) => {
    const found = await findCustomer(id, session);
    for (const Model of [ProductRegistration, InstallationRequest, ServiceRequest, CustomerUpdateRequest]) {
      if (await Model.exists({ customerRef: found._id }).session(session)) throw ApiError.conflict('This customer has registered products or requests, so it cannot be deleted.');
    }
    await Customer.deleteOne({ _id: found._id }).session(session);
    return found;
  });
  logActivity({ action: 'customer.delete', entity: 'customers', label: customer.customerId, summary: 'Customer deleted', actor });
}
