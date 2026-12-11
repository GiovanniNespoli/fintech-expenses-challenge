import { cn } from 'cn';
import type { MonthlySummary } from '@/interfaces/dashboard';
import { formatCurrency, formatMonth } from '@/lib/format';

interface ChartTooltipProps {
  month: MonthlySummary;
  isVisible: boolean;
  center: number;
  max: number;
}

export function ChartTooltip({
  month: { month, income, expense },
  isVisible,
  center,
  max,
}: ChartTooltipProps) {
  const height = (Math.max(Number(income), Number(expense)) / max) * 100;

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute z-10 flex w-43 -translate-x-1/2 flex-col gap-1.5 rounded-lg border bg-popover px-3 py-2.5 text-xs shadow-popover transition-[left,bottom,opacity] duration-400 ease-smooth motion-reduce:transition-none',
        !isVisible && 'opacity-0',
      )}
      style={{
        left: `clamp(5.375rem, ${center}%, calc(100% - 5.375rem))`,
        bottom: `min(calc(${height}% + 10px), calc(100% - 2rem))`,
      }}
    >
      <p className="font-medium">{formatMonth(month, 'full')}</p>
      <TooltipRow className="bg-income" label="Entradas" value={income} />
      <TooltipRow className="bg-expense" label="Saídas" value={expense} />
    </div>
  );
}

interface TooltipRowProps {
  className: string;
  label: string;
  value: string;
}

function TooltipRow({ className, label, value }: TooltipRowProps) {
  return (
    <p className="flex items-center gap-2 whitespace-nowrap">
      <span className={cn('size-2 rounded-sm', className)} />
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{formatCurrency(value)}</span>
    </p>
  );
}
