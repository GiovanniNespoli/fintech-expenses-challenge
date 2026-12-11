import Axios, { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { endSession, getToken } from '@/lib/api/session';

export const axios = Axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  paramsSerializer: { indexes: null },
});

axios.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axios.interceptors.response.use(undefined, (error: unknown) => {
  const token = getToken();

  if (
    token &&
    isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers.Authorization === `Bearer ${token}`
  ) {
    endSession();
    toast('Sua sessão expirou', {
      description: 'Entre de novo para continuar.',
    });
  }

  return Promise.reject(error);
});
