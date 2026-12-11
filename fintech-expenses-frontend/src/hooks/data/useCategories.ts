import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import { useSubmit } from '@/hooks/data/useSubmit';
import type { ApiResponse, Paginated } from '@/interfaces/api';
import type { Category } from '@/interfaces/category';
import { axios } from '@/lib/api/axios';
import { queryKeys } from '@/lib/api/queryKeys';
import { getQueryState } from '@/lib/api/queryState';
import { getApiError } from '@/lib/errors/errorMessages';
import type { CategoryValues } from '@/schemas/category';

const OPTIONS_LIMIT = 100;

export function useCategories(limit: number) {
  const { search, page } = useDashboardFilters();
  const params = { page, limit, search: search || undefined };

  const query = useQuery({
    queryKey: queryKeys.categoryList(params),
    queryFn: async () => {
      const { data } = await axios.get<Paginated<Category>>('/categories', {
        params,
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });

  return { records: query.data, ...getQueryState(query) };
}

export function useCategoryOptions() {
  const query = useQuery({
    queryKey: queryKeys.categoryOptions,
    queryFn: async () => {
      const { data } = await axios.get<Paginated<Category>>('/categories', {
        params: { limit: OPTIONS_LIMIT },
      });
      return data;
    },
  });

  return {
    options: (query.data?.data ?? []).map(({ id, name }) => ({
      value: id,
      label: name,
    })),
    total: query.data?.meta.total,
  };
}

export function useCategoryActions() {
  const queryClient = useQueryClient();

  function refresh({ withTransactions }: { withTransactions: boolean }) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories });
    if (!withTransactions) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  }

  function refreshIfMissing(error: Error) {
    if (getApiError(error)?.code === 'NOT_FOUND') {
      refresh({ withTransactions: true });
    }
  }

  const create = useSubmit({
    key: 'category:create',
    mutationFn: async (body: CategoryValues) => {
      const { data } = await axios.post<ApiResponse<Category>>(
        '/categories',
        body,
      );
      return data.data;
    },
    onSuccess: (category) => {
      queryClient.setQueryData<Paginated<Category>>(
        queryKeys.categoryOptions,
        (current) =>
          current && {
            data: [...current.data, category].sort((a, b) =>
              a.name.localeCompare(b.name, 'pt-BR'),
            ),
            meta: { ...current.meta, total: current.meta.total + 1 },
          },
      );
      refresh({ withTransactions: false });
      toast.success('Categoria criada.');
    },
  });

  const update = useSubmit({
    key: 'category:update',
    mutationFn: async ({ id, body }: { id: string; body: CategoryValues }) => {
      const { data } = await axios.patch<ApiResponse<Category>>(
        `/categories/${id}`,
        body,
      );
      return data.data;
    },
    onSuccess: () => {
      refresh({ withTransactions: true });
      toast.success('Categoria atualizada.');
    },
    onError: refreshIfMissing,
  });

  const remove = useSubmit({
    key: 'category:delete',
    mutationFn: async (id: string) => {
      await axios.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      refresh({ withTransactions: true });
      toast.success('Categoria excluída.');
    },
    onError: refreshIfMissing,
    clientErrors: {
      NOT_FOUND: 'Esta categoria não existe mais.',
      CONFLICT:
        'Esta categoria tem transações. Mova ou exclua as transações antes.',
    },
  });

  return {
    createCategory: create.submit,
    isCreating: create.isPending,
    updateCategory: update.submit,
    isUpdating: update.isPending,
    deleteCategory: remove.submit,
    isDeleting: remove.isPending,
  };
}
