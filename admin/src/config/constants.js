// public/config.js overrides the address set at build time.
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
  productEdit: (category, id) => `/products/${category}/${id}/edit`,
  /** Only BlueAab products have a warranty period. */
  WARRANTY: '/products/blueaab/warranty',
  PORTFOLIO: '/portfolio',
  PORTFOLIO_NEW: '/portfolio/new',
  project: (id) => `/portfolio/${id}`,
  projectEdit: (id) => `/portfolio/${id}/edit`,
  BLOG: '/blog',
  BLOG_NEW: '/blog/new',
  post: (id) => `/blog/${id}`,
  postEdit: (id) => `/blog/${id}/edit`,
  TESTIMONIALS: '/testimonials',
  TESTIMONIALS_NEW: '/testimonials/new',
  testimonial: (id) => `/testimonials/${id}`,
  testimonialEdit: (id) => `/testimonials/${id}/edit`,
  INBOX: '/inbox',
  inbox: (type) => `/inbox/${type}`,
  /** Only records that still need work. */
  inboxOpen: (type) => `/inbox/${type}?status=open`,
  inboxRecord: (type, id) => `/inbox/${type}/${id}`,
  CUSTOMERS: '/customers',
  customer: (id) => `/customers/${id}`,
  PROFILE: '/profile',
  SETTINGS: '/settings',
  settingsTab: (tab) => `/settings?tab=${tab}`,
});

/** `slug` must match the API. */
export const CATEGORIES = Object.freeze({
  'split-ac': { name: 'Split AC', subtitle: 'Products on the Split AC page.' },
  'commercial-ac': { name: 'Commercial AC', subtitle: 'Products on the Commercial AC page.' },
  'water-coolers': { name: 'Water Coolers', subtitle: 'Products on the Water Coolers page.' },
  'deep-freezers': { name: 'Deep Freezers', subtitle: 'Products on the Deep Freezers page.' },
  'ice-machines': { name: 'Ice Machine', subtitle: 'Products on the Ice Machines page.' },
  blueaab: { name: 'BlueAab', subtitle: 'Products on the BlueAab page.' },
});
export const MAX_PRODUCT_IMAGES = 6;

/** Statuses are in their normal order. */
export const INBOX = Object.freeze({
  registrations: {
    tab: 'Product registrations', short: 'Registrations', single: 'Product registration', statuses: ['pending', 'approved', 'rejected'],
  },
  installations: {
    tab: 'Installation tickets', short: 'Installations', single: 'Installation ticket', statuses: ['pending', 'scheduled', 'in_progress', 'completed', 'cancelled'], scheduled: true,
  },
  services: {
    tab: 'Service tickets', short: 'Services', single: 'Service ticket', statuses: ['pending', 'scheduled', 'in_progress', 'resolved', 'cancelled'], scheduled: true,
  },
  enquiries: { tab: 'Contact enquiries', short: 'Enquiries', single: 'Contact enquiry', statuses: ['new', 'in_progress', 'closed'] },
  updates: {
    tab: 'Customer update requests', short: 'Update requests', single: 'Customer update request', statuses: ['pending', 'approved', 'rejected'],
  },
});

/** Changing to one of these needs a reason, which the customer can see. */
export const REASON_LABELS = Object.freeze({ rejected: 'Reason for rejection', cancelled: 'Reason for cancellation' });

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
