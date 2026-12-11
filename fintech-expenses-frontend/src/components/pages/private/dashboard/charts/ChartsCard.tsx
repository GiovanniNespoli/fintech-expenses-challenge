import { useState } from 'react';
import { CategoryBars } from '@/components/pages/private/dashboard/charts/CategoryBars';
import { ChartHeading } from '@/components/pages/private/dashboard/charts/ChartHeading';
import { MonthlyBars } from '@/components/pages/private/dashboard/charts/MonthlyBars';
import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import {
  EXPENSES_BY_CATEGORY,
  MONTHLY,
} from '@/components/pages/private/dashboard/mock';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';
import { formatMonth } from '@/lib/format';

const VIEWS = [
  { value: 'monthly', label: 'Entradas × saídas' },
  { value: 'category', label: 'Por categoria' },
] as const;

type View = (typeof VIEWS)[number]['value'];

export function ChartsCard() {
  const [view, setView] = useState<View>('monthly');
  const { month } = useDashboardFilters();
  const current = MONTHLY.find(({ isCurrent }) => isCurrent);

  const heading =
    view === 'monthly'
      ? {
          title: 'Entradas e saídas',
          caption: `Últimos ${MONTHLY.length} meses${
            current
              ? ` · ${formatMonth(current.month, 'name')} em destaque`
              : ''
          }`,
        }
      : {
          title: 'Saídas por categoria',
          caption: `${formatMonth(month, 'full')} · da maior para a menor`,
        };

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
      <div className="min-h-60 md:min-h-78">
        {view === 'monthly' ? (
          <MonthlyBars months={MONTHLY} />
        ) : (
          <CategoryBars categories={EXPENSES_BY_CATEGORY} />
        )}
      </div>
    </DashboardCard>
  );
}
