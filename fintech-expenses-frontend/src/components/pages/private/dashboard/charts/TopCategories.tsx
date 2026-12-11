import { cn } from 'cn';
import { ChartHeading } from '@/components/pages/private/dashboard/charts/ChartHeading';
import { Donut } from '@/components/pages/private/dashboard/charts/Donut';
import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import { QueryError } from '@/components/shared/feedback/QueryError';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboard, useDashboardFilters } from '@/hooks/data/useDashboard';
import { formatCurrency, formatMonth } from '@/lib/format';

const COLORS = [
  { stroke: 'stroke-chart-1', fill: 'bg-chart-1' },
  { stroke: 'stroke-chart-2', fill: 'bg-chart-2' },
  { stroke: 'stroke-chart-3', fill: 'bg-chart-3' },
] as const;

export function TopCategories() {
  const { month } = useDashboardFilters();
  const { summary, isLoading, isUpdating, retry } = useDashboard();

  function renderBody() {
    if (isLoading) return <Skeleton aria-busy className="h-72" />;
    if (!summary) return <QueryError onRetry={retry} />;

    const { topExpenseCategories: categories, topExpenseShare } = summary;
    if (categories.length === 0) {
      return (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Sem saídas em {formatMonth(month, 'name')}.
        </p>
      );
    }

    return (
      <>
        <Donut
          slices={categories.map(({ categoryId, total }, index) => ({
            id: categoryId,
            value: Number(total),
            className: COLORS[index].stroke,
          }))}
          value={`${topExpenseShare}%`}
          caption="das saídas"
        />
        <ol className="flex flex-col divide-y text-sm">
          {categories.map(({ categoryId, name, total, share }, index) => (
            <li
              key={categoryId}
              className="flex items-center gap-2 py-2 md:gap-2.5 md:py-2.25"
            >
              <span
                className={cn(
                  'size-2.5 shrink-0 rounded-sm',
                  COLORS[index].fill,
                )}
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
                {share}%
              </span>
            </li>
          ))}
        </ol>
      </>
    );
  }

  return (
    <DashboardCard
      step={5}
      className={cn(
        'transition-opacity duration-300 ease-smooth',
        isUpdating && 'opacity-60',
      )}
    >
      <ChartHeading
        title="Top 3 categorias de saída"
        caption={`${formatMonth(month, 'full')} · % do total de saídas`}
      />
      {renderBody()}
    </DashboardCard>
  );
}
