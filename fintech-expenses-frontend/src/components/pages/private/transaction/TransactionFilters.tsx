import { CreateButton } from '@/components/shared/CreateButton';
import { MultiSelect } from '@/components/shared/form/MultiSelect';
import { SearchInput } from '@/components/shared/form/SearchInput';
import { SegmentedControl } from '@/components/shared/form/SegmentedControl';
import { useCategoryOptions } from '@/hooks/data/useCategories';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import { TRANSACTION_LABEL } from '@/interfaces/transaction';

const TYPES = [
  { value: 'ALL', label: 'Todas' },
  { value: 'INCOME', label: TRANSACTION_LABEL.INCOME.plural },
  { value: 'EXPENSE', label: TRANSACTION_LABEL.EXPENSE.plural },
] as const;

export function TransactionFilters({ onCreate }: { onCreate: () => void }) {
  const { type, categoryIds, search, setType, setCategoryIds, setSearch } =
    useDashboardFilters();

  const { options } = useCategoryOptions();

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-3.5 md:gap-x-3">
      <SearchInput
        label="Buscar por descrição"
        placeholder="Buscar por descrição…"
        value={search}
        onChange={setSearch}
        className="flex-1 xl:max-w-80"
      />
      <CreateButton
        label="Nova transação"
        shortLabel="Nova"
        className="xl:order-last xl:ml-auto"
        onClick={onCreate}
      />
      <div aria-hidden className="-mt-3.5 w-full xl:hidden" />
      <SegmentedControl
        label="Tipo"
        hideLabel
        options={TYPES}
        value={type ?? 'ALL'}
        onChange={(value) => setType(value === 'ALL' ? undefined : value)}
        className="max-sm:w-full sm:*:*:flex-auto"
      />
      <MultiSelect
        label="Categorias"
        hideLabel
        placeholder="Todas as categorias"
        options={options}
        value={categoryIds}
        onChange={setCategoryIds}
        className="max-sm:w-full sm:flex-1 md:max-w-75"
      />
    </div>
  );
}
