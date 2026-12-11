import type { ReactNode } from 'react';
import { cn } from 'cn';
import { ConfirmDialog } from '@/components/shared/feedback/ConfirmDialog';
import {
  DataList,
  type DataListItem,
} from '@/components/shared/records/DataList';
import {
  type DataColumn,
  DataTable,
} from '@/components/shared/records/DataTable';
import { EmptyRecords } from '@/components/shared/records/EmptyRecords';
import { Pagination } from '@/components/shared/records/Pagination';
import { QueryError } from '@/components/shared/feedback/QueryError';
import { RecordsSkeleton } from '@/components/shared/records/RecordsSkeleton';
import { useMediaQuery } from '@/hooks/ui/useMediaQuery';
import type { Panel } from '@/hooks/ui/usePanel';
import { usePageClamp } from '@/hooks/ui/usePageClamp';
import type { Paginated } from '@/interfaces/api';

interface RemoveOptions {
  onSuccess: () => void;
  onSettled: () => void;
}

interface RecordsViewProps<T> {
  records?: Paginated<T>;
  isLoading: boolean;
  isError: boolean;
  isUpdating: boolean;
  onRetry: () => void;
  columns: readonly DataColumn<T>[];
  listItem: DataListItem<T>;
  getLabel: (item: T) => string;
  rowClassName?: string;
  hasFilters: boolean;
  emptyTitle: string;
  blankTitle: string;
  blankDescription: string;
  createLabel: string;
  onCreate: () => void;
  form: Panel<T>;
  removal: Panel<T>;
  removalTitle: string;
  removalWarning: string;
  isRemoving: boolean;
  onRemove: (item: T, options: RemoveOptions) => void;
  onClear: () => void;
  onPageChange: (page: number) => void;
  children: ReactNode;
}

export function RecordsView<T extends { id: string }>({
  records,
  isLoading,
  isError,
  isUpdating,
  onRetry,
  columns,
  listItem,
  getLabel,
  rowClassName,
  hasFilters,
  emptyTitle,
  blankTitle,
  blankDescription,
  createLabel,
  onCreate,
  form,
  removal,
  removalTitle,
  removalWarning,
  isRemoving,
  onRemove,
  onClear,
  onPageChange,
  children,
}: RecordsViewProps<T>) {
  const isTable = useMediaQuery('(min-width: 640px)');
  const isBeyondLastPage = usePageClamp(records?.meta, onPageChange);

  function renderRecords() {
    if (isLoading) {
      return <RecordsSkeleton />;
    }
    if (!records) return <QueryError onRetry={onRetry} />;
    if (records.data.length === 0) {
      return hasFilters ? (
        <EmptyRecords
          title={emptyTitle}
          description="Tente outro termo ou limpe os filtros."
          actionLabel="Limpar filtros"
          onAction={onClear}
        />
      ) : (
        <EmptyRecords
          title={blankTitle}
          description={blankDescription}
          actionLabel={createLabel}
          onAction={onCreate}
        />
      );
    }

    const shared = {
      items: records.data,
      getLabel,
      onEdit: form.show,
      onDelete: removal.show,
    };
    return isTable ? (
      <DataTable {...shared} columns={columns} rowClassName={rowClassName} />
    ) : (
      <DataList {...shared} {...listItem} />
    );
  }

  function handleConfirm() {
    if (!removal.item) return;
    onRemove(removal.item, {
      onSuccess: () => form.setOpen(false),
      onSettled: () => removal.setOpen(false),
    });
  }

  return (
    <div className="flex flex-col gap-3.5 md:gap-5">
      {children}
      <div
        className={cn(
          'transition-opacity duration-300 ease-smooth',
          isUpdating && 'opacity-60',
        )}
      >
        {isError && !records ? (
          <QueryError onRetry={onRetry} />
        ) : (
          renderRecords()
        )}
      </div>
      {records && !isBeyondLastPage && (
        <Pagination meta={records.meta} onPageChange={onPageChange} />
      )}
      <ConfirmDialog
        open={removal.isOpen}
        onOpenChange={removal.setOpen}
        title={removalTitle}
        description={`“${removal.item ? getLabel(removal.item) : ''}” ${removalWarning}`}
        confirmLabel="Excluir"
        isPending={isRemoving}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
