import type { AuthResponse } from '@/interfaces/auth';
import { queryClient } from '@/lib/api/queryClient';
import { queryKeys } from '@/lib/api/queryKeys';

const TOKEN_KEY = 'teck-financas:token';
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function startSession({ accessToken, user }: AuthResponse) {
  queryClient.clear();
  queryClient.setQueryData(queryKeys.me, user);
  localStorage.setItem(TOKEN_KEY, accessToken);
  notify();
}

export function endSession() {
  queryClient.clear();
  localStorage.removeItem(TOKEN_KEY);
  notify();
}

export function subscribeToSession(listener: () => void) {
  const handleStorage = ({ key }: StorageEvent) => {
    if (key !== TOKEN_KEY && key !== null) return;
    queryClient.clear();
    listener();
  };

  listeners.add(listener);
  window.addEventListener('storage', handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}
