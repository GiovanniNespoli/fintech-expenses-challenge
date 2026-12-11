import type { CSSProperties, ReactNode } from 'react';
import { RowActions } from '@/components/shared/records/RowActions';

export interface DataListItem<T> {
  title: (item: T) => ReactNode;
  subtitle: (item: T) => ReactNode;
  aside: (item: T) => ReactNode;
}

interface DataListProps<T> extends DataListItem<T> {
  items: T[];
  getLabel: (item: T) => string;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
}

export function DataList<T extends { id: string }>({
  items,
  title,
  subtitle,
  aside,
  getLabel,
  onEdit,
  onDelete,
}: DataListProps<T>) {
  return (
    <ul>
      {items.map((item, index) => (
        <li
          key={item.id}
          className="flex h-15 rise-row items-center gap-1.5 border-b"
          style={{ '--step': index } as CSSProperties}
        >
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="flex h-full min-w-0 flex-1 items-center gap-3 text-left focus-ring"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-[15px] leading-4.5">
                {title(item)}
              </span>
              <span className="truncate text-xs leading-3.75 text-muted-foreground">
                {subtitle(item)}
              </span>
            </span>
            {aside(item)}
          </button>
          <RowActions
            label={getLabel(item)}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item)}
          />
        </li>
      ))}
    </ul>
  );
}
