/** Admin inbox, for all record types. */
import { logger } from '../config/logger.js';
import { INBOX, STATUS_LABELS } from '../constants/index.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { Customer } from '../models/Customer.js';
import { CustomerUpdateRequest } from '../models/CustomerUpdateRequest.js';
import { EmailLog } from '../models/EmailLog.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { installationPlaceOf, PLACE_FIELDS } from '../utils/addresses.js';
import { ApiError } from '../utils/ApiError.js';
import { inTransaction } from '../utils/concurrency.js';
import { buildPaginationMeta, dateRange, escapeRegex, sortSpec } from '../utils/query.js';
import { assertReason, isRefused, reasonOf } from '../utils/statusReason.js';
import { logActivity } from './activity.service.js';
import { customerSnapshot, decideUpdate } from './customer.service.js';
import { listEmails, queueEmail } from './email.service.js';
import { assignableEmployee, employeesById } from './employee.service.js';
import { allocateNumber } from './numbering.service.js';
import { presentPrivateAsset, removeAssets } from './storage.service.js';
import { syncInstalledAt, warrantyOf } from './warranty.service.js';

const DAY = 24 * 60 * 60 * 1000;
const CUSTOMER_SEARCH = ['customerId', 'customer.name', 'customer.contactNumber', 'customer.email'];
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
    search: ['name', 'email', 'contactNumber', 'subject', 'message'],
    list: 'name email contactNumber subject message status createdAt',
  },
  updates: {
    Model: CustomerUpdateRequest,
    search: [...CUSTOMER_SEARCH, 'requested.email', 'requested.billingAddress', 'requested.address'],
    list: 'customerId customer requested status createdAt',
  },
};

/** Tickets that are scheduled and assigned to an employee. */
const TICKETS = ['installations', 'services'];

const labelOf = (record) => record.number || record.customerId || record.customer?.name || record.name;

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
    type === 'registrations' ? null : ProductRegistration.findById(registration).select(`modelNumber serialNumber purchaseDate product warrantyMonths installedAt status createdAt dealerName invoice ${PLACE_FIELDS}`).lean(),
    others(InstallationRequest),
    others(ServiceRequest),
  ]);
  return { registration: product, installations, services };
}

export async function getInboxRecord(type, id) {
  const query = TYPES[type].Model.findById(id).select('-requestId -unitKey');
  const record = await query.lean();
  if (!record) throw ApiError.notFound(`${INBOX[type].label} not found`);
  const [linked, emails, customer, warranty, staffEmails, employees] = await Promise.all([
    linkedRecords(type, record),
    type === 'enquiries' ? [] : listEmails(record._id),
    record.customerRef && Customer.findById(record.customerRef).lean(),
    WarrantySetting.getSingleton(),
    TICKETS.includes(type) ? listEmails(record._id, { staff: true }) : [],
    record.assignee ? employeesById([record.assignee.employee]) : null,
  ]);
  if (record.assignee) record.assignee = presentAssignee(record.assignee, employees.get(String(record.assignee.employee)));
  // A ticket's address is that of its product.
  if (type === 'registrations' || TICKETS.includes(type)) {
    Object.assign(record, installationPlaceOf(type === 'registrations' ? record : linked.registration, customer ?? record.customer));
  }
  // Show the customer's current details.
  if (record.customer) record.customer = customerSnapshot(customer ?? record.customer);
  record.statusReason = reasonOf(record);
  if (type === 'registrations') {
    record.warranty = warrantyOf(record, warranty);
  }
  if (linked.registration) linked.registration.warranty = warrantyOf(linked.registration, warranty);

  if (record.invoice) record.invoice = presentPrivateAsset(record.invoice);
  if (record.photos) record.photos = record.photos.map(presentPrivateAsset);
  if (linked.registration?.invoice) linked.registration.invoice = presentPrivateAsset(linked.registration.invoice);
  return { ...record, linked, emails, ...(TICKETS.includes(type) && { staffEmails }) };
}

/** The assigned employee, with their current details while they exist. */
const presentAssignee = (assignee, current) => ({
  ...assignee,
  ...(current && { name: current.name, contactNumber: current.contactNumber, email: current.email }),
  photo: current?.photo?.url ?? '',
  isActive: Boolean(current?.isActive),
  removed: !current,
});

