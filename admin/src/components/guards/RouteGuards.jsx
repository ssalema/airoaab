import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { AppShellSkeleton, LoginSkeleton } from '../common/Skeletons';
import { ConnectionError } from '../common/ConnectionError';
import { ROUTES } from '../../config/constants';

export function ProtectedRoute() {
  const { status, user, restoreSession, sessionError, retrying } = useAuth();
  const location = useLocation();

  // After a reload, a known user sees the page while the session is checked.
  if (status === 'loading' && !user) return <AppShellSkeleton />;
  if (status === 'unreachable') return <ConnectionError error={sessionError} onRetry={restoreSession} retrying={retrying} />;
  if (status === 'guest') return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  return <Outlet />;
}

export function GuestRoute() {
  const { status, restoreSession, sessionError, retrying } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <LoginSkeleton />;
  // The session may still be valid, so do not send the user to login.
  if (status === 'unreachable') return <ConnectionError error={sessionError} onRetry={restoreSession} retrying={retrying} />;
  if (status === 'authenticated') {
    const from = location.state?.from;
    const target = from && from.pathname !== ROUTES.HOME ? `${from.pathname}${from.search ?? ''}` : ROUTES.DASHBOARD;
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}

