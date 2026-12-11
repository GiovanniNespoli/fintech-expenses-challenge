import { useState } from 'react';
import { useLocation } from 'react-router';

export type AuthStage = 'invite' | 'auth';
export type AuthMode = 'login' | 'register';
export type AuthChange = 'none' | 'stage' | 'mode';

export function useAuthStage() {
  const { pathname } = useLocation();
  const stage: AuthStage = pathname === '/' ? 'invite' : 'auth';
  const mode: AuthMode = pathname === '/cadastro' ? 'register' : 'login';

  const [last, setLast] = useState<{
    stage: AuthStage;
    mode: AuthMode;
    change: AuthChange;
  }>({ stage, mode, change: 'none' });

  if (last.stage !== stage || last.mode !== mode) {
    setLast({
      stage,
      mode,
      change: last.stage !== stage ? 'stage' : 'mode',
    });
  }

  return last;
}
