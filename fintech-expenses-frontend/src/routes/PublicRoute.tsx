import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthContext } from '@/contexts/AuthContext';

export function PublicRoute() {
  const { isAuthenticated } = useAuthContext();
  const location = useLocation();

  if (!isAuthenticated) return <Outlet />;

  const state = location.state as { from?: string } | null;
  return <Navigate to={state?.from ?? '/dashboard'} replace />;
}
