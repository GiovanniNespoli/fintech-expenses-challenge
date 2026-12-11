import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import type { ApiResponse } from '@/interfaces/api';
import type {
  DashboardSummary,
  ExpensesByCategory,
  MonthlySummary,
} from '@/interfaces/dashboard';
import {
  TRANSACTION_TYPE,
  type TransactionType,
} from '@/interfaces/transaction';
import { axios } from '@/lib/api/axios';
import { queryKeys } from '@/lib/api/queryKeys';
import { getQueryState } from '@/lib/api/queryState';
import { getCurrentMonth, getMonthPeriod } from '@/lib/date';

export type RecordsTab = 'transacoes' | 'categorias';

type FilterChanges = Partial<{
  periodo: string;
  aba: RecordsTab;
  tipo: TransactionType;
  categorias: string[];
  busca: string;
  pagina: number;
}>;

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_SEARCH = 100;
const MAX_CATEGORIES = 50;
const MAX_PAGE = 100000;

export function useDashboardFilters() {
  const [params, setParams] = useSearchParams();

  const month = params.get('periodo') ?? '';
  const page = Number(params.get('pagina'));
  const search = (params.get('busca') ?? '').trim().slice(0, MAX_SEARCH);
  const tab: RecordsTab =
    params.get('aba') === 'categorias' ? 'categorias' : 'transacoes';
  const validMonth = MONTH_PATTERN.test(month) ? month : getCurrentMonth();

  function update(changes: FilterChanges) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('pagina');

        for (const [key, value] of Object.entries(changes)) {
          next.delete(key);
          for (const item of [value ?? []].flat()) {
            if (item !== '') next.append(key, String(item));
          }
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return {
    month: validMonth,
    period: getMonthPeriod(validMonth),
    tab,
    type: Object.values(TRANSACTION_TYPE).find(
      (type) => type === params.get('tipo'),
    ),
    categoryIds: params
      .getAll('categorias')
      .filter((id) => UUID_PATTERN.test(id))
      .slice(0, MAX_CATEGORIES),
    search,
    page: Number.isInteger(page) && page > 0 ? Math.min(page, MAX_PAGE) : 1,
    setMonth: (periodo: string) => update({ periodo }),
    setTab: (aba: RecordsTab) => update({ aba, busca: '' }),
    setType: (tipo?: TransactionType) => update({ tipo }),
    setCategoryIds: (categorias: string[]) => update({ categorias }),
    setSearch: (busca: string) => update({ busca: busca.trim() }),
    setPage: (pagina: number) => update({ pagina }),
    clear: () => update({ tipo: undefined, categorias: [], busca: '' }),
    showTransactionsOf: (tipo: TransactionType) =>
      update({ aba: 'transacoes', tipo, categorias: [], busca: '' }),
  };
}

export function useDashboard() {
  const { period } = useDashboardFilters();

  const query = useQuery({
    queryKey: queryKeys.summary(period),
    queryFn: async () => {
      const { data } = await axios.get<ApiResponse<DashboardSummary>>(
        '/dashboard',
        { params: period },
      );
      return data.data;
    },
    placeholderData: keepPreviousData,
  });

  return { summary: query.data, ...getQueryState(query) };
}

export function useMonthly(months = 6) {
  const query = useQuery({
    queryKey: [...queryKeys.monthly, months],
    queryFn: async () => {
      const { data } = await axios.get<ApiResponse<MonthlySummary[]>>(
        '/dashboard/monthly',
        { params: { months } },
      );
      return data.data;
    },
  });

  return { months: query.data, ...getQueryState(query) };
}

export function useExpensesByCategory(enabled: boolean) {
  const { period } = useDashboardFilters();

  const query = useQuery({
    queryKey: queryKeys.expensesByCategory(period),
    queryFn: async () => {
      const { data } = await axios.get<ApiResponse<ExpensesByCategory>>(
        '/dashboard/expenses-by-category',
        { params: period },
      );
      return data.data;
    },
    enabled,
    placeholderData: keepPreviousData,
  });

  return { categories: query.data?.categories, ...getQueryState(query) };
}
