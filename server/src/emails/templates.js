import { INBOX, STATUS_LABELS } from '../constants/index.js';
import { env } from '../config/env.js';
import { isRefused } from '../utils/statusReason.js';
import { formatPhone } from './layout.js';

const formatDate = (date) =>
  date ? new Intl.DateTimeFormat('en-IN', { timeZone: env.APP_TIMEZONE, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date)) : '';

/**
 * Emails sent before the team has checked the form.
 * Anyone can submit a form, so these must not repeat text that could hold a message or a link.
 */
export const AUTOMATIC = new Set(['customerWelcome', 'productAdded', 'installationConfirmation', 'serviceConfirmation', 'updateReceived', 'enquiryAcknowledgement']);

/** Returns the text only if it cannot hold a message or a link. Company names may have digits, but not a phone number. */
const plainName = (name) =>
  (/^[\p{L}\p{M}\p{N}'’&(),/ -]+(\.( |$)[\p{L}\p{M}\p{N}'’&(),/ -]*)*$/u.test(name) && !/\p{N}{5}/u.test(name) && name.length <= 100 ? name : '');
/** An address without anything that an email app would turn into a link: "example.com" becomes "example. com". */
const plainAddress = (address = '') =>
  address.replace(/[^\p{L}\p{M}\p{N}\s.,;:'’"&()/#+–-]/gu, ' ').replace(/\/{2,}/g, '/').replace(/\.(?=[\p{L}\p{M}])/gu, '. ');
/** The record with its addresses made safe for the automatic emails. */
const plainPlaces = (r) => ({
  ...r,
  customer: { ...r.customer, billingAddress: plainAddress(r.customer.billingAddress) },
  installationAddress: plainAddress(r.installationAddress),
});
const plainCode = (code) => (/^[\p{L}\p{N}/_-]{1,40}$/u.test(code) ? code : '');

const customerTable = ({ customer, customerId }) => ({
  title: 'Customer Details',
  rows: [
    ['Customer ID', customerId],
    ['Company / Individual Name', plainName(customer.name)],
    ['Contact Number', formatPhone(customer.contactNumber)],
    ['Email ID', customer.email],
    ['Billing Address', customer.billingAddress],
  ],
});
/** Where the product is, and whom to call there. `kind`: Installation or Service. */
const placeRows = (r, kind) => [
  [`${kind} Address`, r.installationAddress],
  [`${kind} Contact Number`, formatPhone(r.installationContactNumber)],
];
/** The same for a registration, which has no visit yet. */
const placeTable = (r) => ({ title: 'Installation Details', rows: placeRows(r, 'Installation') });
/** `productTable` for the automatic emails. */
const plainProductTable = (product) => productTable({ ...product, serialNumber: plainCode(product.serialNumber), dealerName: '' });

const productTable = (product) => ({
  title: 'Product Details',
  rows: [
    ['Product', product.productName ?? product.name],
    ['Model Number', product.modelNumber],
    ['Serial Number', product.serialNumber],
    ['Date of Purchase', formatDate(product.purchaseDate)],
    ['Dealer / Seller', product.dealerName],
    ['Warranty Valid Until', warrantyUntil(product.warranty)],
  ],
});

const monthsText = (months) => `${months} month${months === 1 ? '' : 's'}`;
/** The warranty starts once the installation is completed, so until then it has no end date. */
const warrantyUntil = (warranty) => {
  if (!warranty) return '';
  return warranty.pending ? `${monthsText(warranty.months)} from the date of installation` : formatDate(warranty.expiresAt);
};
/** A line about when the warranty starts, while it has not started. */
const warrantyNote = (warranty) => (warranty?.pending ? [`Your ${warranty.months}-month warranty starts once the installation of this product is completed.`] : []);

/** Who visits the customer. */
const technicianTable = (technician) => ({
  title: 'Technician Details',
  rows: technician ? [['Technician Name', technician.name], ['Contact Number', formatPhone(technician.contactNumber)]] : [],
});

const installationTable = (r) => ({
  title: 'Installation Details',
  rows: [
    ...placeRows(r, 'Installation'),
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
    ...placeRows(r, 'Service'),
    ['Issue Category', r.issueCategory],
    ['Problem Description', r.description],
    ['Additional Remarks', r.additionalDetails],
    ['Scheduled Date', formatDate(r.scheduledDate)],
  ],
});

const requestedTable = ({ requested }) => ({
  title: 'Requested Changes',
  rows: [['New Email Address', requested.email], ['New Billing Address', requested.billingAddress], ['New Installation Address', requested.address]],
});

const greeting = (record) => `Dear ${plainName(record.customer.name) || 'Customer'},`;
const customerReference = (r) => (r.customerId ? { label: 'Customer ID', value: r.customerId } : undefined);
/** Who visits, and when, on a scheduled ticket. */
const visitLine = (r) => {
  if (r.status !== 'scheduled' || !r.technician) return [];
  const date = formatDate(r.scheduledDate);
  return [`Our technician ${r.technician.name} (${formatPhone(r.technician.contactNumber)}) will visit you${date ? ` on ${date}` : ''}.`];
};
/** When the warranty ends, once the installation is completed. */
const installedLine = (r, type) =>
  type === 'installations' && r.status === 'completed' && r.product?.warranty?.expiresAt
    ? [`Your product's warranty has started and is valid until ${formatDate(r.product.warranty.expiresAt)}.`]
    : [];
/** What the admin wrote: the reason for a refusal, or a message. */
const noteLine = (r, note) => (note ? [`${isRefused(r.status) ? 'Reason' : 'Message from our team'}: ${note}`] : []);

/** Each template returns the subject and content of one email. */
export const templates = {
  customerCode: (r, { code, minutes }) => ({
    subject: 'Your OTP for BlueAab',
    heading: 'One-Time Password (OTP)',
    greeting: greeting(r),
    intro: ['Use this OTP to open your BlueAab customer profile on our website.'],
    reference: { label: 'OTP', value: code },
    tables: [],
    outro: [`The OTP is valid for ${minutes} minutes and works once. Never share it: our team will not ask you for it.`, 'If you did not ask for this OTP, you can ignore this email.'],
  }),

  customerWelcome: (r) => ({
    subject: 'We received your product registration',
    heading: 'Product Registration Received',
    greeting: greeting(r),
    intro: ['Thank you for choosing BlueAab. We have received your product warranty registration and our team will review it.'],
    tables: [customerTable(plainPlaces(r)), placeTable(plainPlaces(r)), plainProductTable(r)],
    outro: ['We will issue your Customer ID once the registration is approved. You can then request installation or service online.', ...warrantyNote(r.warranty)],
  }),

  customerIdIssued: (r, { note }) => ({
    subject: `Registration approved: your Customer ID ${r.customerId}`,
    heading: 'Welcome to BlueAab',
    greeting: greeting(r),
    intro: ['Your product warranty registration is approved, and this is your Customer ID.', ...noteLine(r, note)],
    reference: customerReference(r),
    tables: [customerTable(r), placeTable(r), productTable(r)],
    outro: [...warrantyNote(r.warranty), 'Please keep your Customer ID safe. It stays the same for every BlueAab product you register, and you will need it to request installation or service.'],
  }),

  productAdded: (r) => ({
    subject: `Product registered: ${r.modelNumber}`,
    heading: 'New Product Added',
    greeting: greeting(r),
    intro: ['We have received the warranty registration of another BlueAab product. It was added to your existing customer profile.'],
    reference: customerReference(r),
    tables: [customerTable(plainPlaces(r)), placeTable(plainPlaces(r)), plainProductTable(r)],
    outro: ['You can now request installation or service for this product with your Customer ID.', ...warrantyNote(r.warranty)],
  }),

  installationConfirmation: (r) => ({
    subject: `Installation Ticket ${r.number}`,
    heading: 'Installation Ticket Received',
    greeting: greeting(r),
    intro: ['We have received your installation ticket. Our team will contact you to confirm the visit.'],
    reference: { label: 'Installation Ticket Number', value: r.number },
    tables: [installationTable({ ...plainPlaces(r), instructions: '', additionalDetails: '' }), plainProductTable(r.product), customerTable(plainPlaces(r))],
    outro: ['Please keep this number for reference.'],
  }),

  serviceConfirmation: (r) => ({
    subject: `Service Ticket ${r.number}`,
    heading: 'Service Ticket Received',
    greeting: greeting(r),
    intro: ['We have received your service ticket. Our team will contact you soon.'],
    reference: { label: 'Service Ticket Number', value: r.number },
    tables: [serviceTable({ ...plainPlaces(r), description: '', additionalDetails: '' }), plainProductTable(r.product), customerTable(plainPlaces(r))],
    outro: ['Please keep this number for reference.'],
  }),

  updateReceived: (r) => ({
    subject: 'We received your request to update your details',
    heading: 'Details Update Requested',
    greeting: greeting(r),
    intro: ['We have received a request to change the details of your customer profile. Nothing changes until our team has reviewed it.'],
    reference: customerReference(r),
    tables: [
      { title: 'Requested Changes', rows: [['Email Address', r.requested.email && 'New address requested'], ['Billing Address', r.requested.billingAddress && 'New address requested']] },
    ],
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
      ...noteLine(r, note),
    ],
    reference: customerReference(r),
    tables: [requestedTable(r)],
    outro: ['If you did not ask for this, or have any question, please reply to this email or call us.'],
  }),

  /** To the business. It may repeat the message, since only the team reads it. */
  enquiryReceived: (r) => ({
    subject: `New enquiry: ${r.subject.slice(0, 80)}`,
    heading: 'New Contact Enquiry',
    greeting: 'Hello,',
    intro: ['A visitor sent this message from the Contact Us page of the website. Reply to this email to answer them.'],
    tables: [
      {
        title: 'Enquiry Details',
        rows: [
          ['Name', r.name],
          ['Email Address', r.email],
          ['Contact Number', formatPhone(r.contactNumber)],
          ['Subject', r.subject],
          ['Message', r.message],
          ['Received', formatDate(r.createdAt)],
        ],
      },
    ],
    outro: ['The enquiry is also saved in the admin panel under Contact enquiries.'],
  }),

  /** To the visitor. */
  enquiryAcknowledgement: (r) => ({
    subject: 'Thanks for contacting us',
    heading: 'We Received Your Enquiry',
    greeting: `Dear ${plainName(r.name) || 'Customer'},`,
    intro: ['Thank you for contacting us. We have received your enquiry and will be in touch shortly.'],
    tables: [],
    outro: ['If you did not send this enquiry, you can ignore this email.'],
  }),

  /** To the assigned employee. Sent by the team, so it may repeat what the customer wrote. */
  employeeAssignment: (r, { type, employee, update }) => {
    const kind = type === 'installations' ? 'installation' : 'service';
    return {
      subject: `${update ? 'Visit updated' : 'New assignment'}: ${INBOX[type].label} ${r.number}`,
      heading: update ? 'Visit Details Updated' : `New ${type === 'installations' ? 'Installation' : 'Service'} Assignment`,
      greeting: `Dear ${employee.name || 'Team Member'},`,
      intro: [
        update
          ? `The details of the ${kind} visit assigned to you have changed. Please see the latest details below.`
          : `You have been assigned the ${kind} ticket below. Please contact the customer before the visit.`,
      ],
      reference: { label: 'Ticket Number', value: r.number },
      tables: [
        {
          title: 'Visit Details',
          rows: [
            ['Scheduled Visit Date', formatDate(r.scheduledDate) || 'To be confirmed'],
            ...placeRows({ ...r, installationAddress: r.installationAddress || 'Not on record. Please ask the customer.' }, type === 'installations' ? 'Installation' : 'Service'),
            ...(type === 'installations' ? [['Customer Availability', r.availability], ['Preferred Date', formatDate(r.preferredDate)]] : []),
          ],
        },
        {
          title: 'Customer Details',
          rows: [
            ['Customer ID', r.customerId],
            ['Company / Individual Name', r.customer.name],
            ['Contact Number', formatPhone(r.customer.contactNumber)],
            ['Email ID', r.customer.email],
            ['Billing Address', r.customer.billingAddress],
          ],
        },
        productTable(r.product),
        type === 'installations'
          ? { title: 'Installation Instructions', rows: [['Instructions', r.instructions], ['Additional Remarks', r.additionalDetails]] }
          : { title: 'Reported Issue', rows: [['Issue Category', r.issueCategory], ['Problem Description', r.description], ['Additional Remarks', r.additionalDetails]] },
      ],
      outro: ['For any question about this visit, please contact the office.'],
    };
  },

  statusUpdate: (r, { type, note }) => ({
    subject: `${INBOX[type].label} ${r.number ?? r.modelNumber}: ${STATUS_LABELS[r.status]}`,
    heading: `${INBOX[type].label} Update`,
    greeting: greeting(r),
    intro: [`The status of your ${INBOX[type].label.toLowerCase()} is now "${STATUS_LABELS[r.status]}".`, ...visitLine(r), ...installedLine(r, type), ...noteLine(r, note)],
    reference: r.number ? { label: 'Ticket Number', value: r.number } : customerReference(r),
    tables: type === 'registrations'
      ? [customerTable(r), placeTable(r), productTable(r)]
      : [type === 'installations' ? installationTable(r) : serviceTable(r), technicianTable(r.technician), productTable(r.product), customerTable(r)],
    outro: [
      ...(type === 'registrations' && r.status === 'rejected' && !r.customerId ? ['You can correct the details and register again on our website as a new customer.'] : []),
      'For any question, reply to this email or call us.',
    ],
  }),
};
