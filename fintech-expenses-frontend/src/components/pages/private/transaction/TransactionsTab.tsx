import { TransactionAmount } from '@/components/pages/private/transaction/TransactionAmount';
import { TransactionBadge } from '@/components/pages/private/transaction/TransactionBadge';
import { TransactionFilters } from '@/components/pages/private/transaction/TransactionFilters';
import { TransactionPanel } from '@/components/pages/private/transaction/TransactionPanel';
import type { DataListItem } from '@/components/shared/records/DataList';
import type { DataColumn } from '@/components/shared/records/DataTable';
import { RecordsView } from '@/components/shared/records/RecordsView';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import { useMediaQuery } from '@/hooks/ui/useMediaQuery';
import { usePanel } from '@/hooks/ui/usePanel';
import {
  useTransactionActions,
  useTransactions,
} from '@/hooks/data/useTransactions';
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
  const { type, categoryIds, search, setPage, clear } = useDashboardFilters();
  const isTable = useMediaQuery('(min-width: 640px)');
  const { records, isLoading, isError, isUpdating, retry } = useTransactions(
    isTable ? 8 : 6,
  );
  const { deleteTransaction, isDeleting } = useTransactionActions();
  const form = usePanel<Transaction>();
  const removal = usePanel<Transaction>();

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
        getLabel={({ description }) => description}
        hasFilters={!!type || categoryIds.length > 0 || search !== ''}
        emptyTitle="Nenhuma transação encontrada"
        blankTitle="Nenhuma transação neste período"
        blankDescription="Registre uma entrada ou saída para ver os números aqui."
        createLabel="Nova transação"
        onCreate={() => form.show()}
        form={form}
        removal={removal}
        removalTitle="Excluir transação?"
        removalWarning="sai do saldo e dos totais. Essa ação não pode ser desfeita."
        isRemoving={isDeleting}
        onRemove={({ id }, options) => deleteTransaction(id, options)}
        onClear={clear}
        onPageChange={setPage}
      >
        <TransactionFilters onCreate={() => form.show()} />
      </RecordsView>
      <TransactionPanel
        key={form.key}
        transaction={form.item}
        open={form.isOpen}
        onOpenChange={form.setOpen}
        onDelete={removal.show}
      />
    </>
  );
}
