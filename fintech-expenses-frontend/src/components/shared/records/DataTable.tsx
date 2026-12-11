import type { CSSProperties, ReactNode } from 'react';
import { cn } from 'cn';
import { RowActions } from '@/components/shared/records/RowActions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export interface DataColumn<T> {
  header: string;
  className?: string;
  cellClassName?: string;
  cell: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  items: T[];
  columns: readonly DataColumn<T>[];
  getLabel: (item: T) => string;
  rowClassName?: string;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
}

export function DataTable<T extends { id: string }>({
  items,
  columns,
  getLabel,
  rowClassName,
  onEdit,
  onDelete,
}: DataTableProps<T>) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          {columns.map(({ header, className }) => (
            <TableHead key={header} className={className}>
              {header}
            </TableHead>
          ))}
          <TableHead className="w-12">
            <span className="sr-only">Ações</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item, index) => (
          <TableRow
            key={item.id}
            onClick={() => onEdit(item)}
            className={cn('cursor-pointer rise-row', rowClassName)}
            style={{ '--step': index } as CSSProperties}
          >
            {columns.map(({ header, className, cellClassName, cell }) => (
              <TableCell key={header} className={cn(className, cellClassName)}>
                {cell(item)}
              </TableCell>
            ))}
            <TableCell
              className="cursor-default text-right"
              onClick={(event) => event.stopPropagation()}
            >
              <RowActions
                label={getLabel(item)}
                onEdit={() => onEdit(item)}
                onDelete={() => onDelete(item)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
