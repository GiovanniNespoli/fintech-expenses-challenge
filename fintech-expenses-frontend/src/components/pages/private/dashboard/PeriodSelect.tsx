import { Select } from '@/components/shared/form/Select';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import { getRecentMonths } from '@/lib/date';
import { formatMonth } from '@/lib/format';

const MONTHS_SHOWN = 6;

interface PeriodSelectProps {
  hideLabel?: boolean;
  className?: string;
}

export function PeriodSelect({ hideLabel, className }: PeriodSelectProps) {
  const { month, setMonth } = useDashboardFilters();
  const recent = getRecentMonths(MONTHS_SHOWN);
  const months = recent.includes(month) ? recent : [...recent, month];

  return (
    <Select
      label="Período"
      hideLabel={hideLabel}
      className={className}
      options={months.map((value) => ({
        value,
        label: formatMonth(value, 'full'),
      }))}
      value={month}
      onChange={setMonth}
    />
  );
}
