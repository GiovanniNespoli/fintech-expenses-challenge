import type { UseQueryResult } from '@tanstack/react-query';

export function getQueryState({
  isPending,
  isError,
  isPlaceholderData,
  refetch,
}: Pick<
  UseQueryResult,
  'isPending' | 'isError' | 'isPlaceholderData' | 'refetch'
>) {
  return {
    isLoading: isPending,
    isError,
    isUpdating: isPlaceholderData,
    retry: () => void refetch(),
  };
}
