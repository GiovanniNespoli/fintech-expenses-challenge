import { useState } from 'react';
import { cn } from 'cn';
import { CategoryBars } from '@/components/pages/private/dashboard/charts/CategoryBars';
import { ChartHeading } from '@/components/pages/private/dashboard/charts/ChartHeading';
import { MonthlyBars } from '@/components/pages/private/dashboard/charts/MonthlyBars';
import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import { QueryError } from '@/components/shared/feedback/QueryError';
import { SegmentedControl } from '@/components/shared/form/SegmentedControl';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useDashboardFilters,
  useExpensesByCategory,
  useMonthly,
} from '@/hooks/data/useDashboard';
import { formatMonth } from '@/lib/format';

const VIEWS = [
  { value: 'monthly', label: 'Entradas × saídas' },
  { value: 'category', label: 'Por categoria' },
] as const;

type View = (typeof VIEWS)[number]['value'];

export function ChartsCard() {
  const [view, setView] = useState<View>('monthly');
  const { month } = useDashboardFilters();
  const monthly = useMonthly();
  const byCategory = useExpensesByCategory(view === 'category');
  const current = monthly.months?.find(({ isCurrent }) => isCurrent);

  const heading =
    view === 'monthly'
      ? {
          title: 'Entradas e saídas',
          caption: `Últimos ${monthly.months?.length ?? 6} meses${
            current
              ? ` · ${formatMonth(current.month, 'name')} em destaque`
              : ''
          }`,
        }
      : {
          title: 'Saídas por categoria',
          caption: `${formatMonth(month, 'full')} · da maior para a menor`,
        };

  function renderChart() {
    if (view === 'monthly') {
      if (monthly.isLoading) return <ChartSkeleton />;
      if (!monthly.months) return <QueryError onRetry={monthly.retry} />;
      return <MonthlyBars months={monthly.months} />;
    }

    if (byCategory.isLoading) return <ChartSkeleton />;
    if (!byCategory.categories) {
      return <QueryError onRetry={byCategory.retry} />;
    }
    if (byCategory.categories.length === 0) {
      return (
        <p className="py-16 text-center text-sm text-muted-foreground">
          Sem saídas em {formatMonth(month, 'name')}.
        </p>
      );
    }
    return <CategoryBars categories={byCategory.categories} />;
  }

  return (
    <DashboardCard step={4}>
      <ChartHeading {...heading}>
        <SegmentedControl
          label="Visão do gráfico"
          hideLabel
          options={VIEWS}
          value={view}
          onChange={setView}
          className="shrink-0 md:*:*:flex-auto"
        />
      </ChartHeading>
      <div
        className={cn(
          'min-h-60 transition-opacity duration-300 ease-smooth md:min-h-78',
          view === 'category' && byCategory.isUpdating && 'opacity-60',
        )}
      >
        {renderChart()}
      </div>
    </DashboardCard>
  );
}

function ChartSkeleton() {
  return <Skeleton aria-busy className="h-60 md:h-78" />;
}
