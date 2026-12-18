import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/layout/Layout.jsx';
import { RouteError } from './components/common/RouteError.jsx';
import { ROUTES } from './config/routes.js';
import { isOffline } from './lib/connection.js';

/** Keeps the header on screen while the first page downloads. */
const Loading = () => <main className="page-main vh-100" aria-busy="true" />;

/** Waiting times before retrying a page download. */
const RETRY_AFTER_MS = [1000, 2500];

async function download(load, attempt = 0) {
  try {
    return await load();
  } catch (err) {
    // Retrying does not help when offline or when a style sheet failed.
    if (attempt >= RETRY_AFTER_MS.length || isOffline() || /unable to preload css/i.test(err?.message)) throw err;
    await new Promise((r) => { setTimeout(r, RETRY_AFTER_MS[attempt]); });
    return download(load, attempt + 1);
  }
}

const page = (load) => ({ lazy: async () => ({ Component: (await download(load)).default }), HydrateFallback: Loading });

/** Each page is downloaded when opened. seo/seoPlugin.js reads this list. */
const PAGES = {
  '/': () => import('./pages/HomePage.jsx'),
  '/about': () => import('./pages/AboutPage.jsx'),
  '/installation': () => import('./pages/InstallationPage.jsx'),
  '/maintenance': () => import('./pages/MaintenancePage.jsx'),
  '/repair': () => import('./pages/RepairPage.jsx'),
  '/split-ac': () => import('./pages/SplitAcPage.jsx'),
  '/commercial-ac': () => import('./pages/CommercialAcPage.jsx'),
  '/vrf-systems': () => import('./pages/VrfSystemsPage.jsx'),
  '/water-coolers': () => import('./pages/WaterCoolersPage.jsx'),
  '/deep-freezers': () => import('./pages/DeepFreezersPage.jsx'),
  '/cold-rooms': () => import('./pages/ColdRoomsPage.jsx'),
  '/ice-machines': () => import('./pages/IceMachinesPage.jsx'),
  '/purifier': () => import('./pages/PurifierPage.jsx'),
  '/blueaab': () => import('./pages/BlueAabPage.jsx'),
  '/portfolio': () => import('./pages/PortfolioPage.jsx'),
  '/blog': () => import('./pages/BlogPage.jsx'),
  '/contact': () => import('./pages/ContactPage.jsx'),
  '/privacy-policy': () => import('./pages/PrivacyPolicyPage.jsx'),
  '/blueaab/product-registration': () => import('./pages/ProductRegistrationPage.jsx'),
  '/blueaab/registration-success': () => import('./pages/RegistrationSuccessPage.jsx'),
  '/blueaab/requests': () => import('./pages/CustomerRequestsPage.jsx'),
  '/blueaab/request-success': () => import('./pages/RequestSuccessPage.jsx'),
  '/blueaab/update-details': () => import('./pages/UpdateDetailsPage.jsx'),
  '/blueaab/warranty': () => import('./pages/WarrantyPage.jsx'),
};

/** Old addresses of pages now under BlueAab. */
const MOVED = {
  '/product-registration': '/blueaab/product-registration',
  '/installation-request': '/blueaab/requests?type=installation',
  '/service-request': '/blueaab/requests?type=service',
};

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      {
        // Inside the layout, so the header and footer stay.
        errorElement: <RouteError />,
        children: [
          ...Object.entries(PAGES).map(([path, load]) => ({ path, ...page(load) })),
          { path: '/blog/:slug', ...page(() => import('./pages/BlogPostPage.jsx')) },
          { path: '/blueaab/products/:slug', ...page(() => import('./pages/BlueAabProductPage.jsx')) },
          // Keeps old website links ("/split-ac.html") working.
          ...ROUTES.map(({ path }) => ({ path: path === '/' ? '/index.html' : `${path}.html`, element: <Navigate to={path} replace /> })),
          ...Object.entries(MOVED).flatMap(([from, to]) => [from, `${from}.html`].map((path) => ({ path, element: <Navigate to={to} replace /> }))),
          { path: '*', ...page(() => import('./pages/NotFoundPage.jsx')) },
        ],
      },
    ],
  },
]);
