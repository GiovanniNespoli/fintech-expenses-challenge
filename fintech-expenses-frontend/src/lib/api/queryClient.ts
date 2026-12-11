import { QueryClient } from '@tanstack/react-query';
import { isClientError } from '@/lib/errors/errorMessages';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
    },
  },
});
