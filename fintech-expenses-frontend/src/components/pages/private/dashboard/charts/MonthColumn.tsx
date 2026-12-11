import type { CSSProperties } from 'react';
import { cn } from 'cn';
import type { MonthlySummary } from '@/interfaces/dashboard';
import { formatCompact, formatCurrency, formatMonth } from '@/lib/format';

interface MonthColumnProps {
  month: MonthlySummary;
  max: number;
  style: CSSProperties;
  onActivate: () => void;
}

export function MonthColumn({
  month: { month, income, expense, isCurrent },
  max,
  style,
  onActivate,
}: MonthColumnProps) {
  const shortIncome = formatCompact(Number(income));
  const shortExpense = formatCompact(Number(expense));

  return (
    <button
      type="button"
      aria-label={`${formatMonth(month, 'full')}: entradas ${formatCurrency(income)}, saídas ${formatCurrency(expense)}`}
      onPointerEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
      style={style}
      className="group relative flex h-full flex-1 items-end justify-center gap-0.5 rounded-sm text-[11px] focus-ring"
    >
      <span
        className={cn(
          'absolute inset-x-0.5 -top-5.5 bottom-0 bg-muted transition-opacity duration-300 ease-smooth md:inset-x-1 md:-top-4',
          !isCurrent && 'opacity-0 group-hover:opacity-60',
        )}
      />
      {isCurrent && (
        <span className="absolute -top-5 right-0.5 rise text-[10px] font-medium whitespace-nowrap md:hidden">
          {shortIncome.split(/\s/)[0]} / {shortExpense}
        </span>
      )}
      <Bar
        height={(Number(income) / max) * 100}
        label={isCurrent ? shortIncome : undefined}
        labelClassName="-translate-x-[calc(50%+4px)]"
        className={isCurrent ? 'bg-income' : 'bg-income-soft'}
      />
      <Bar
        height={(Number(expense) / max) * 100}
        label={isCurrent ? shortExpense : undefined}
        labelClassName="-translate-x-[calc(50%-4px)]"
        className={isCurrent ? 'bg-expense' : 'bg-expense-soft'}
      />
      <span
        className={cn(
          'absolute top-full left-1/2 mt-2 -translate-x-1/2 md:mt-2.5 md:text-xs',
          isCurrent ? 'font-medium' : 'text-muted-foreground',
        )}
      >
        {formatMonth(month, 'short')}
      </span>
    </button>
  );
}

interface BarProps {
  height: number;
  label?: string;
  labelClassName: string;
  className: string;
}

function Bar({ height, label, labelClassName, className }: BarProps) {
  return (
    <span className="relative w-3.5 md:w-7" style={{ height: `${height}%` }}>
      {label && (
        <span
          className={cn(
            'absolute bottom-full left-1/2 mb-1 rise font-medium whitespace-nowrap max-md:hidden',
            labelClassName,
          )}
        >
          {label}
        </span>
      )}
      <span
        className={cn(
          'block size-full grow-y rounded-t-[3px] md:rounded-t-[4px]',
          className,
        )}
      />
    </span>
  );
}
