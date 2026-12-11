import {
  type MutateOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  type ErrorMessages,
  getErrorMessage,
  isClientError,
} from '@/lib/errors/errorMessages';

interface SubmitOptions<TData, TVariables> {
  key: string;
  mutationFn: (variables: TVariables) => Promise<TData>;
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error) => void;
  clientErrors?: ErrorMessages;
}

export function useSubmit<TData, TVariables>({
  key,
  mutationFn,
  onSuccess,
  onError,
  clientErrors,
}: SubmitOptions<TData, TVariables>) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: [key],
    mutationFn,
    onSuccess,
    onError: (error) => {
      if (clientErrors || !isClientError(error)) {
        toast.error(getErrorMessage(error, clientErrors));
      }
      onError?.(error);
    },
  });

  const submit = (
    variables: TVariables,
    options?: MutateOptions<TData, Error, TVariables>,
  ) => {
    if (queryClient.isMutating({ mutationKey: [key] })) return;
    mutation.mutate(variables, options);
  };

  return { submit, isPending: mutation.isPending };
}
