import { Navigate, Outlet, useLocation } from 'react-router';
import { SessionStatus } from '@/components/shared/feedback/SessionStatus';
import { useAuthContext } from '@/contexts/AuthContext';

export function ProtectedRoute() {
  const { isAuthenticated, user } = useAuthContext();
  const { pathname, search } = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  }

  return user ? <Outlet /> : <SessionStatus />;
}