/**
 * Assigns the employee to a ticket, at any status. Required once scheduled.
 * Returns who to email: a newly assigned employee, or, on a scheduled ticket,
 * the same one when the visit date changed.
 */
async function assignTicket(record, { status, assignedTo, previousDate }, actor, session) {
  const current = record.assignee?.employee ? String(record.assignee.employee) : null;
  const chosen = assignedTo ?? current;
  if (!chosen) {
    if (status !== 'scheduled') return null;
    const message = 'Select the employee who visits the customer';
    throw ApiError.badRequest(message, [{ field: 'assignedTo', message }]);
  }
  if (chosen !== current) {
    const employee = await assignableEmployee(chosen, session);
    record.assignee = { employee: employee._id, name: employee.name, contactNumber: employee.contactNumber, email: employee.email, assignedAt: new Date(), byName: actor.name };
    return { employeeId: chosen, update: false };
  }
  const dateChanged = (record.scheduledDate?.getTime() ?? null) !== previousDate;
  return status === 'scheduled' && dateChanged ? { employeeId: chosen, update: true } : null;
}

/** The record with the customer's current details and the address of its product, for emails sent by the team. */
async function withPlaces(type, saved) {
  const [customer, registration] = await Promise.all([
    Customer.findById(saved.customerRef).lean(),
    type === 'registrations' ? saved : ProductRegistration.findById(saved.registration).select(PLACE_FIELDS).lean(),
  ]);
  const current = customer ?? saved.customer;
  return { ...saved, customer: customerSnapshot(current), ...installationPlaceOf(registration, current) };
}

/** Emails the visit details to the assigned employee. Never throws. */
async function emailAssignee(type, saved, { employeeId, update }) {
  try {
    const [employees, record] = await Promise.all([employeesById([employeeId]), withPlaces(type, saved)]);
    const employee = employees.get(employeeId);
    if (!employee?.email) return;
    await queueEmail('employeeAssignment', record, { entity: type, type, employee: { name: employee.name }, update, to: employee.email });
  } catch (err) {
    logger.error('Could not email the assigned employee', { reference: saved.number, error: err.message });
  }
}

/**
 * The record as the customer's email shows it: with the addresses, the product's warranty and,
 * on a ticket, the assigned technician's current name and contact number.
 */
async function customerEmailRecord(type, record) {
  const [setting, saved] = await Promise.all([WarrantySetting.getSingleton(), withPlaces(type, record)]);
  if (type === 'registrations') return { ...saved, warranty: warrantyOf(saved, setting) };
  const [registration, employees] = await Promise.all([
    ProductRegistration.findById(saved.registration).select('product warrantyMonths installedAt').lean(),
    saved.assignee ? employeesById([saved.assignee.employee]) : null,
  ]);
  const current = saved.assignee && employees.get(String(saved.assignee.employee));
  const technician = saved.assignee && saved.status !== 'cancelled'
    ? { name: current?.name ?? saved.assignee.name, contactNumber: current?.contactNumber ?? saved.assignee.contactNumber }
    : null;
  return { ...saved, technician, product: { ...saved.product, warranty: registration && warrantyOf(registration, setting) } };
}

/** Whether the product has installation or service tickets. */
const hasRequests = async (session, registration, filter = {}) =>
  (await InstallationRequest.exists({ registration, ...filter }).session(session)) ?? (await ServiceRequest.exists({ registration, ...filter }).session(session));

/** A new Customer ID, if approving this registration has to issue one. */
async function newCustomerId(id) {
  const registration = await ProductRegistration.findById(id).select('customerRef').lean();
  const unissued = registration && (await Customer.exists({ _id: registration.customerRef, customerId: null }));
  return unissued ? allocateNumber('customer') : '';
}

/** Gives the customer their ID, once, also on their earlier registrations. Returns whether it was issued now. */
async function issueCustomerId(customerRef, customerId, session) {
  const options = { session, overwriteImmutable: true };
  const { modifiedCount } = await Customer.updateOne({ _id: customerRef, customerId: null }, { $set: { customerId } }, options);
  if (!modifiedCount) return false;
  await ProductRegistration.updateMany({ customerRef, customerId: { $in: ['', null] } }, { $set: { customerId } }, { ...options, timestamps: false });
  return true;
}

