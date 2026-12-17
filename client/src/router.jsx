import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/layout/Layout.jsx';
import { RouteError } from './components/common/RouteError.jsx';
import { ROUTES } from './config/routes.js';

const page = (load) => async () => ({ Component: (await load()).default });

/** Each page is its own download, fetched when first opened. */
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

/** Addresses these pages had before they moved into the BlueAab section. */
const MOVED = {
  '/product-registration': '/blueaab/product-registration',
  '/installation-request': '/blueaab/requests?type=installation',
  '/service-request': '/blueaab/requests?type=service',
};

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    // Keeps the header on screen while the first page downloads.
    HydrateFallback: () => null,
    children: [
      ...Object.entries(PAGES).map(([path, load]) => ({ path, lazy: page(load) })),
      { path: '/blog/:slug', lazy: page(() => import('./pages/BlogPostPage.jsx')) },
      // Links to the old website ("/split-ac.html") keep working.
      ...ROUTES.map(({ path }) => ({ path: path === '/' ? '/index.html' : `${path}.html`, element: <Navigate to={path} replace /> })),
      ...Object.entries(MOVED).flatMap(([from, to]) => [from, `${from}.html`].map((path) => ({ path, element: <Navigate to={to} replace /> }))),
      { path: '*', lazy: page(() => import('./pages/NotFoundPage.jsx')) },
    ],
  },
]);
