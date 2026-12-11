import { createContext, useContext } from 'react';
import type { useAuth } from '@/hooks/data/useAuth';

export const AuthContext = createContext<ReturnType<typeof useAuth> | null>(
  null,
);

export function useAuthContext() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuthContext precisa do AuthProvider');
  return auth;
}
