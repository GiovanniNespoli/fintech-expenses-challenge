import { listTransactions } from '@/components/pages/private/dashboard/mock';
import { TransactionAmount } from '@/components/pages/private/transaction/TransactionAmount';
import { TransactionBadge } from '@/components/pages/private/transaction/TransactionBadge';
import { TransactionFilters } from '@/components/pages/private/transaction/TransactionFilters';
import { TransactionPanel } from '@/components/pages/private/transaction/TransactionPanel';
import type { DataListItem } from '@/components/shared/DataList';
import type { DataColumn } from '@/components/shared/DataTable';
import { RecordsView } from '@/components/shared/RecordsView';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePanel } from '@/hooks/usePanel';
import type { Transaction } from '@/interfaces/transaction';
import { formatDay } from '@/lib/format';

const COLUMNS: DataColumn<Transaction>[] = [
  {
    header: 'Data',
    className: 'w-18 lg:w-26',
    cellClassName: 'text-muted-foreground',
    cell: ({ date }) => formatDay(date),
  },
  {
    header: 'Descrição',
    className: 'pl-0',
    cellClassName: 'truncate',
    cell: ({ description }) => description,
  },
  {
    header: 'Categoria',
    className: 'w-39',
    cellClassName: 'truncate text-muted-foreground',
    cell: ({ category }) => category.name,
  },
  {
    header: 'Tipo',
    className: 'w-26.5 max-md:hidden',
    cell: ({ type }) => <TransactionBadge type={type} />,
  },
  {
    header: 'Valor',
    className: 'w-34 text-right',
    cell: (transaction) => <TransactionAmount transaction={transaction} />,
  },
];

const LIST_ITEM: DataListItem<Transaction> = {
  title: ({ description }) => description,
  subtitle: ({ date, category }) => `${formatDay(date)} · ${category.name}`,
  aside: (transaction) => (
    <span className="flex flex-col items-end gap-1">
      <TransactionAmount
        transaction={transaction}
        className="text-[15px] leading-4.5"
      />
      <TransactionBadge type={transaction.type} />
    </span>
  ),
};

export function TransactionsTab() {
  const { type, categoryIds, search, page, setPage, clear } =
    useDashboardFilters();
  const isTable = useMediaQuery('(min-width: 640px)');
  const form = usePanel<Transaction>();
  const removal = usePanel<Transaction>();

  return (
    <>
      <RecordsView
        records={listTransactions({
          type,
          categoryIds,
          search,
          page,
          limit: isTable ? 8 : 6,
        })}
        columns={COLUMNS}
        listItem={LIST_ITEM}
        getLabel={({ description }) => description}
        emptyTitle="Nenhuma transação encontrada"
        form={form}
        removal={removal}
        removalTitle="Excluir transação?"
        removalWarning="sai do saldo e dos totais. Essa ação não pode ser desfeita."
        onClear={clear}
        onPageChange={setPage}
      >
        <TransactionFilters onCreate={() => form.show()} />
      </RecordsView>
      <TransactionPanel
        transaction={form.item}
        open={form.isOpen}
        onOpenChange={form.setOpen}
        onDelete={removal.show}
      />
    </>
  );
}
