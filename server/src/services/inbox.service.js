/** Admin inbox, for all record types. */
import { INBOX, STATUS_LABELS } from '../constants/index.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { Customer } from '../models/Customer.js';
import { CustomerUpdateRequest } from '../models/CustomerUpdateRequest.js';
import { EmailLog } from '../models/EmailLog.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { ApiError } from '../utils/ApiError.js';
import { inTransaction } from '../utils/concurrency.js';
import { buildPaginationMeta, dateRange, escapeRegex, sortSpec } from '../utils/query.js';
import { logActivity } from './activity.service.js';
import { customerSnapshot, decideUpdate } from './customer.service.js';
import { listEmails, queueEmail } from './email.service.js';
import { presentPrivateAsset, removeAssets } from './storage.service.js';
import { warrantyOf } from './warranty.service.js';

const DAY = 24 * 60 * 60 * 1000;
const CUSTOMER_SEARCH = ['customerId', 'customer.name', 'customer.mobile', 'customer.email'];
const PRODUCT_SEARCH = ['number', 'product.name', 'product.modelNumber', 'product.serialNumber'];

const TYPES = {
  registrations: {
    Model: ProductRegistration,
    search: [...CUSTOMER_SEARCH, 'productName', 'modelNumber', 'serialNumber', 'dealerName'],
    list: 'customerRef customerId customer productName modelNumber serialNumber purchaseDate dealerName status createdAt',
  },
  installations: {
    Model: InstallationRequest,
    search: [...CUSTOMER_SEARCH, ...PRODUCT_SEARCH],
    list: 'number customerId customer product preferredDate availability scheduledDate status createdAt',
  },
  services: {
    Model: ServiceRequest,
    search: [...CUSTOMER_SEARCH, ...PRODUCT_SEARCH, 'issueCategory'],
    list: 'number customerId customer product issueCategory scheduledDate status createdAt',
  },
  enquiries: {
    Model: ContactEnquiry,
    search: ['name', 'email', 'mobile', 'subject', 'message'],
    list: 'name email mobile subject message status createdAt',
  },
  updates: {
    Model: CustomerUpdateRequest,
    search: [...CUSTOMER_SEARCH, 'requested.email', 'requested.address'],
    list: 'customerId customer requested status createdAt',
  },
};

const labelOf = (record) => record.number ?? record.customerId ?? record.name;

/** Sort field of a list. Falls back to the date. */
function sortFieldOf(type, sort) {
  if (sort === 'name') return type === 'enquiries' ? 'name' : 'customer.name';
  if (sort !== 'number') return sort;
  return { enquiries: 'createdAt', registrations: 'customerId', updates: 'customerId' }[type] ?? 'number';
}

/** Lists registrations by customer, so a customer is never split over two pages. */
async function listByCustomer(filter, list, { page, limit, sortField, order }) {
  const direction = order === 'asc' ? 1 : -1;
  const key = `$${sortField}`;
  const [{ groups, count }] = await ProductRegistration.aggregate([
    { $match: filter },
    { $group: { _id: '$customerRef', key: direction === 1 ? { $min: key } : { $max: key }, records: { $push: '$_id' } } },
    { $sort: { key: direction, _id: direction } },
    { $facet: { groups: [{ $skip: (page - 1) * limit }, { $limit: limit }], count: [{ $count: 'total' }] } },
  ]).option({ maxTimeMS: 10_000 });
  const records = await ProductRegistration.find({ _id: { $in: groups.flatMap((g) => g.records) } }).select(list).sort({ createdAt: -1 }).lean();
  const items = groups.flatMap((g) => records.filter((r) => r.customerRef.equals(g._id)).map((r, i, own) => ({ ...r, groupSize: i === 0 ? own.length : 0 })));
  return { items, meta: buildPaginationMeta({ page, limit, total: count[0]?.total ?? 0 }) };
}

