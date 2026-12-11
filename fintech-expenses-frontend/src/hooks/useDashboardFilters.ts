import { useSearchParams } from 'react-router';
import {
  TRANSACTION_TYPE,
  type TransactionType,
} from '@/interfaces/transaction';
import { getCurrentMonth } from '@/lib/date';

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

export function useDashboardFilters() {
  const [params, setParams] = useSearchParams();

  const month = params.get('periodo') ?? '';
  const page = Number(params.get('pagina'));
  const tab: RecordsTab =
    params.get('aba') === 'categorias' ? 'categorias' : 'transacoes';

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
    month: MONTH_PATTERN.test(month) ? month : getCurrentMonth(),
    tab,
    type: Object.values(TRANSACTION_TYPE).find(
      (type) => type === params.get('tipo'),
    ),
    categoryIds: params.getAll('categorias'),
    search: params.get('busca') ?? '',
    page: Number.isInteger(page) && page > 0 ? page : 1,
    setMonth: (periodo: string) => update({ periodo }),
    setTab: (aba: RecordsTab) => update({ aba, busca: '' }),
    setType: (tipo?: TransactionType) => update({ tipo }),
    setCategoryIds: (categorias: string[]) => update({ categorias }),
    setSearch: (busca: string) => update({ busca }),
    setPage: (pagina: number) => update({ pagina }),
    clear: () => update({ tipo: undefined, categorias: [], busca: '' }),
    showTransactionsOf: (tipo: TransactionType) =>
      update({ aba: 'transacoes', tipo, categorias: [], busca: '' }),
  };
}
