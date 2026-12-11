import { useEffect, useState } from 'react';
import { TECK_LAP_SECONDS } from '@/components/shared/teckLogo';
import { useAuthContext } from '@/contexts/AuthContext';

const LAP_MS = TECK_LAP_SECONDS * 1000;

export function useDashboardReady() {
  const { user } = useAuthContext();
  const [hasLapPassed, setHasLapPassed] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setHasLapPassed(true), LAP_MS);
    return () => clearTimeout(timeout);
  }, []);

  return { isReady: user !== undefined && hasLapPassed };
}
