import { useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ApiResponse } from '@/interfaces/api';
import type { AuthResponse, User } from '@/interfaces/auth';
import { axios } from '@/lib/api/axios';
import { getErrorMessage, isClientError } from '@/lib/errors/errorMessages';
import { queryKeys } from '@/lib/api/queryKeys';
import {
  endSession,
  getToken,
  startSession,
  subscribeToSession,
} from '@/lib/api/session';
import type { LoginValues, RegisterValues } from '@/schemas/auth';

function showConnectionError(error: Error) {
  if (!isClientError(error)) toast.error(getErrorMessage(error));
}

export function useAuth() {
  const queryClient = useQueryClient();
  const token = useSyncExternalStore(subscribeToSession, getToken);

  const me = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const { data } = await axios.get<ApiResponse<User>>('/users/me');
      return data.data;
    },
    enabled: token !== null,
    staleTime: Infinity,
  });

  const login = useMutation({
    mutationKey: ['login'],
    mutationFn: async (values: LoginValues) => {
      const { data } = await axios.post<ApiResponse<AuthResponse>>(
        '/auth/login',
        values,
      );
      return data.data;
    },
    onSuccess: startSession,
    onError: showConnectionError,
  });

  const register = useMutation({
    mutationKey: ['register'],
    mutationFn: async (values: RegisterValues) => {
      const { data } = await axios.post<ApiResponse<AuthResponse>>(
        '/auth/register',
        values,
      );
      return data.data;
    },
    onSuccess: (auth) => {
      startSession(auth);
      toast.success('Conta criada.');
    },
    onError: showConnectionError,
  });

  const loginOnce: typeof login.mutate = (values, options) => {
    if (queryClient.isMutating({ mutationKey: ['login'] })) return;
    login.mutate(values, options);
  };

  const registerOnce: typeof register.mutate = (values, options) => {
    if (queryClient.isMutating({ mutationKey: ['register'] })) return;
    register.mutate(values, options);
  };

  return {
    user: me.data,
    isAuthenticated: token !== null,
    isLoadingUser: me.isFetching,
    reloadUser: me.refetch,
    login: loginOnce,
    isLoggingIn: login.isPending,
    register: registerOnce,
    isRegistering: register.isPending,
    logout: endSession,
  };
}
