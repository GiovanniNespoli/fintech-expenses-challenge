import type { ReactNode } from 'react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataList, type DataListItem } from '@/components/shared/DataList';
import { type DataColumn, DataTable } from '@/components/shared/DataTable';
import { EmptyRecords } from '@/components/shared/EmptyRecords';
import { Pagination } from '@/components/shared/Pagination';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Panel } from '@/hooks/usePanel';
import type { Paginated } from '@/interfaces/api';

interface RecordsViewProps<T> {
  records: Paginated<T>;
  columns: readonly DataColumn<T>[];
  listItem: DataListItem<T>;
  getLabel: (item: T) => string;
  rowClassName?: string;
  emptyTitle: string;
  form: Panel<T>;
  removal: Panel<T>;
  removalTitle: string;
  removalWarning: string;
  onClear: () => void;
  onPageChange: (page: number) => void;
  children: ReactNode;
}

export function RecordsView<T extends { id: string }>({
  records: { data, meta },
  columns,
  listItem,
  getLabel,
  rowClassName,
  emptyTitle,
  form,
  removal,
  removalTitle,
  removalWarning,
  onClear,
  onPageChange,
  children,
}: RecordsViewProps<T>) {
  const isTable = useMediaQuery('(min-width: 640px)');
  const shared = {
    items: data,
    getLabel,
    onEdit: form.show,
    onDelete: removal.show,
  };

  function renderRecords() {
    if (data.length === 0) {
      return <EmptyRecords title={emptyTitle} onClear={onClear} />;
    }

    return isTable ? (
      <DataTable {...shared} columns={columns} rowClassName={rowClassName} />
    ) : (
      <DataList {...shared} {...listItem} />
    );
  }

  function handleDelete() {
    removal.setOpen(false);
    form.setOpen(false);
  }

  return (
    <div className="flex flex-col gap-3.5 md:gap-5">
      {children}
      {renderRecords()}
      <Pagination meta={meta} onPageChange={onPageChange} />
      <ConfirmDialog
        open={removal.isOpen}
        onOpenChange={removal.setOpen}
        title={removalTitle}
        description={`“${removal.item ? getLabel(removal.item) : ''}” ${removalWarning}`}
        confirmLabel="Excluir"
        onConfirm={handleDelete}
      />
    </div>
  );
}
