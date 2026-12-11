import { cn } from 'cn';
import { ChartHeading } from '@/components/pages/private/dashboard/charts/ChartHeading';
import { Donut } from '@/components/pages/private/dashboard/charts/Donut';
import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import {
  MISSING_IN_API,
  SUMMARY,
} from '@/components/pages/private/dashboard/mock';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';
import { formatCurrency, formatMonth } from '@/lib/format';

const COLORS = [
  { stroke: 'stroke-chart-1', fill: 'bg-chart-1' },
  { stroke: 'stroke-chart-2', fill: 'bg-chart-2' },
  { stroke: 'stroke-chart-3', fill: 'bg-chart-3' },
] as const;

export function TopCategories() {
  const { month } = useDashboardFilters();
  const categories = SUMMARY.topExpenseCategories;

  return (
    <DashboardCard step={5}>
      <ChartHeading
        title="Top 3 categorias de saída"
        caption={`${formatMonth(month, 'full')} · % do total de saídas`}
      />
      <Donut
        slices={categories.map(({ categoryId, total }, index) => ({
          id: categoryId,
          value: Number(total),
          className: COLORS[index].stroke,
        }))}
        value={`${MISSING_IN_API.topShareTotal}%`}
        caption="das saídas"
      />
      <ol className="flex flex-col divide-y text-sm">
        {categories.map(({ categoryId, name, total }, index) => (
          <li
            key={categoryId}
            className="flex items-center gap-2 py-2 md:gap-2.5 md:py-2.25"
          >
            <span
              className={cn('size-2.5 shrink-0 rounded-sm', COLORS[index].fill)}
            />
            <span
              aria-hidden
              className="font-heading text-lg leading-5.75 text-muted-foreground italic max-md:hidden lg:max-xl:hidden"
            >
              0{index + 1}
            </span>
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="font-medium">{formatCurrency(total)}</span>
            <span className="w-8 text-right text-xs text-muted-foreground md:w-9 md:text-[13px]">
              {MISSING_IN_API.topShares[categoryId]}%
            </span>
          </li>
        ))}
      </ol>
    </DashboardCard>
  );
}
