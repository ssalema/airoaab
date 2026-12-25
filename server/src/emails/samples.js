/** Sample records for `npm run email:preview`. */
import { CUSTOMER_CODE } from '../constants/index.js';

const day = (text) => new Date(`${text}T00:00:00+05:30`);

const customer = { name: 'Asha Patil', contactNumber: '9800000000', email: 'asha@example.com', billingAddress: '4, Sample Chambers, M.G. Road\nMumbai, Maharashtra - 400002' };
/** Where the product is installed and serviced. */
const place = { installationAddress: '12, Sample Residency, Station Road\nMumbai, Maharashtra - 400001', installationContactNumber: '9822222222' };
const customerId = 'CUST48291736';
const product = { name: 'BlueAab RO + UV Purifier', modelNumber: 'BA-ROUV-10', serialNumber: 'BA10-004512', purchaseDate: day('2026-04-10') };

const registration = {
  customer,
  ...place,
  customerId,
  productName: product.name,
  modelNumber: product.modelNumber,
  serialNumber: product.serialNumber,
  purchaseDate: product.purchaseDate,
  dealerName: 'Sample Home Appliances',
};
const installation = {
  customer,
  ...place,
  customerId,
  number: 'INST/26-27/000001',
  product,
  preferredDate: day('2026-04-15'),
  availability: 'Morning (9 AM - 12 PM)',
  instructions: 'Install beside the kitchen sink.',
  additionalDetails: 'Please call before coming.',
};
const service = {
  customer,
  ...place,
  customerId,
  number: 'SERV/26-27/000001',
  product,
  issueCategory: 'No Water or Low Water Flow',
  description: 'The water flow has become very slow since last week.',
  additionalDetails: 'Available after 10 AM.',
};
/** Before the installation is completed, and after. */
const pendingWarranty = { months: 12, pending: true };
const startedWarranty = { months: 12, pending: false, expiresAt: day('2027-04-15') };
const technician = { name: 'Rahul Shinde', contactNumber: '9811111111' };

const update = { customer, customerId, requested: { email: 'asha.new@example.com', billingAddress: '12, Sample Residency, Station Road\nMumbai, Maharashtra - 400001' } };

/** `key` is the preview's file name. */
const enquiry = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  contactNumber: '9876543210',
  subject: 'Quote for a cold room',
  message: 'We need a 10 x 8 ft cold room for vegetables.\nPlease share a quote.',
  createdAt: day('2026-04-10'),
};

export const samples = [
  { key: 'otp', label: 'OTP', template: 'customerCode', record: { customer }, context: { code: '482913', minutes: CUSTOMER_CODE.TTL_MS / 60_000 } },
  { key: 'customer-welcome', label: 'First product registration received', template: 'customerWelcome', record: { ...registration, customerId: '', warranty: pendingWarranty } },
  { key: 'customer-id', label: 'First registration approved: Customer ID', template: 'customerIdIssued', record: { ...registration, status: 'approved', warranty: pendingWarranty }, context: { note: '' } },
  {
    key: 'registration-rejected',
    label: 'First registration rejected',
    template: 'statusUpdate',
    record: { ...registration, customerId: '', status: 'rejected' },
    context: { type: 'registrations', note: 'The purchase invoice does not match the product details.' },
  },
  { key: 'product-added', label: 'Another product registered', template: 'productAdded', record: { ...registration, warranty: pendingWarranty } },
  { key: 'installation-received', label: 'Installation ticket received', template: 'installationConfirmation', record: installation },
  { key: 'service-received', label: 'Service ticket received', template: 'serviceConfirmation', record: service },
  { key: 'update-received', label: 'Details update requested', template: 'updateReceived', record: update },
  { key: 'update-approved', label: 'Details update approved', template: 'updateDecision', record: { ...update, status: 'approved' }, context: { note: '' } },
  {
    key: 'update-rejected',
    label: 'Details update not approved',
    template: 'updateDecision',
    record: { ...update, status: 'rejected' },
    context: { note: 'Please send us a proof of the new address.' },
  },
  { key: 'registration-status', label: 'Status: product registration', template: 'statusUpdate', record: { ...registration, status: 'approved' }, context: { type: 'registrations', note: '' } },
  {
    key: 'installation-status',
    label: 'Status: installation ticket',
    template: 'statusUpdate',
    record: { ...installation, status: 'scheduled', scheduledDate: day('2026-04-16'), technician, product: { ...product, warranty: pendingWarranty } },
    context: { type: 'installations', note: 'Our technician will call you before the visit.' },
  },
  {
    key: 'installation-completed',
    label: 'Status: installation completed (warranty starts)',
    template: 'statusUpdate',
    record: { ...installation, status: 'completed', scheduledDate: day('2026-04-16'), technician, product: { ...product, warranty: startedWarranty } },
    context: { type: 'installations', note: '' },
  },
  {
    key: 'service-status',
    label: 'Status: service ticket',
    template: 'statusUpdate',
    record: { ...service, status: 'resolved', scheduledDate: day('2026-04-20'), technician, product: { ...product, warranty: startedWarranty } },
    context: { type: 'services', note: 'The filter was replaced.' },
  },
  {
    key: 'installation-assignment',
    label: 'Employee assigned: installation ticket',
    template: 'employeeAssignment',
    record: { ...installation, scheduledDate: day('2026-04-16') },
    context: { type: 'installations', employee: { name: 'Rahul Shinde' } },
  },
  {
    key: 'service-assignment-update',
    label: 'Employee assigned: service visit updated',
    template: 'employeeAssignment',
    record: { ...service, scheduledDate: day('2026-04-20') },
    context: { type: 'services', employee: { name: 'Rahul Shinde' }, update: true },
  },
  {
    key: 'enquiry-received',
    label: 'Contact enquiry (to the business)',
    template: 'enquiryReceived',
    record: enquiry,
  },
  { key: 'enquiry-acknowledgement', label: 'Contact enquiry (to the visitor)', template: 'enquiryAcknowledgement', record: enquiry },
];
