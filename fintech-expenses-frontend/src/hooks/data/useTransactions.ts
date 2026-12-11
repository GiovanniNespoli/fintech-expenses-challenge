import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import { useSubmit } from '@/hooks/data/useSubmit';
import type { ApiResponse, Paginated } from '@/interfaces/api';
import type { Transaction } from '@/interfaces/transaction';
import { axios } from '@/lib/api/axios';
import { queryKeys } from '@/lib/api/queryKeys';
import { getQueryState } from '@/lib/api/queryState';
import { getApiError } from '@/lib/errors/errorMessages';
import type { TransactionBody } from '@/schemas/transaction';

export function useTransactions(limit: number) {
  const { type, categoryIds, search, page, period } = useDashboardFilters();
  const params = {
    page,
    limit,
    type,
    categoryIds: categoryIds.length > 0 ? categoryIds : undefined,
    search: search || undefined,
    ...period,
  };

  const query = useQuery({
    queryKey: queryKeys.transactionList(params),
    queryFn: async () => {
      const { data } = await axios.get<Paginated<Transaction>>(
        '/transactions',
        { params },
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });

  return { records: query.data, ...getQueryState(query) };
}

export function useTransactionActions() {
  const queryClient = useQueryClient();

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories });
  }

  function refreshIfMissing(error: Error) {
    if (getApiError(error)?.code === 'NOT_FOUND') refresh();
  }

  const create = useSubmit({
    key: 'transaction:create',
    mutationFn: async (body: TransactionBody) => {
      const { data } = await axios.post<ApiResponse<Transaction>>(
        '/transactions',
        body,
      );
      return data.data;
    },
    onSuccess: () => {
      refresh();
      toast.success('Transação criada.');
    },
    onError: refreshIfMissing,
  });

  const update = useSubmit({
    key: 'transaction:update',
    mutationFn: async ({ id, body }: { id: string; body: TransactionBody }) => {
      const { data } = await axios.patch<ApiResponse<Transaction>>(
        `/transactions/${id}`,
        body,
      );
      return data.data;
    },
    onSuccess: () => {
      refresh();
      toast.success('Transação atualizada.');
    },
    onError: refreshIfMissing,
  });

  const remove = useSubmit({
    key: 'transaction:delete',
    mutationFn: async (id: string) => {
      await axios.delete(`/transactions/${id}`);
    },
    onSuccess: () => {
      refresh();
      toast.success('Transação excluída.');
    },
    onError: refreshIfMissing,
    clientErrors: { NOT_FOUND: 'Esta transação não existe mais.' },
  });

  return {
    createTransaction: create.submit,
    isCreating: create.isPending,
    updateTransaction: update.submit,
    isUpdating: update.isPending,
    deleteTransaction: remove.submit,
    isDeleting: remove.isPending,
  };
}
