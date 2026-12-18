import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router';
import { GuestRoute, ProtectedRoute } from './components/guards/RouteGuards';
import { RouteError } from './components/common/RouteError';
import {
  AppShellSkeleton, CustomerPageSkeleton, DashboardSkeleton, DetailPageSkeleton, EditorPageSkeleton, InboxPageSkeleton, ListPageSkeleton, LoginSkeleton,
  ProfilePageSkeleton, SettingsPageSkeleton, SimplePageSkeleton, ViewPageSkeleton,
} from './components/common/Skeletons';
import { CATEGORIES, INBOX, ROUTES } from './config/constants';
import { loadAppLayout, pages, preloadRoute } from './routePages';

const AppLayout = lazy(loadAppLayout);
const LoginPage = lazy(pages.login);
const DashboardPage = lazy(pages.dashboard);
const ProductsPage = lazy(pages.products);
const ProductViewPage = lazy(pages.productView);
const ProductEditorPage = lazy(pages.productEditor);
const PortfolioPage = lazy(pages.portfolio);
const PortfolioViewPage = lazy(pages.portfolioView);
const PortfolioEditorPage = lazy(pages.portfolioEditor);
const BlogPage = lazy(pages.blog);
const BlogViewPage = lazy(pages.blogView);
const BlogEditorPage = lazy(pages.blogEditor);
const InboxPage = lazy(pages.inbox);
const InboxRecordPage = lazy(pages.inboxRecord);
const CustomerPage = lazy(pages.customer);
const ProfilePage = lazy(pages.profile);
const SettingsPage = lazy(pages.settings);
const NotFoundPage = lazy(pages.notFound);

preloadRoute(window.location.pathname);

const page = (element, Fallback) => <Suspense fallback={<Fallback />}>{element}</Suspense>;

/** Page for one record. The key resets the form when another record opens. */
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
            // Keeps the sidebar and top bar when a page fails.
            errorElement: <RouteError inline />,
            children: [
              { index: true, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
              { path: 'dashboard', element: page(<DashboardPage />, DashboardSkeleton) },
              { path: 'products/:category', element: page(<ById page={ProductsPage} {...product} />, ListPageSkeleton) },
              { path: 'products/:category/new', element: page(<ById page={ProductEditorPage} {...product} />, EditorPageSkeleton) },
              { path: 'products/:category/:id', element: page(<ById page={ProductViewPage} {...product} />, ViewPageSkeleton) },
              { path: 'products/:category/:id/edit', element: page(<ById page={ProductEditorPage} {...product} />, EditorPageSkeleton) },
              { path: 'portfolio', element: page(<PortfolioPage />, ListPageSkeleton) },
              { path: 'portfolio/new', element: page(<PortfolioEditorPage key="new" />, EditorPageSkeleton) },
              { path: 'portfolio/:id', element: page(<ById page={PortfolioViewPage} />, ViewPageSkeleton) },
              { path: 'portfolio/:id/edit', element: page(<ById page={PortfolioEditorPage} />, EditorPageSkeleton) },
              { path: 'blog', element: page(<BlogPage />, ListPageSkeleton) },
              { path: 'blog/new', element: page(<BlogEditorPage key="new" />, EditorPageSkeleton) },
              { path: 'blog/:id', element: page(<ById page={BlogViewPage} />, ViewPageSkeleton) },
              { path: 'blog/:id/edit', element: page(<ById page={BlogEditorPage} />, EditorPageSkeleton) },
              { path: 'inbox', element: <Navigate to={ROUTES.inbox('registrations')} replace /> },
              { path: 'inbox/:type', element: page(<ById page={InboxPage} {...inbox} />, InboxPageSkeleton) },
              { path: 'inbox/customers/:id', element: page(<ById page={CustomerPage} />, CustomerPageSkeleton) },
              { path: 'inbox/:type/:id', element: page(<ById page={InboxRecordPage} {...inbox} />, DetailPageSkeleton) },
              { path: 'profile', element: page(<ProfilePage />, ProfilePageSkeleton) },
              { path: 'settings', element: page(<SettingsPage />, SettingsPageSkeleton) },
              { path: '*', element: page(<NotFoundPage />, SimplePageSkeleton) },
            ],
          },
        ],
      },
    ],
  },
]);
