export const API_PREFIX = '/api/v1';

export const REFRESH_COOKIE_NAME = 'ab_refresh';
export const REFRESH_COOKIE_PATH = `${API_PREFIX}/auth`;

/** Marks a browser that has signed in before (utils/deviceTrust.js). */
export const DEVICE_COOKIE_NAME = 'ab_device';
export const DEVICE_TRUST_MS = 180 * 24 * 60 * 60 * 1000;

export const PAGINATION = Object.freeze({ DEFAULT_PAGE: 1, DEFAULT_LIMIT: 10, MAX_LIMIT: 100 });

const MB = 1024 * 1024;
// No SVG: it can contain scripts.
const IMAGES = ['image/png', 'image/jpeg', 'image/webp'];
const ICONS = ['image/x-icon', 'image/vnd.microsoft.icon'];

/** Accepted types, size per file and number of files. */
export const UPLOADS = Object.freeze({
  image: { mimes: IMAGES, label: 'PNG, JPG or WEBP', maxSize: 5 * MB, maxFiles: 1 },
  branding: { mimes: [...IMAGES, ...ICONS], label: 'PNG, JPG, WEBP or ICO', maxSize: 2 * MB, maxFiles: 1 },
  avatar: { mimes: IMAGES, label: 'PNG, JPG or WEBP', maxSize: 2 * MB, maxFiles: 1 },
  invoice: { mimes: ['application/pdf', 'image/png', 'image/jpeg'], label: 'PDF, JPG or PNG', maxSize: 5 * MB, maxFiles: 1 },
  photos: { mimes: IMAGES, label: 'PNG, JPG or WEBP', maxSize: 5 * MB, maxFiles: 5 },
});

/**
 * `slug` links a category to its website page.
 * `seoTitle` and `seoDescription` are the first search engine details of the page. The admin panel edits them.
 */
export const PRODUCT_CATEGORIES = Object.freeze([
  {
    slug: 'split-ac',
    name: 'Split AC',
    sortOrder: 1,
    seoTitle: 'Split AC Sales & Installation in Mumbai | Airoaab Technologies',
    seoDescription: 'Quiet, energy-efficient split air conditioners for homes and offices in Mumbai, with expert advice, professional installation and after-sales service.',
  },
  {
    slug: 'commercial-ac',
    name: 'Commercial AC',
    sortOrder: 2,
    seoTitle: 'Commercial AC Systems in Mumbai | Airoaab Technologies',
    seoDescription: 'Commercial air conditioning for offices, shops and industry: VRV / VRF systems, chiller plants, ductable, cassette and package units in Mumbai.',
  },
  {
    slug: 'water-coolers',
    name: 'Water Coolers',
    sortOrder: 3,
    seoTitle: 'Water Coolers & Dispensers in Mumbai | Airoaab Technologies',
    seoDescription: 'Bottled, plumbed-in and industrial water coolers and water dispensers for homes, offices and factories, supplied and installed in Mumbai.',
  },
  {
    slug: 'deep-freezers',
    name: 'Deep Freezers',
    sortOrder: 4,
    seoTitle: 'Commercial Deep Freezers in Mumbai | Airoaab Technologies',
    seoDescription: 'Chest, upright, island display and ultra-low temperature deep freezers for restaurants, shops and laboratories in Mumbai.',
  },
  {
    slug: 'ice-machines',
    name: 'Ice Machines',
    sortOrder: 5,
    seoTitle: 'Commercial Ice Machines in Mumbai | Airoaab Technologies',
    seoDescription: 'Cube, flake, nugget and gourmet ice machines for bars, restaurants, hotels and healthcare in Mumbai, with installation and service.',
  },
  { slug: 'purifier', name: 'Purifier', sortOrder: 6 },
  {
    slug: 'blueaab',
    name: 'BlueAab',
    sortOrder: 7,
    seoTitle: 'BlueAab Products | Airoaab Technologies',
    seoDescription: 'See the BlueAab range with product details and specifications. Register your BlueAab product and request installation or service online.',
  },
]);

/** Longest search engine title and description. */
export const SEO_LIMITS = Object.freeze({ title: 70, description: 200 });

/** Filter buttons of the Portfolio page, in order. Projects may add new ones. */
export const PORTFOLIO_CATEGORIES = Object.freeze([
  'AC Installation', 'Ducted AC', 'Cold Rooms', 'Deep Freezers', 'Water Coolers', 'Refrigeration', 'Residential AC', 'Water Purifier',
]);

