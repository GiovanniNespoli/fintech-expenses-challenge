import { cn } from 'cn';
import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import { PeriodTotalCard } from '@/components/pages/private/dashboard/summary/PeriodTotalCard';
import { TransactionPanel } from '@/components/pages/private/transaction/TransactionPanel';
import { CreateButton } from '@/components/shared/CreateButton';
import { QueryError } from '@/components/shared/feedback/QueryError';
import { Stat } from '@/components/shared/Stat';
import { useDashboard } from '@/hooks/data/useDashboard';
import { usePanel } from '@/hooks/ui/usePanel';
import { formatCurrency } from '@/lib/format';

export function SummaryCards() {
  const panel = usePanel();
  const { summary, isLoading, isError, isUpdating, retry } = useDashboard();

  if (isError && !summary) {
    return (
      <DashboardCard step={1}>
        <QueryError onRetry={retry} />
      </DashboardCard>
    );
  }

  return (
    <section
      aria-label="Resumo do período"
      aria-busy={isLoading || isUpdating}
      className={cn(
        'grid grid-cols-2 gap-x-3 gap-y-4 transition-opacity duration-300 ease-smooth md:gap-6 lg:grid-cols-3',
        isUpdating && 'opacity-60',
      )}
    >
      <DashboardCard step={1} className="col-span-2 lg:col-span-1">
        <Stat
          tone="balance"
          label="Saldo atual"
          isLoading={isLoading}
          value={summary && formatCurrency(summary.balance)}
          valueClassName="md:text-[48px]"
          caption="Acumulado de todas as transações"
        />
        <CreateButton label="Nova transação" onClick={() => panel.show()} />
      </DashboardCard>
      <PeriodTotalCard
        type="INCOME"
        total={summary?.income}
        count={summary?.incomeCount}
        step={2}
      />
      <PeriodTotalCard
        type="EXPENSE"
        total={summary?.expense}
        count={summary?.expenseCount}
        step={3}
      />
      <TransactionPanel
        key={panel.key}
        open={panel.isOpen}
        onOpenChange={panel.setOpen}
      />
    </section>
  );
}
