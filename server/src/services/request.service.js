/** Website submissions: BlueAab product registrations, installation and service requests, and enquiries. */
import { NUMBERING } from '../constants/index.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { Customer } from '../models/Customer.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { signCustomerToken } from '../utils/tokens.js';
import { unitKeyOf } from '../utils/unitKey.js';
import { logActivity } from './activity.service.js';
import { findRegistrableProduct } from './catalog.service.js';
import { createCustomer, customerSnapshot, fieldError } from './customer.service.js';
import { queueEmail } from './email.service.js';
import { allocateNumber } from './numbering.service.js';
import { removeAssets, storeFiles } from './storage.service.js';
import { monthsFor, warrantyOf } from './warranty.service.js';

const duplicateUnit = () =>
  fieldError(409, 'serialNumber', 'This product is already registered. If you need help, please contact us.');
const openInstallation = () =>
  fieldError(409, 'registration', 'An installation request for this product is already open. Our team will contact you.');

const startHistory = (Model) => [{ status: Model.schema.path('status').options.default, byName: 'Website' }];

/* ---------- product registration ---------- */

const registrationReceipt = (r) => ({
  customerId: r.customerId,
  productName: r.productName,
  modelNumber: r.modelNumber,
  serialNumber: r.serialNumber,
  createdAt: r.createdAt,
  emailSentTo: r.customer.email,
});

/** Registers a product. `session` is a customer already registered; without one, the details start a new customer. */
export async function createRegistration({ product: productId, consent, name, mobile, email, address, ...input }, file, session) {
  // The record a repeated submission (same form, lost response) already created.
  const findRepeat = async () => {
    if (!input.requestId) return null;
    const owner = session ? { customerRef: session._id } : { 'customer.mobile': mobile };
    const saved = await ProductRegistration.findOne({ requestId: input.requestId, ...owner }).lean();
    return saved && registrationReceipt(saved);
  };
  const repeat = await findRepeat();
  if (repeat) return repeat;

  const product = await findRegistrableProduct(productId);
  if (!product) throw fieldError(400, 'product', 'Select a product model from the list');
  // The name stands in for a product added without a model number.
  const unit = { modelNumber: product.modelNumber || product.name, serialNumber: input.serialNumber };
  const unitKey = unitKeyOf(unit);
  if (await ProductRegistration.exists({ unitKey, active: true })) throw duplicateUnit();

  const warranty = await WarrantySetting.getSingleton();
  const assets = await storeFiles([file], { folder: 'invoices', access: 'private' });
  let newCustomer = null;
  let record;
  try {
    if (!session) newCustomer = await createCustomer({ name, mobile, email, address });
    const customer = session ?? newCustomer;
    record = await ProductRegistration.create({
      ...input,
      ...unit,
      unitKey,
      customerRef: customer._id,
      customerId: customer.customerId,
      customer: customerSnapshot(customer),
      product: product._id,
      productName: product.name,
      warrantyMonths: monthsFor(warranty, product._id),
      invoice: assets[0],
      consentAt: new Date(),
      statusHistory: startHistory(ProductRegistration),
    });
  } catch (err) {
    await removeAssets(assets);
    // No customer without a product: the Customer ID stays used, the mobile number is free again.
    if (newCustomer) await Customer.deleteOne({ _id: newCustomer._id });
    const saved = await findRepeat();
    if (saved) return saved;
    throw err?.code === 11000 ? duplicateUnit() : err;
  }

  const saved = record.toObject();
  logActivity({
    action: 'registration.create',
    entity: 'registrations',
    entityId: saved._id,
    label: saved.customerId,
    summary: `${saved.modelNumber} registered by ${saved.customer.name}${newCustomer ? ' (new customer)' : ''}`,
  });
  await queueEmail(newCustomer ? 'customerWelcome' : 'productAdded', { ...saved, warranty: warrantyOf(saved, warranty) }, { entity: 'registrations' });
  // A new customer can go straight on to an installation request.
  return { ...registrationReceipt(saved), ...(newCustomer && { newCustomer: true, token: signCustomerToken(newCustomer._id) }) };
}

