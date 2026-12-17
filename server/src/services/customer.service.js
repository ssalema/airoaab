/**
 * BlueAab customers. A returning customer is looked up by mobile number or Customer ID and gets a short
 * session for the BlueAab forms. Customer IDs run in sequence, so anyone could type the next one: such a
 * lookup shows personal details partly hidden. The owner recognises them, a stranger learns nothing usable.
 */
import { Customer } from '../models/Customer.js';
import { CustomerUpdateRequest } from '../models/CustomerUpdateRequest.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { ApiError } from '../utils/ApiError.js';
import { maskCustomer, maskSerial } from '../utils/mask.js';
import { signCustomerToken } from '../utils/tokens.js';
import { logActivity } from './activity.service.js';
import { listEmails, queueEmail } from './email.service.js';
import { allocateNumber } from './numbering.service.js';
import { presentPrivateAsset } from './storage.service.js';
import { warrantyOf } from './warranty.service.js';

export const fieldError = (status, field, message) => new ApiError(status, message, [{ field, message }]);
export const customerSnapshot = ({ name, mobile, email, address }) => ({ name, mobile, email, address });

const mobileTaken = () =>
  fieldError(409, 'mobile', 'This mobile number is already registered. Go back and enter it again to open your customer profile.');

/** Saves a new customer under the next Customer ID. Called only while saving their first product. */
export async function createCustomer(details) {
  if (await Customer.exists({ mobile: details.mobile })) throw mobileTaken();
  try {
    return await Customer.create({ ...details, customerId: await allocateNumber('customer') });
  } catch (err) {
    // Two first registrations with the same mobile number at the same moment.
    if (err?.code === 11000) throw mobileTaken();
    throw err;
  }
}

/* ---------- lookup ---------- */

/** A new mobile number answers `exists: false`; an unknown Customer ID is an error. */
export async function lookupCustomer({ mobile, customerId }) {
  const customer = await Customer.findOne(customerId ? { customerId } : { mobile }).lean();
  if (!customer) {
    if (customerId) throw fieldError(404, 'customerId', 'No customer found with this Customer ID. Please check and try again.');
    return { exists: false };
  }
  const masked = Boolean(customerId);
  return { exists: true, token: signCustomerToken(customer._id, { masked }), profile: await customerProfile({ ...customer, masked }) };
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
    ...(customer.masked ? maskCustomer(customer) : customerSnapshot(customer)),
    pendingUpdate: Boolean(pendingUpdate),
    products: registrations.map((r) => ({
      _id: r._id,
      name: r.productName,
      modelNumber: r.modelNumber,
      serialNumber: customer.masked ? maskSerial(r.serialNumber) : r.serialNumber,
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
  const repeat = requestId && (await CustomerUpdateRequest.findOne({ requestId, customerRef: customer._id }).lean());
  if (repeat) return updateReceipt(repeat);

  const requested = { email: email === customer.email ? '' : email, address: address === customer.address ? '' : address };
  if (!requested.email && !requested.address) {
    throw fieldError(400, email ? 'email' : 'address', 'This is the same as the details we already have.');
  }
  if (await CustomerUpdateRequest.exists({ customerRef: customer._id, active: true })) throw updateAlreadyOpen();

  let record;
  try {
    record = await CustomerUpdateRequest.create({
      customerRef: customer._id,
      customerId: customer.customerId,
      customer: customerSnapshot(customer),
      current: { email: customer.email, address: customer.address },
      requested,
      reason,
      requestId,
      statusHistory: [{ status: 'pending', byName: 'Website' }],
    });
  } catch (err) {
    if (err?.code === 11000) throw updateAlreadyOpen();
    throw err;
  }
  logActivity({ action: 'update.create', entity: 'updates', entityId: record._id, label: record.customerId, summary: `Customer update request from ${customer.name}` });
  await queueEmail('updateReceived', record.toObject(), { entity: 'updates' });
  return updateReceipt(record);
}

/** Approves (and applies) or rejects a request. Each can be decided once. */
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
      // Not applied, so not decided either: the admin can try again.
      await CustomerUpdateRequest.updateOne({ _id: id }, { $set: { status: 'pending', active: true, decidedAt: null, decidedBy: '' }, $pop: { statusHistory: 1 } });
      throw err;
    }
  }
  logActivity({ action: 'updates.status', entity: 'updates', entityId: record._id, label: record.customerId, summary: `Customer update request ${status}`, actor });
  // The old address hears about it too, so its owner notices a change they did not ask for.
  const recipients = new Set([record.current.email, status === 'approved' ? email : ''].filter(Boolean));
  for (const to of recipients) await queueEmail('updateDecision', record, { entity: 'updates', to, note });
}

/* ---------- admin ---------- */

async function findCustomer(id) {
  const customer = await Customer.findById(id).lean();
  if (!customer) throw ApiError.notFound('Customer not found');
  return customer;
}

/** The customer with every product, request and change that belongs to them. */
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

/** Frees the mobile number of a customer without any records. The Customer ID is never given out again. */
export async function deleteCustomer(id, actor) {
  const customer = await findCustomer(id);
  for (const Model of [ProductRegistration, InstallationRequest, ServiceRequest, CustomerUpdateRequest]) {
    if (await Model.exists({ customerRef: customer._id })) throw ApiError.conflict('This customer has registered products or requests, so it cannot be deleted.');
  }
  await Customer.deleteOne({ _id: customer._id });
  logActivity({ action: 'customer.delete', entity: 'customers', label: customer.customerId, summary: 'Customer deleted', actor });
}