export async function listInbox(type, { page, limit, search, sort, order, status, from, to }) {
  const { Model, search: fields, list } = TYPES[type];
  const filter = {};
  if (status) filter.status = status === 'open' ? { $in: INBOX[type].open } : status;
  const createdAt = dateRange(from, to && new Date(to.getTime() + DAY - 1));
  if (createdAt) filter.createdAt = createdAt;
  if (search) {
    const $regex = escapeRegex(search);
    filter.$or = fields.map((field) => ({ [field]: { $regex, $options: 'i' } }));
  }
  const sortField = sortFieldOf(type, sort);
  if (type === 'registrations') return listByCustomer(filter, list, { page, limit, sortField, order });
  const [items, total] = await Promise.all([
    Model.find(filter).select(list).sort(sortSpec(sortField, order)).skip((page - 1) * limit).limit(limit).maxTimeMS(10_000).lean(),
    Model.countDocuments(filter).maxTimeMS(10_000),
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

/** Open records per tab. */
export async function inboxCounts() {
  const entries = await Promise.all(
    Object.entries(TYPES).map(async ([type, { Model }]) => [type, await Model.countDocuments({ status: { $in: INBOX[type].open } })]),
  );
  return Object.fromEntries(entries);
}

async function load(type, id, session = null) {
  const record = await TYPES[type].Model.findById(id).session(session);
  if (!record) throw ApiError.notFound(`${INBOX[type].label} not found`);
  return record;
}

/** The product of a request and its other requests. */
async function linkedRecords(type, r) {
  if (!['registrations', 'installations', 'services'].includes(type)) return {};
  const registration = type === 'registrations' ? r._id : r.registration;
  const others = (Model) => Model.find({ registration, _id: { $ne: r._id } }).select('number status createdAt').sort({ createdAt: -1 }).lean();
  const [product, installations, services] = await Promise.all([
    type === 'registrations' ? null : ProductRegistration.findById(registration).select('modelNumber serialNumber purchaseDate product warrantyMonths status createdAt dealerName invoice').lean(),
    others(InstallationRequest),
    others(ServiceRequest),
  ]);
  return { registration: product, installations, services };
}

export async function getInboxRecord(type, id) {
  const query = TYPES[type].Model.findById(id).select('-requestId -unitKey');
  const record = await query.lean();
  if (!record) throw ApiError.notFound(`${INBOX[type].label} not found`);
  const [linked, emails, customer, warranty] = await Promise.all([
    linkedRecords(type, record),
    type === 'enquiries' ? [] : listEmails(record._id),
    record.customerRef && Customer.findById(record.customerRef).lean(),
    WarrantySetting.getSingleton(),
  ]);
  // Show the customer's current details.
  if (customer) record.customer = customerSnapshot(customer);
  if (type === 'registrations') record.warranty = warrantyOf(record, warranty);
  if (linked.registration) linked.registration.warranty = warrantyOf(linked.registration, warranty);

  if (record.invoice) record.invoice = presentPrivateAsset(record.invoice);
  if (record.photos) record.photos = record.photos.map(presentPrivateAsset);
  if (linked.registration?.invoice) linked.registration.invoice = presentPrivateAsset(linked.registration.invoice);
  return { ...record, linked, emails };
}

/** Whether the product has installation or service requests. */
const hasRequests = async (session, registration, filter = {}) =>
  (await InstallationRequest.exists({ registration, ...filter }).session(session)) ?? (await ServiceRequest.exists({ registration, ...filter }).session(session));

export async function updateStatus(type, id, { status, note, scheduledDate, notify }, actor) {
  if (type === 'updates') {
    await decideUpdate(id, { status, note }, actor);
    return getInboxRecord(type, id);
  }
  const config = INBOX[type];
  if (!config.statuses.includes(status)) throw ApiError.badRequest('Unknown status', [{ field: 'status', message: 'Select a status' }]);
  let record;
  let previous;
  try {
    // In a transaction, so `status` and `active` always match.
    await inTransaction(async (session) => {
      record = await load(type, id, session);
      if (type === 'registrations' && status === 'rejected' && (await hasRequests(session, record._id, { status: { $ne: 'cancelled' } }))) {
        throw ApiError.conflict('This product has installation or service requests. Cancel those first.');
      }
      previous = record.status;
      record.status = status;
      if ('active' in record.toObject()) record.active = !config.released.includes(status);
      if (scheduledDate !== undefined && ['installations', 'services'].includes(type)) record.scheduledDate = scheduledDate;
      record.statusHistory.push({ status, note, byName: actor.name });
      await record.save({ session });
    });
  } catch (err) {
    if (err?.code !== 11000) throw err;
    // Reopening would clash with a newer record.
    throw ApiError.conflict(
      type === 'registrations'
        ? 'The same product has been registered again since. Reject that registration first.'
        : 'This product already has another open installation request.',
    );
  }

  const change = previous === status ? `Updated (${STATUS_LABELS[status]})` : `${STATUS_LABELS[previous]} → ${STATUS_LABELS[status]}`;
  logActivity({ action: `${type}.status`, entity: type, entityId: record._id, label: labelOf(record), summary: change, actor });
  if (notify && type !== 'enquiries') {
    // Use the customer's current email address.
    const customer = await Customer.findById(record.customerRef).select('email').lean();
    await queueEmail('statusUpdate', record.toObject(), { entity: type, type, note, to: customer?.email });
  }
  return getInboxRecord(type, id);
}

export async function addRemark(type, id, { text, requestId }, actor) {
  const record = await inTransaction(async (session) => {
    // Already added by an earlier try.
    if (requestId && (await TYPES[type].Model.exists({ _id: id, 'remarks.requestId': requestId }).session(session))) return null;
    const found = await load(type, id, session);
    if (found.remarks.length >= 200) throw ApiError.badRequest('This record already has 200 remarks');
    found.remarks.push({ text, requestId, byName: actor.name });
    return found.save({ session });
  });
  if (record) logActivity({ action: `${type}.remark`, entity: type, entityId: record._id, label: labelOf(record), summary: 'Internal remark added', actor });
  return getInboxRecord(type, id);
}

export async function removeRemark(type, id, remarkId) {
  const record = await load(type, id);
  if (!record.remarks.id(remarkId)) throw ApiError.notFound('Remark not found');
  record.remarks.pull(remarkId);
  await record.save();
  return getInboxRecord(type, id);
}

/** Deletes a record that nothing refers to. Its number is never reused. */
export async function deleteRecord(type, id, actor) {
  if (type === 'updates') throw ApiError.conflict('Customer update requests are kept as a history of changes and cannot be deleted.');
  const record = await inTransaction(async (session) => {
    const found = await load(type, id, session);
    if (type === 'registrations' && (await hasRequests(session, found._id))) {
      throw ApiError.conflict('This product has installation or service requests, so its registration cannot be deleted.');
    }
    await found.deleteOne({ session });
    return found;
  });
  await EmailLog.deleteMany({ entityId: record._id, status: { $ne: 'sending' } });
  await removeAssets([record.invoice, ...(record.photos ?? [])].filter(Boolean));
  logActivity({ action: `${type}.delete`, entity: type, label: labelOf(record), summary: `${INBOX[type].label} deleted`, actor });
}
