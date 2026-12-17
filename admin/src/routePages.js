// Each page is its own file, downloaded when needed.
export const pages = {
  login: () => import('./pages/auth/LoginPage'),
  dashboard: () => import('./pages/dashboard/DashboardPage'),
  products: () => import('./pages/products/ProductsPage'),
  productEditor: () => import('./pages/products/ProductEditorPage'),
  portfolio: () => import('./pages/portfolio/PortfolioPage'),
  portfolioEditor: () => import('./pages/portfolio/PortfolioEditorPage'),
  blog: () => import('./pages/blog/BlogPage'),
  blogEditor: () => import('./pages/blog/BlogEditorPage'),
  inbox: () => import('./pages/inbox/InboxPage'),
  inboxRecord: () => import('./pages/inbox/InboxRecordPage'),
  customer: () => import('./pages/inbox/CustomerPage'),
  settings: () => import('./pages/settings/SettingsPage'),
  notFound: () => import('./pages/NotFoundPage'),
};

const PRELOADS = [
  [/^\/login\/?$/, pages.login],
  [/^\/(dashboard\/?)?$/, pages.dashboard],
  [/^\/products\/[^/]+\/?$/, pages.products],
  [/^\/products\/[^/]+\/[^/]+\/?$/, pages.productEditor],
  [/^\/portfolio\/?$/, pages.portfolio],
  [/^\/portfolio\/[^/]+\/?$/, pages.portfolioEditor],
  [/^\/blog\/?$/, pages.blog],
  [/^\/blog\/[^/]+\/?$/, pages.blogEditor],
  [/^\/inbox(\/[^/]+)?\/?$/, pages.inbox],
  [/^\/inbox\/customers\/[^/]+\/?$/, pages.customer],
  [/^\/inbox\/[^/]+\/[^/]+\/?$/, pages.inboxRecord],
  [/^\/settings\/?$/, pages.settings],
];

/** Sidebar and top bar. Separate, so the login page never downloads them. */
export const loadAppLayout = () => import('./components/layout/AppLayout').then((m) => ({ default: m.AppLayout }));

// A failed preload is ignored: the page itself loads again and reports the error.
const quietly = (load) => load().catch(() => {});

function whenIdle(run) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}

/** Downloads the opened page while the session is being restored. */
export function preloadRoute(pathname) {
  const match = PRELOADS.find(([pattern]) => pattern.test(pathname));
  if (match) quietly(match[1]);
  if (match?.[1] === pages.login) whenIdle(() => quietly(loadAppLayout));
  else quietly(loadAppLayout);
}

/** Once signed in and idle, downloads the other pages so opening them is instant. */
export const preloadAllPages = () => whenIdle(() => Object.entries(pages).forEach(([name, load]) => name !== 'login' && quietly(load)));
