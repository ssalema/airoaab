import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router';
import { GuestRoute, ProtectedRoute } from './components/guards/RouteGuards';
import { RouteError } from './components/common/RouteError';
import {
  AppShellSkeleton, DashboardSkeleton, DetailPageSkeleton, EditorPageSkeleton, ListPageSkeleton, LoginSkeleton, SettingsPageSkeleton, SimplePageSkeleton,
} from './components/common/Skeletons';
import { CATEGORIES, INBOX, ROUTES } from './config/constants';
import { loadAppLayout, pages, preloadRoute } from './routePages';

const AppLayout = lazy(loadAppLayout);
const LoginPage = lazy(pages.login);
const DashboardPage = lazy(pages.dashboard);
const ProductsPage = lazy(pages.products);
const ProductEditorPage = lazy(pages.productEditor);
const PortfolioPage = lazy(pages.portfolio);
const PortfolioEditorPage = lazy(pages.portfolioEditor);
const BlogPage = lazy(pages.blog);
const BlogEditorPage = lazy(pages.blogEditor);
const InboxPage = lazy(pages.inbox);
const InboxRecordPage = lazy(pages.inboxRecord);
const CustomerPage = lazy(pages.customer);
const SettingsPage = lazy(pages.settings);
const NotFoundPage = lazy(pages.notFound);

preloadRoute(window.location.pathname);

/** Page with a loading placeholder shaped like it. */
const page = (element, Fallback) => <Suspense fallback={<Fallback />}>{element}</Suspense>;

/** Page for one record. The key starts it fresh when another record opens, so no form keeps old values. */
function ById({ page: Page, allowed, param }) {
  const params = useParams();
  if (allowed && !(params[param] in allowed)) return <NotFoundPage />;
  return <Page key={Object.values(params).join('/')} />;
}
const product = { allowed: CATEGORIES, param: 'category' };
const inbox = { allowed: INBOX, param: 'type' };

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    errorElement: <RouteError />,
    children: [{ path: '/login', element: page(<LoginPage />, LoginSkeleton) }],
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteError />,
    children: [
      {
        element: page(<AppLayout />, AppShellSkeleton),
        children: [
          {
            // Catches page errors here, so the sidebar and top bar stay usable.
            errorElement: <RouteError inline />,
            children: [
              { index: true, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
              { path: 'dashboard', element: page(<DashboardPage />, DashboardSkeleton) },
              { path: 'products/:category', element: page(<ById page={ProductsPage} {...product} />, ListPageSkeleton) },
              { path: 'products/:category/new', element: page(<ById page={ProductEditorPage} {...product} />, EditorPageSkeleton) },
              { path: 'products/:category/:id', element: page(<ById page={ProductEditorPage} {...product} />, EditorPageSkeleton) },
              { path: 'portfolio', element: page(<PortfolioPage />, ListPageSkeleton) },
              { path: 'portfolio/new', element: page(<PortfolioEditorPage key="new" />, EditorPageSkeleton) },
              { path: 'portfolio/:id', element: page(<ById page={PortfolioEditorPage} />, EditorPageSkeleton) },
              { path: 'blog', element: page(<BlogPage />, ListPageSkeleton) },
              { path: 'blog/new', element: page(<BlogEditorPage key="new" />, EditorPageSkeleton) },
              { path: 'blog/:id', element: page(<ById page={BlogEditorPage} />, EditorPageSkeleton) },
              { path: 'inbox', element: <Navigate to={ROUTES.inbox('registrations')} replace /> },
              { path: 'inbox/:type', element: page(<ById page={InboxPage} {...inbox} />, ListPageSkeleton) },
              { path: 'inbox/customers/:id', element: page(<ById page={CustomerPage} />, DetailPageSkeleton) },
              { path: 'inbox/:type/:id', element: page(<ById page={InboxRecordPage} {...inbox} />, DetailPageSkeleton) },
              { path: 'settings', element: page(<SettingsPage />, SettingsPageSkeleton) },
              { path: '*', element: page(<NotFoundPage />, SimplePageSkeleton) },
            ],
          },
        ],
      },
    ],
  },
]);
