import { useEffect } from 'react';
import type { PaginationMeta } from '@/interfaces/api';

export function usePageClamp(
  meta: PaginationMeta | undefined,
  onPageChange: (page: number) => void,
) {
  const lastPage = meta?.totalPages ?? 0;
  const isBeyondLastPage = !!meta && lastPage > 0 && meta.page > lastPage;

  useEffect(() => {
    if (isBeyondLastPage) onPageChange(lastPage);
  }, [isBeyondLastPage, lastPage, onPageChange]);

  return isBeyondLastPage;
}