/* ---------- installation and service requests ---------- */

/** One of the customer's own registered products. */
async function findOwnRegistration(id, session) {
  const record = await ProductRegistration.findOne({ _id: id, customerRef: session._id }).lean();
  if (!record) throw fieldError(404, 'registration', 'Select one of your registered products');
  if (record.status === 'rejected') {
    throw fieldError(409, 'registration', 'The registration of this product was not approved, so it cannot be used. Please contact us.');
  }
  return record;
}

const requestReceipt = (r) => ({
  number: r.number,
  customerId: r.customerId,
  productName: r.product.name,
  modelNumber: r.product.modelNumber,
  serialNumber: r.product.serialNumber,
  createdAt: r.createdAt,
  emailSentTo: r.customer.email,
});

/**
 * Saves a numbered request for a registered product. Photographs are stored first, then removed again if
 * the request is refused. `onDuplicate` turns a unique-index clash into a clear answer.
 */
async function createRequest({ Model, module, entity, template, input: { registration: registrationId, ...input }, files = [], session, check, onDuplicate }) {
  const findRepeat = () => (input.requestId ? Model.findOne({ requestId: input.requestId, customerRef: session._id }).lean() : null);
  const repeat = await findRepeat();
  if (repeat) return requestReceipt(repeat);

  const registration = await findOwnRegistration(registrationId, session);
  await check?.(registration);
  const photos = files.length ? await storeFiles(files, { folder: 'service-photos', access: 'private' }) : [];
  let record;
  try {
    record = await Model.create({
      ...input,
      ...(photos.length && { photos }),
      number: await allocateNumber(module),
      customerRef: session._id,
      customerId: session.customerId,
      customer: customerSnapshot(session),
      registration: registration._id,
      product: {
        name: registration.productName,
        modelNumber: registration.modelNumber,
        serialNumber: registration.serialNumber,
        purchaseDate: registration.purchaseDate,
      },
      statusHistory: startHistory(Model),
    });
  } catch (err) {
    await removeAssets(photos);
    if (err?.code !== 11000) throw err;
    const saved = await findRepeat();
    if (saved) return requestReceipt(saved);
    throw onDuplicate?.() ?? err;
  }
  const saved = record.toObject();
  logActivity({
    action: `${module}.create`,
    entity,
    entityId: saved._id,
    label: saved.number,
    summary: `${NUMBERING[module].label.replace(' Number', '')} from ${saved.customer.name}`,
  });
  await queueEmail(template, saved, { entity });
  return requestReceipt(saved);
}

export const createInstallation = (input, session) =>
  createRequest({
    Model: InstallationRequest,
    module: 'installation',
    entity: 'installations',
    template: 'installationConfirmation',
    input,
    session,
    check: async (registration) => {
      if (await InstallationRequest.exists({ registration: registration._id, active: true })) throw openInstallation();
    },
    onDuplicate: openInstallation,
  });

export const createService = (input, files, session) =>
  createRequest({ Model: ServiceRequest, module: 'service', entity: 'services', template: 'serviceConfirmation', input, files, session });

/* ---------- Contact Us ---------- */

/** The visitor sends the same message on WhatsApp; this copy is for the admin Inbox. */
export async function createEnquiry(input) {
  if (input.requestId && (await ContactEnquiry.exists({ requestId: input.requestId }))) return;
  let record;
  try {
    record = await ContactEnquiry.create({ ...input, statusHistory: [{ status: 'new', byName: 'Website' }] });
  } catch (err) {
    if (err?.code === 11000) return;
    throw err;
  }
  logActivity({ action: 'enquiry.create', entity: 'enquiries', entityId: record._id, label: record.name, summary: `Contact enquiry from ${record.name}` });
}
