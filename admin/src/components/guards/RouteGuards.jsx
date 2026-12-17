import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { AppShellSkeleton, LoginSkeleton } from '../common/Skeletons';
import { ConnectionError } from '../common/ConnectionError';
import { ROUTES } from '../../config/constants';

export function ProtectedRoute() {
  const { status, user, restoreSession, sessionError, retrying } = useAuth();
  const location = useLocation();

  // On reload a signed-in tab renders at once from cache; a failed refresh then redirects to login.
  if (status === 'loading' && !user) return <AppShellSkeleton />;
  if (status === 'unreachable') return <ConnectionError error={sessionError} onRetry={restoreSession} retrying={retrying} />;
  if (status === 'guest') return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  return <Outlet />;
}

export function GuestRoute() {
  const { status, restoreSession, sessionError, retrying } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <LoginSkeleton />;
  // Signing in needs the same server, and a valid session may still exist.
  if (status === 'unreachable') return <ConnectionError error={sessionError} onRetry={restoreSession} retrying={retrying} />;
  if (status === 'authenticated') {
    const from = location.state?.from;
    const target = from && from.pathname !== ROUTES.HOME ? `${from.pathname}${from.search ?? ''}` : ROUTES.DASHBOARD;
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}

