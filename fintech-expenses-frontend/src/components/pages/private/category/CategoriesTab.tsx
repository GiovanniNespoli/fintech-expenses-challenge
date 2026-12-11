import { CategoryPanel } from '@/components/pages/private/category/CategoryPanel';
import { CreateButton } from '@/components/shared/CreateButton';
import type { DataListItem } from '@/components/shared/records/DataList';
import type { DataColumn } from '@/components/shared/records/DataTable';
import { RecordsView } from '@/components/shared/records/RecordsView';
import { SearchInput } from '@/components/shared/form/SearchInput';
import { useCategories, useCategoryActions } from '@/hooks/data/useCategories';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import { usePanel } from '@/hooks/ui/usePanel';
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
    cell: ({ transactionCount }) => transactionCount,
  },
];

const LIST_ITEM: DataListItem<Category> = {
  title: ({ name }) => <span className="font-medium">{name}</span>,
  subtitle: ({ description }) => description ?? 'Sem descrição',
  aside: ({ transactionCount }) => (
    <span className="text-xs whitespace-nowrap text-muted-foreground">
      {formatCount(transactionCount, 'transação', 'transações')}
    </span>
  ),
};

export function CategoriesTab() {
  const { search, setSearch, setPage, clear } = useDashboardFilters();
  const { records, isLoading, isError, isUpdating, retry } = useCategories(8);
  const { deleteCategory, isDeleting } = useCategoryActions();
  const form = usePanel<Category>();
  const removal = usePanel<Category>();

  return (
    <>
      <RecordsView
        records={records}
        isLoading={isLoading}
        isError={isError}
        isUpdating={isUpdating}
        onRetry={retry}
        columns={COLUMNS}
        listItem={LIST_ITEM}
        getLabel={({ name }) => name}
        rowClassName="*:py-2.25"
        hasFilters={search !== ''}
        emptyTitle="Nenhuma categoria encontrada"
        blankTitle="Nenhuma categoria ainda"
        blankDescription="Crie categorias para organizar suas transações."
        createLabel="Nova categoria"
        onCreate={() => form.show()}
        form={form}
        removal={removal}
        removalTitle="Excluir categoria?"
        removalWarning="deixa de aparecer nas suas categorias. Só é possível excluir categorias sem transações."
        isRemoving={isDeleting}
        onRemove={({ id }, options) => deleteCategory(id, options)}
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
        key={form.key}
        category={form.item}
        open={form.isOpen}
        onOpenChange={form.setOpen}
        onDelete={removal.show}
      />
    </>
  );
}
