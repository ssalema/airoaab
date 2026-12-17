import { INBOX, STATUS_LABELS } from '../constants/index.js';
import { env } from '../config/env.js';

const formatDate = (date) =>
  date ? new Intl.DateTimeFormat('en-IN', { timeZone: env.APP_TIMEZONE, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date)) : '';

const customerTable = ({ customer, customerId }) => ({
  title: 'Customer Details',
  rows: [
    ['Customer ID', customerId],
    ['Name', customer.name],
    ['Mobile Number', customer.mobile],
    ['Email Address', customer.email],
    ['Installation Address', customer.address],
  ],
});

const productTable = (product) => ({
  title: 'Product Details',
  rows: [
    ['Product', product.productName ?? product.name],
    ['Model Number', product.modelNumber],
    ['Serial Number', product.serialNumber],
    ['Date of Purchase', formatDate(product.purchaseDate)],
    ['Dealer / Seller', product.dealerName],
    ['Warranty Valid Until', formatDate(product.warranty?.expiresAt)],
  ],
});

const installationTable = (r) => ({
  title: 'Installation Details',
  rows: [
    ['Preferred Date', formatDate(r.preferredDate)],
    ['Availability', r.availability],
    ['Scheduled Date', formatDate(r.scheduledDate)],
    ['Installation Instructions', r.instructions],
    ['Additional Remarks', r.additionalDetails],
  ],
});

const serviceTable = (r) => ({
  title: 'Service Details',
  rows: [
    ['Issue Category', r.issueCategory],
    ['Problem Description', r.description],
    ['Additional Remarks', r.additionalDetails],
    ['Scheduled Date', formatDate(r.scheduledDate)],
  ],
});

const requestedTable = ({ requested }) => ({
  title: 'Requested Changes',
  rows: [['New Email Address', requested.email], ['New Installation Address', requested.address]],
});

const greeting = (record) => `Dear ${record.customer.name},`;
const customerReference = (r) => ({ label: 'Customer ID', value: r.customerId });

/** Each template turns a saved record into the subject and content of one email. */
export const templates = {
  customerWelcome: (r) => ({
    subject: `Welcome to BlueAab: your Customer ID ${r.customerId}`,
    heading: 'Product Registration Received',
    greeting: greeting(r),
    intro: ['Thank you for choosing BlueAab. We have received your product warranty registration and created your customer profile.'],
    reference: customerReference(r),
    tables: [customerTable(r), productTable(r)],
    outro: ['Please keep your Customer ID safe. It stays the same for every BlueAab product you register, and you will need it to request installation or service.'],
  }),

  productAdded: (r) => ({
    subject: `Product registered: ${r.modelNumber}`,
    heading: 'New Product Added',
    greeting: greeting(r),
    intro: ['We have received the warranty registration of another BlueAab product. It was added to your existing customer profile.'],
    reference: customerReference(r),
    tables: [productTable(r)],
    outro: ['You can now request installation or service for this product with your Customer ID.'],
  }),

  installationConfirmation: (r) => ({
    subject: `Installation Request ${r.number}`,
    heading: 'Installation Request Received',
    greeting: greeting(r),
    intro: ['We have received your installation request. Our team will contact you to confirm the visit.'],
    reference: { label: 'Installation Request Number', value: r.number },
    tables: [installationTable(r), productTable(r.product), customerTable(r)],
    outro: ['Please keep this number for reference.'],
  }),

  serviceConfirmation: (r) => ({
    subject: `Service Request ${r.number}`,
    heading: 'Service Request Received',
    greeting: greeting(r),
    intro: ['We have received your service request. Our team will contact you soon.'],
    reference: { label: 'Service Request Number', value: r.number },
    tables: [serviceTable(r), productTable(r.product), customerTable(r)],
    outro: ['Please keep this number for reference.'],
  }),

  updateReceived: (r) => ({
    subject: 'We received your request to update your details',
    heading: 'Details Update Requested',
    greeting: greeting(r),
    intro: ['We have received a request to change the details of your customer profile. Nothing changes until our team has reviewed it.'],
    reference: customerReference(r),
    tables: [requestedTable(r)],
    outro: ['If you did not ask for this, please reply to this email or call us right away.'],
  }),

  updateDecision: (r, { note }) => ({
    subject: r.status === 'approved' ? 'Your details have been updated' : 'Your request to update your details was not approved',
    heading: r.status === 'approved' ? 'Details Updated' : 'Update Request Not Approved',
    greeting: greeting(r),
    intro: [
      r.status === 'approved'
        ? 'Your request was approved and your customer profile now has the new details below.'
        : 'We could not approve your request, so your customer profile stays as it was.',
      ...(note ? [`Message from our team: ${note}`] : []),
    ],
    reference: customerReference(r),
    tables: [requestedTable(r)],
    outro: ['If you did not ask for this, or have any question, please reply to this email or call us.'],
  }),

  statusUpdate: (r, { type, note }) => ({
    subject: `${INBOX[type].label} ${r.number ?? r.modelNumber}: ${STATUS_LABELS[r.status]}`,
    heading: `${INBOX[type].label} Update`,
    greeting: greeting(r),
    intro: [`The status of your ${INBOX[type].label.toLowerCase()} is now "${STATUS_LABELS[r.status]}".`, ...(note ? [`Message from our team: ${note}`] : [])],
    reference: r.number ? { label: 'Request Number', value: r.number } : customerReference(r),
    tables: type === 'registrations' ? [productTable(r)] : [type === 'installations' ? installationTable(r) : serviceTable(r), productTable(r.product)],
    outro: ['For any question, reply to this email or call us.'],
  }),
};
