// Each page is downloaded when needed.
export const pages = {
  login: () => import('./pages/auth/LoginPage'),
  dashboard: () => import('./pages/dashboard/DashboardPage'),
  products: () => import('./pages/products/ProductsPage'),
  productView: () => import('./pages/products/ProductViewPage'),
  productEditor: () => import('./pages/products/ProductEditorPage'),
  warranty: () => import('./pages/products/WarrantyPage'),
  portfolio: () => import('./pages/portfolio/PortfolioPage'),
  portfolioView: () => import('./pages/portfolio/PortfolioViewPage'),
  portfolioEditor: () => import('./pages/portfolio/PortfolioEditorPage'),
  blog: () => import('./pages/blog/BlogPage'),
  blogView: () => import('./pages/blog/BlogViewPage'),
  blogEditor: () => import('./pages/blog/BlogEditorPage'),
  testimonials: () => import('./pages/testimonials/TestimonialsPage'),
  testimonialView: () => import('./pages/testimonials/TestimonialViewPage'),
  testimonialEditor: () => import('./pages/testimonials/TestimonialEditorPage'),
  inbox: () => import('./pages/inbox/InboxPage'),
  inboxRecord: () => import('./pages/inbox/InboxRecordPage'),
  customers: () => import('./pages/customers/CustomersPage'),
  customer: () => import('./pages/inbox/CustomerPage'),
  profile: () => import('./pages/profile/ProfilePage'),
  settings: () => import('./pages/settings/SettingsPage'),
  notFound: () => import('./pages/NotFoundPage'),
};

const PRELOADS = [
  [/^\/login\/?$/, pages.login],
  [/^\/(dashboard\/?)?$/, pages.dashboard],
  [/^\/products\/[^/]+\/?$/, pages.products],
  [/^\/products\/[^/]+\/(new|[^/]+\/edit)\/?$/, pages.productEditor],
  [/^\/products\/blueaab\/warranty\/?$/, pages.warranty],
  [/^\/products\/[^/]+\/[^/]+\/?$/, pages.productView],
  [/^\/portfolio\/?$/, pages.portfolio],
  [/^\/portfolio\/(new|[^/]+\/edit)\/?$/, pages.portfolioEditor],
  [/^\/portfolio\/[^/]+\/?$/, pages.portfolioView],
  [/^\/blog\/?$/, pages.blog],
  [/^\/blog\/(new|[^/]+\/edit)\/?$/, pages.blogEditor],
  [/^\/blog\/[^/]+\/?$/, pages.blogView],
  [/^\/testimonials\/?$/, pages.testimonials],
  [/^\/testimonials\/(new|[^/]+\/edit)\/?$/, pages.testimonialEditor],
  [/^\/testimonials\/[^/]+\/?$/, pages.testimonialView],
  [/^\/inbox(\/[^/]+)?\/?$/, pages.inbox],
  [/^\/customers\/?$/, pages.customers],
  [/^\/customers\/[^/]+\/?$/, pages.customer],
  [/^\/inbox\/[^/]+\/[^/]+\/?$/, pages.inboxRecord],
  [/^\/profile\/?$/, pages.profile],
  [/^\/settings\/?$/, pages.settings],
];

/** Separate, so the login page does not download it. */
export const loadAppLayout = () => import('./components/layout/AppLayout').then((m) => ({ default: m.AppLayout }));

// Ignore errors: the page itself loads again and reports them.
const quietly = (load) => load().catch(() => {});

function whenIdle(run) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}

/** Downloads the opened page while the session is restored. */
export function preloadRoute(pathname) {
  const match = PRELOADS.find(([pattern]) => pattern.test(pathname));
  if (match) quietly(match[1]);
  if (match?.[1] === pages.login) whenIdle(() => quietly(loadAppLayout));
  else quietly(loadAppLayout);
}

/** Downloads the other pages when the browser is idle. */
export const preloadAllPages = () => whenIdle(() => Object.entries(pages).forEach(([name, load]) => name !== 'login' && quietly(load)));
