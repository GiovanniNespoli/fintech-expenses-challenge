import { CategoryPanel } from '@/components/pages/private/category/CategoryPanel';
import {
  listCategories,
  MISSING_IN_API,
} from '@/components/pages/private/dashboard/mock';
import { CreateButton } from '@/components/shared/CreateButton';
import type { DataListItem } from '@/components/shared/DataList';
import type { DataColumn } from '@/components/shared/DataTable';
import { RecordsView } from '@/components/shared/RecordsView';
import { SearchInput } from '@/components/shared/SearchInput';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';
import { usePanel } from '@/hooks/usePanel';
import type { Category } from '@/interfaces/category';
import { formatCount } from '@/lib/format';

const COLUMNS: DataColumn<Category>[] = [
  {
    header: 'Nome',
    className: 'w-42 lg:w-59',
    cellClassName: 'truncate font-medium',
    cell: ({ name }) => name,
  },
  {
    header: 'Descrição',
    className: 'pl-0',
    cellClassName: 'truncate text-muted-foreground',
    cell: ({ description }) => description ?? '—',
  },
  {
    header: 'Transações',
    className: 'w-32 text-right',
    cell: ({ id }) => MISSING_IN_API.categoryTransactionCount[id],
  },
];

const LIST_ITEM: DataListItem<Category> = {
  title: ({ name }) => <span className="font-medium">{name}</span>,
  subtitle: ({ description }) => description ?? 'Sem descrição',
  aside: ({ id }) => (
    <span className="text-xs whitespace-nowrap text-muted-foreground">
      {formatCount(
        MISSING_IN_API.categoryTransactionCount[id],
        'transação',
        'transações',
      )}
    </span>
  ),
};

export function CategoriesTab() {
  const { search, page, setSearch, setPage, clear } = useDashboardFilters();
  const form = usePanel<Category>();
  const removal = usePanel<Category>();

  return (
    <>
      <RecordsView
        records={listCategories({ search, page, limit: 8 })}
        columns={COLUMNS}
        listItem={LIST_ITEM}
        getLabel={({ name }) => name}
        rowClassName="*:py-2.25"
        emptyTitle="Nenhuma categoria encontrada"
        form={form}
        removal={removal}
        removalTitle="Excluir categoria?"
        removalWarning="deixa de aparecer nas suas categorias. Só é possível excluir categorias sem transações."
        onClear={clear}
        onPageChange={setPage}
      >
        <div className="flex items-center justify-between gap-2 md:gap-3">
          <SearchInput
            label="Buscar por nome"
            placeholder="Buscar por nome…"
            value={search}
            onChange={setSearch}
            className="flex-1 md:max-w-80"
          />
          <CreateButton
            label="Nova categoria"
            shortLabel="Nova"
            onClick={() => form.show()}
          />
        </div>
      </RecordsView>
      <CategoryPanel
        category={form.item}
        open={form.isOpen}
        onOpenChange={form.setOpen}
        onDelete={removal.show}
      />
    </>
  );
}
