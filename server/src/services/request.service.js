/** Website submissions: registrations, requests and enquiries. */
import { NUMBERING } from '../constants/index.js';
import { BusinessSetting } from '../models/BusinessSetting.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { installationPlaceOf } from '../utils/addresses.js';
import { hold, inTransaction } from '../utils/concurrency.js';
import { unitKeyOf } from '../utils/unitKey.js';
import { logActivity } from './activity.service.js';
import { findRegistrableProduct } from './catalog.service.js';
import { assertNewContactNumber, customerSnapshot, fieldError, holdCustomer, holdNewCustomer, contactNumberTaken } from './customer.service.js';
import { queueEmail } from './email.service.js';
import { isIssueCategory } from './issueCategory.service.js';
import { allocateNumber } from './numbering.service.js';
import { removeAssets, storeFiles } from './storage.service.js';
import { monthsFor, warrantyOf } from './warranty.service.js';

const duplicateUnit = () =>
  fieldError(409, 'serialNumber', 'This product is already registered. If you need help, please contact us.');
const installationExists = (ticket) =>
  fieldError(
    409,
    'registration',
    ticket?.status === 'completed'
      ? 'This product is already installed, so its installation cannot be requested again.'
      : 'An installation ticket for this product is already open. Our team will contact you.',
  );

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

/**
 * Registers a product. Without a `session`, also saves the new customer.
 * Their Customer ID is issued when the admin approves the registration.
 */
export async function createRegistration({ product: productId, consent, name, contactNumber, email, billingAddress, ...input }, file, session) {
  // The record this form already created, if it was sent before.
  const findRepeat = async () => {
    if (!input.requestId) return null;
    const owner = session ? { customerRef: session._id } : { 'customer.contactNumber': contactNumber };
    const saved = await ProductRegistration.findOne({ requestId: input.requestId, ...owner }).lean();
    return saved && registrationReceipt(saved);
  };
  /** The conflict may come from this same form, sent twice. */
  const refuse = async (error) => {
    const saved = await findRepeat();
    if (saved) return saved;
    throw error;
  };
  const [repeat, product, warranty] = await Promise.all([findRepeat(), findRegistrableProduct(productId), WarrantySetting.getSingleton()]);
  if (repeat) return repeat;
  if (!product) throw fieldError(400, 'product', 'Select a product model from the list');
  // Use the name if there is no model number.
  const unit = { modelNumber: product.modelNumber || product.name, serialNumber: input.serialNumber };
  const unitKey = unitKeyOf(unit);
  if (await ProductRegistration.exists({ unitKey, active: true })) return refuse(duplicateUnit());
  if (!session) {
    try {
      await assertNewContactNumber(contactNumber);
    } catch (err) {
      return refuse(err);
    }
  }

  const assets = await storeFiles([file], { folder: 'invoices', access: 'private' });
  const newCustomer = !session;
  let record;
  try {
    // Save the customer and product together, or neither.
    [record] = await inTransaction(async (tx) => {
      const customer = newCustomer
        ? await holdNewCustomer({ name, contactNumber, email, billingAddress }, tx)
        : await holdCustomer(session._id, tx);
      const details = {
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
      };
      return ProductRegistration.create([details], { session: tx });
    });
  } catch (err) {
    await removeAssets(assets);
    if (err?.code !== 11000) return refuse(err);
    return refuse(err.keyPattern?.contactNumber ? contactNumberTaken() : duplicateUnit());
  }

  const saved = record.toObject();
  logActivity({
    action: 'registration.create',
    entity: 'registrations',
    entityId: saved._id,
    label: saved.customerId || saved.customer.name,
    summary: `${saved.modelNumber} registered by ${saved.customer.name}${newCustomer ? ' (new customer)' : ''}`,
  });
  await queueEmail(newCustomer ? 'customerWelcome' : 'productAdded', { ...saved, warranty: warrantyOf(saved, warranty) }, { entity: 'registrations' });
  return registrationReceipt(saved);
}

/* ---------- installation and service tickets ---------- */

/** Refuses a product that is not the customer's or was rejected. */
function assertUsable(record) {
  if (!record) throw fieldError(404, 'registration', 'Select one of your registered products');
  if (record.status === 'rejected') {
    throw fieldError(409, 'registration', 'The registration of this product was not approved, so it cannot be used. Please contact us.');
  }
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
 * Saves a request and its photos, which are removed again if it is refused.
 * `findConflict` finds a request that prevents this one; `onDuplicate` creates the error for it.
 */
async function createRequest({ Model, module, entity, template, input: { registration: registrationId, ...input }, files = [], session, findConflict, onDuplicate }) {
  const findRepeat = () => (input.requestId ? Model.findOne({ requestId: input.requestId, customerRef: session._id }).lean() : null);
  const [repeat, registration, conflict] = await Promise.all([
    findRepeat(),
    ProductRegistration.findOne({ _id: registrationId, customerRef: session._id }).lean(),
    findConflict?.(registrationId),
  ]);
  if (repeat) return requestReceipt(repeat);
  assertUsable(registration);
  /** The conflict may come from this same form, sent twice. */
  const refuse = async (error) => {
    const saved = await findRepeat();
    if (saved) return requestReceipt(saved);
    throw error;
  };
  if (conflict) return refuse(onDuplicate(conflict));
  const photos = files.length ? await storeFiles(files, { folder: 'service-photos', access: 'private' }) : [];
  let record;
  try {
    const details = {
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
    };
    [record] = await inTransaction(async (tx) => {
      // Check again: it may have changed during the upload.
      assertUsable(await hold(ProductRegistration, { _id: registration._id, customerRef: session._id }, tx));
      const newer = await findConflict?.(registration._id, tx);
      if (newer) throw onDuplicate(newer);
      return Model.create([details], { session: tx });
    });
  } catch (err) {
    await removeAssets(photos);
    return refuse(err?.code === 11000 ? (onDuplicate?.() ?? err) : err);
  }
  const saved = record.toObject();
  logActivity({
    action: `${module}.create`,
    entity,
    entityId: saved._id,
    label: saved.number,
    summary: `${NUMBERING[module].label.replace(' Number', '')} from ${saved.customer.name}`,
  });
  await queueEmail(template, { ...saved, ...installationPlaceOf(registration, session) }, { entity });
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
    // Only a cancelled ticket allows another one.
    findConflict: (registration, tx = null) => InstallationRequest.findOne({ registration, status: { $ne: 'cancelled' } }).select('status').sort({ active: -1 }).session(tx).lean(),
    onDuplicate: installationExists,
  });

export async function createService(input, files, session) {
  if (!(await isIssueCategory(input.issueCategory))) throw fieldError(400, 'issueCategory', 'This issue is no longer listed. Please select another.');
  return createRequest({ Model: ServiceRequest, module: 'service', entity: 'services', template: 'serviceConfirmation', input, files, session });
}

/* ---------- Contact Us ---------- */

/** Saves the message for the admin inbox and emails it to the business. */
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
  const saved = record.toObject();
  const { email: businessEmail } = await BusinessSetting.getSingleton();
  await Promise.all([
    queueEmail('enquiryReceived', saved, { entity: 'enquiries', to: businessEmail, replyTo: saved.email }),
    queueEmail('enquiryAcknowledgement', saved, { entity: 'enquiries', to: saved.email }),
  ]);
}
