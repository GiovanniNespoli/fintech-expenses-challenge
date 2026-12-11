import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import { Stat } from '@/components/shared/Stat';
import { Button } from '@/components/ui/button';
import { useDashboardFilters } from '@/hooks/data/useDashboard';
import {
  TRANSACTION_LABEL,
  type TransactionType,
} from '@/interfaces/transaction';
import { formatCount, formatMonth, formatSignedCurrency } from '@/lib/format';

interface PeriodTotalCardProps {
  type: TransactionType;
  total?: string;
  count?: number;
  step: number;
}

export function PeriodTotalCard({
  type,
  total,
  count,
  step,
}: PeriodTotalCardProps) {
  const { month, showTransactionsOf } = useDashboardFilters();
  const label = TRANSACTION_LABEL[type].plural;

  function handleClick() {
    showTransactionsOf(type);
    document.getElementById('registros')?.scrollIntoView();
  }

  return (
    <DashboardCard step={step} className="justify-between gap-5">
      <Stat
        tone={type === 'INCOME' ? 'income' : 'expense'}
        label={
          <>
            {label}
            <span className="max-md:hidden"> no período</span>
          </>
        }
        isLoading={total === undefined || count === undefined}
        value={total && formatSignedCurrency(total, type)}
        valueClassName="text-2xl md:text-4xl"
        caption={
          <>
            {formatCount(count ?? 0, 'transação', 'transações')}
            <span className="max-md:hidden">
              {' '}
              em {formatMonth(month, 'name')}
            </span>
          </>
        }
      />
      <div className="border-t pt-3 text-[13px] leading-4 max-md:hidden">
        <Button
          variant="link"
          size="inline"
          className="group"
          onClick={handleClick}
        >
          {`Ver ${label.toLowerCase()} na tabela`}{' '}
          <span
            aria-hidden
            className="inline-block underline transition-transform duration-300 ease-smooth group-hover:motion-safe:translate-x-1"
          >
            →
          </span>
        </Button>
      </div>
    </DashboardCard>
  );
}
