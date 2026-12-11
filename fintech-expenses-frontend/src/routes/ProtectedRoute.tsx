import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { SessionStatus } from '@/components/shared/feedback/SessionStatus';
import { useAuthContext } from '@/contexts/AuthContext';
import { useDashboardReady } from '@/hooks/ui/useDashboardReady';

export function ProtectedRoute() {
  const { isAuthenticated, user, isLoadingUser } = useAuthContext();
  const { isReady } = useDashboardReady();
  const { pathname, search } = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  }

  if (!user && !isLoadingUser) return <SessionStatus />;

  return (
    <>
      <LoadingScreen isLoading={!isReady} />
      {isReady && <Outlet />}
    </>
  );
}