/** Two approvals may draw the same random Customer ID at once. The unique index refuses one, which tries again. */
async function retryCustomerId(run, attempts = 5) {
  try {
    return await run();
  } catch (err) {
    if (err?.code !== 11000 || !err.keyPattern?.customerId || attempts <= 1) throw err;
    return retryCustomerId(run, attempts - 1);
  }
}

export async function updateStatus(type, id, { status, note, scheduledDate, notify, assignedTo }, actor) {
  if (type === 'updates') {
    await decideUpdate(id, { status, note }, actor);
    return getInboxRecord(type, id);
  }
  const config = INBOX[type];
  if (!config.statuses.includes(status)) throw ApiError.badRequest('Unknown status', [{ field: 'status', message: 'Select a status' }]);
  let record;
  let previous;
  let issuedId = '';
  let assignment = null;
  const save = async () => {
    const customerId = type === 'registrations' && status === 'approved' ? await newCustomerId(id) : '';
    // In a transaction, so `status` and `active` always match.
    await inTransaction(async (session) => {
      record = await load(type, id, session);
      if (record.status !== status) assertReason(status, note);
      if (type === 'registrations' && status === 'rejected' && (await hasRequests(session, record._id, { status: { $ne: 'cancelled' } }))) {
        throw ApiError.conflict('This product has installation or service tickets. Cancel those first.');
      }
      previous = record.status;
      // A later note does not replace the reason.
      if (previous !== status || !reasonOf(record)) record.statusReason = isRefused(status) ? note : '';
      record.status = status;
      if ('active' in record.toObject()) record.active = !config.released.includes(status);
      const previousDate = record.scheduledDate?.getTime() ?? null;
      if (scheduledDate !== undefined && TICKETS.includes(type)) record.scheduledDate = scheduledDate;
      // The warranty starts when the installation is completed.
      if (type === 'installations' && status !== previous) record.completedAt = status === 'completed' ? new Date() : null;
      // A scheduled ticket needs an employee. At any status the employee can be changed; otherwise they stay.
      const assigns = TICKETS.includes(type) && (status === 'scheduled' || assignedTo !== undefined);
      assignment = assigns ? await assignTicket(record, { status, assignedTo, previousDate }, actor, session) : null;
      record.statusHistory.push({ status, note, byName: actor.name });
      await record.save({ session });
      if (type === 'installations' && [status, previous].includes('completed')) await syncInstalledAt(record.registration, session);
      issuedId = customerId && (await issueCustomerId(record.customerRef, customerId, session)) ? customerId : '';
    });
  };
  try {
    await retryCustomerId(save);
  } catch (err) {
    if (err?.code !== 11000) throw err;
    // Reopening would clash with a newer record.
    throw ApiError.conflict(
      type === 'registrations'
        ? 'The same product has been registered again since. Reject that registration first.'
        : 'This product already has another pending installation ticket.',
    );
  }

  const change = previous === status ? `Updated (${STATUS_LABELS[status]})` : `${STATUS_LABELS[previous]} → ${STATUS_LABELS[status]}`;
  const saved = { ...record.toObject(), ...(issuedId && { customerId: issuedId }) };
  const assignedNow = assignment && !assignment.update ? `, assigned to ${saved.assignee.name}` : '';
  logActivity({ action: `${type}.status`, entity: type, entityId: saved._id, label: labelOf(saved), summary: issuedId ? `${change}, Customer ID issued` : change + assignedNow, actor });
  // Sent whatever the customer email checkbox says.
  if (assignment) await emailAssignee(type, saved, assignment);
  if (notify && type !== 'enquiries') {
    // Goes to the customer's current email address.
    const details = await customerEmailRecord(type, saved);
    await queueEmail(issuedId ? 'customerIdIssued' : 'statusUpdate', details, { entity: type, type, note });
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
      throw ApiError.conflict('This product has installation or service tickets, so its registration cannot be deleted.');
    }
    await found.deleteOne({ session });
    if (type === 'installations' && found.status === 'completed') await syncInstalledAt(found.registration, session);
    return found;
  });
  await EmailLog.deleteMany({ entityId: record._id, status: { $ne: 'sending' } });
  await removeAssets([record.invoice, ...(record.photos ?? [])].filter(Boolean));
  logActivity({ action: `${type}.delete`, entity: type, label: labelOf(record), summary: `${INBOX[type].label} deleted`, actor });
}
