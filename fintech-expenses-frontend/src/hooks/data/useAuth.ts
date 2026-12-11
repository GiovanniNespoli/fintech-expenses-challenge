import { useSyncExternalStore } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ApiResponse } from '@/interfaces/api';
import type { AuthResponse, User } from '@/interfaces/auth';
import { axios } from '@/lib/api/axios';
import { queryKeys } from '@/lib/api/queryKeys';
import {
  endSession,
  getToken,
  startSession,
  subscribeToSession,
} from '@/lib/api/session';
import { useSubmit } from '@/hooks/data/useSubmit';
import type { LoginValues, RegisterValues } from '@/schemas/auth';
import type { ProfileValues } from '@/schemas/profile';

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

  const login = useSubmit({
    key: 'login',
    mutationFn: async (values: LoginValues) => {
      const { data } = await axios.post<ApiResponse<AuthResponse>>(
        '/auth/login',
        values,
      );
      return data.data;
    },
    onSuccess: startSession,
  });

  const register = useSubmit({
    key: 'register',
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
  });

  const profile = useSubmit({
    key: 'profile',
    mutationFn: async (values: ProfileValues) => {
      const { data } = await axios.patch<ApiResponse<User>>(
        '/users/me',
        values,
      );
      return data.data;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      toast.success('Perfil atualizado.');
    },
  });

  return {
    user: me.data,
    isAuthenticated: token !== null,
    isLoadingUser: me.isFetching,
    reloadUser: me.refetch,
    login: login.submit,
    isLoggingIn: login.isPending,
    register: register.submit,
    isRegistering: register.isPending,
    updateProfile: profile.submit,
    isUpdatingProfile: profile.isPending,
    logout: endSession,
  };
}
