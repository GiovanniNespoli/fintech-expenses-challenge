import type { ReactNode } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { useAuth } from '@/hooks/data/useAuth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();

  return <AuthContext value={auth}>{children}</AuthContext>;
}
