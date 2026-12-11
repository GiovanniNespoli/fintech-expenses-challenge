import type { CSSProperties } from 'react';
import type { ExpenseCategory } from '@/interfaces/dashboard';
import { formatCurrency } from '@/lib/format';

export function CategoryBars({
  categories,
}: {
  categories: ExpenseCategory[];
}) {
  const highest = Math.max(1, ...categories.map(({ total }) => Number(total)));

  return (
    <ul className="flex min-h-[inherit] flex-col justify-around gap-3">
      {categories.map(({ categoryId, name, total }, index) => (
        <li
          key={categoryId}
          className="grid rise-row grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 text-sm md:grid-cols-[8rem_1fr_6rem]"
          style={{ '--step': index } as CSSProperties}
        >
          <span className="truncate">{name}</span>
          <div className="h-2.5 bg-muted max-md:order-last max-md:col-span-2 md:h-7">
            <div
              className="h-full grow-x rounded-r-[3px] bg-expense md:rounded-r-[4px]"
              style={{ width: `${(Number(total) / highest) * 100}%` }}
            />
          </div>
          <span className="text-right font-medium">
            {formatCurrency(total)}
          </span>
        </li>
      ))}
    </ul>
  );
}
