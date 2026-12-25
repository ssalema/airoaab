import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router';
import { GuestRoute, ProtectedRoute } from './components/guards/RouteGuards';
import { RouteError } from './components/common/RouteError';
import {
  AppShellSkeleton, CustomerPageSkeleton, DashboardSkeleton, DetailPageSkeleton, EditorPageSkeleton, InboxPageSkeleton, ListPageSkeleton, LoginSkeleton,
  ProfilePageSkeleton, SettingsPageSkeleton, SimplePageSkeleton, ViewPageSkeleton, WarrantyPageSkeleton,
} from './components/common/Skeletons';
import { CATEGORIES, INBOX, ROUTES } from './config/constants';
import { loadAppLayout, pages, preloadRoute } from './routePages';

const AppLayout = lazy(loadAppLayout);
const LoginPage = lazy(pages.login);
const DashboardPage = lazy(pages.dashboard);
const ProductsPage = lazy(pages.products);
const ProductViewPage = lazy(pages.productView);
const ProductEditorPage = lazy(pages.productEditor);
const WarrantyPage = lazy(pages.warranty);
const PortfolioPage = lazy(pages.portfolio);
const PortfolioViewPage = lazy(pages.portfolioView);
const PortfolioEditorPage = lazy(pages.portfolioEditor);
const BlogPage = lazy(pages.blog);
const BlogViewPage = lazy(pages.blogView);
const BlogEditorPage = lazy(pages.blogEditor);
const TestimonialsPage = lazy(pages.testimonials);
const TestimonialViewPage = lazy(pages.testimonialView);
const TestimonialEditorPage = lazy(pages.testimonialEditor);
const InboxPage = lazy(pages.inbox);
const InboxRecordPage = lazy(pages.inboxRecord);
const CustomersPage = lazy(pages.customers);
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
/** Customer pages used to be under the Inbox. */
function OldCustomerLink() {
  const { id } = useParams();
  return <Navigate to={ROUTES.customer(id)} replace />;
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
              { path: 'products/blueaab/warranty', element: page(<WarrantyPage />, WarrantyPageSkeleton) },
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
              { path: 'testimonials', element: page(<TestimonialsPage />, ListPageSkeleton) },
              { path: 'testimonials/new', element: page(<TestimonialEditorPage key="new" />, EditorPageSkeleton) },
              { path: 'testimonials/:id', element: page(<ById page={TestimonialViewPage} />, ViewPageSkeleton) },
              { path: 'testimonials/:id/edit', element: page(<ById page={TestimonialEditorPage} />, EditorPageSkeleton) },
              { path: 'inbox', element: <Navigate to={ROUTES.inbox('registrations')} replace /> },
              { path: 'inbox/:type', element: page(<ById page={InboxPage} {...inbox} />, InboxPageSkeleton) },
              { path: 'inbox/customers/:id', element: <OldCustomerLink /> },
              { path: 'inbox/:type/:id', element: page(<ById page={InboxRecordPage} {...inbox} />, DetailPageSkeleton) },
              { path: 'customers', element: page(<CustomersPage />, ListPageSkeleton) },
              { path: 'customers/:id', element: page(<ById page={CustomerPage} />, CustomerPageSkeleton) },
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
