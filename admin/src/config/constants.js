// The address in public/config.js wins over the one set at build time.
export const API_BASE_URL = (window.__APP_CONFIG__?.API_URL || import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');

export const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

export const PERIODS = Object.freeze({ MONTHLY: 'monthly', YEARLY: 'yearly', ALL: 'all', CUSTOM: 'custom' });

export const ROUTES = Object.freeze({
  LOGIN: '/login',
  HOME: '/',
  DASHBOARD: '/dashboard',
  products: (category) => `/products/${category}`,
  productNew: (category) => `/products/${category}/new`,
  product: (category, id) => `/products/${category}/${id}`,
  PORTFOLIO: '/portfolio',
  PORTFOLIO_NEW: '/portfolio/new',
  project: (id) => `/portfolio/${id}`,
  BLOG: '/blog',
  BLOG_NEW: '/blog/new',
  post: (id) => `/blog/${id}`,
  INBOX: '/inbox',
  inbox: (type) => `/inbox/${type}`,
  inboxRecord: (type, id) => `/inbox/${type}/${id}`,
  customer: (id) => `/inbox/customers/${id}`,
  SETTINGS: '/settings',
  settingsTab: (tab) => `/settings?tab=${tab}`,
});

/** Product categories, as on the website. `slug` matches the API. */
export const CATEGORIES = Object.freeze({
  'split-ac': { name: 'Split AC', subtitle: 'Products on the Split AC page.' },
  'commercial-ac': { name: 'Commercial AC', subtitle: 'Products on the Commercial AC page.' },
  'water-coolers': { name: 'Water Coolers', subtitle: 'Products on the Water Coolers page.' },
  'deep-freezers': { name: 'Deep Freezers', subtitle: 'Products on the Deep Freezers page.' },
  'ice-machines': { name: 'Ice Machine', subtitle: 'Products on the Ice Machines page.' },
  purifier: { name: 'Purifier', subtitle: 'Products on the Purifier page.' },
  blueaab: { name: 'BlueAab', subtitle: 'Products and categories on the BlueAab page.', subCategories: true },
});
export const MAX_PRODUCT_IMAGES = 6;

/** Inbox sections. Statuses are in the order a record normally moves through them. */
export const INBOX = Object.freeze({
  registrations: {
    tab: 'Product Registrations', short: 'Registrations', single: 'Product registration', statuses: ['pending', 'approved', 'rejected'],
  },
  installations: {
    tab: 'Installation Requests', short: 'Installations', single: 'Installation request', statuses: ['pending', 'scheduled', 'in_progress', 'completed', 'cancelled'], scheduled: true,
  },
  services: {
    tab: 'Service Requests', short: 'Services', single: 'Service request', statuses: ['pending', 'scheduled', 'in_progress', 'resolved', 'cancelled'], scheduled: true,
  },
  enquiries: { tab: 'Contact Us', short: 'Contact Us', single: 'Contact enquiry', statuses: ['new', 'in_progress', 'closed'] },
  updates: {
    tab: 'Customer Update Requests', short: 'Detail Updates', single: 'Customer update request', statuses: ['pending', 'approved', 'rejected'],
  },
});

export const STATUS_META = Object.freeze({
  pending: { label: 'Pending', color: 'warning' },
  new: { label: 'New', color: 'warning' },
  scheduled: { label: 'Scheduled', color: 'info' },
  in_progress: { label: 'In progress', color: 'primary' },
  approved: { label: 'Approved', color: 'success' },
  completed: { label: 'Completed', color: 'success' },
  resolved: { label: 'Resolved', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
  cancelled: { label: 'Cancelled', color: 'default' },
  closed: { label: 'Closed', color: 'default' },
});

export const EMAIL_STATUS_META = Object.freeze({
  queued: { label: 'Waiting to send', color: 'warning' },
  sending: { label: 'Sending', color: 'info' },
  sent: { label: 'Sent', color: 'success' },
  failed: { label: 'Not sent', color: 'error' },
});