export const AVAILABILITY_SLOTS = Object.freeze(['Any time', 'Morning (9 AM - 12 PM)', 'Afternoon (12 PM - 4 PM)', 'Evening (4 PM - 8 PM)']);

/** Service issues of BlueAab purifiers, until they are changed in Settings. */
export const DEFAULT_ISSUE_CATEGORIES = Object.freeze([
  'No Water or Low Water Flow',
  'Water Leakage',
  'Water Quality or Taste',
  'Filter or Membrane Replacement',
  'UV Lamp Issue',
  'Not Turning On / Electrical Problem',
  'Strange Noise',
  'Other',
]);
export const MAX_ISSUE_CATEGORIES = 30;

/**
 * The first status is for new records. `open` counts as unfinished work.
 * `released` statuses allow a new request or registration for the same product.
 */
export const INBOX = Object.freeze({
  registrations: {
    label: 'Product registration',
    statuses: ['pending', 'approved', 'rejected'],
    open: ['pending'],
    released: ['rejected'],
  },
  installations: {
    label: 'Installation ticket',
    statuses: ['pending', 'scheduled', 'in_progress', 'completed', 'cancelled'],
    open: ['pending', 'scheduled', 'in_progress'],
    released: ['completed', 'cancelled'],
  },
  services: {
    label: 'Service ticket',
    statuses: ['pending', 'scheduled', 'in_progress', 'resolved', 'cancelled'],
    open: ['pending', 'scheduled', 'in_progress'],
    released: ['resolved', 'cancelled'],
  },
  enquiries: {
    label: 'Contact enquiry',
    statuses: ['new', 'in_progress', 'closed'],
    open: ['new', 'in_progress'],
    released: [],
  },
  updates: {
    label: 'Customer update request',
    statuses: ['pending', 'approved', 'rejected'],
    open: ['pending'],
    released: ['approved', 'rejected'],
  },
});

export const STATUS_LABELS = Object.freeze({
  pending: 'Pending', approved: 'Approved', rejected: 'Rejected', scheduled: 'Scheduled', in_progress: 'In progress',
  completed: 'Completed', resolved: 'Resolved', cancelled: 'Cancelled', new: 'New', closed: 'Closed',
});

/** Changing to one of these needs a reason, which the customer can see. */
export const REFUSED_STATUSES = Object.freeze(['rejected', 'cancelled']);

/** Reference numbers. Tickets: prefix + YYMMDD + a counter that starts again each day. `random`: prefix + 8 random digits. */
export const NUMBERING = Object.freeze({
  customer: { label: 'Customer ID', prefix: 'CUST', random: true },
  installation: { label: 'Installation Ticket Number', prefix: 'INST' },
  service: { label: 'Service Ticket Number', prefix: 'SERV' },
});

export const EMAIL = Object.freeze({ MAX_ATTEMPTS: 5, RETRY_DELAYS_MIN: [1, 5, 30, 120], WORKER_INTERVAL_MS: 30_000, MAX_PER_RECIPIENT_DAY: 20 });

/** OTPs emailed to BlueAab customers. After MAX_ATTEMPTS wrong tries, checking and sending stop for BLOCK_MS. */
export const CUSTOMER_CODE = Object.freeze({
  TTL_MS: 3 * 60 * 1000, RESEND_MS: 60 * 1000, MAX_ATTEMPTS: 5, BLOCK_MS: 10 * 60 * 1000, MAX_PER_HOUR: 10, MAX_PER_HOUR_ALL: 200,
});

/** How long a customer can use the BlueAab forms after entering the OTP. */
export const CUSTOMER_SESSION = '2h';

/** Default business details, editable in Settings. */
export const DEFAULT_BUSINESS = Object.freeze({
  businessName: 'Airoaab Technologies',
  tagline: 'For Your Health & Comfort',
  email: 'info.airoaab@gmail.com',
  contactNumber: '9820122088',
  address: '302/A, Kohinoor Apartment, Station Road, Jogeshwari West, Mumbai, Maharashtra - 400102',
  whatsapp: '9820122088',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3622.0490896465312!2d72.84593387502913!3d19.138916682078623!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7b79c3df0ff9b%3A0xed620d40b932e3eb!2sAiroaab%20Technologies!5e1!3m2!1sen!2sin!4v1761399010881!5m2!1sen!2sin',
});
