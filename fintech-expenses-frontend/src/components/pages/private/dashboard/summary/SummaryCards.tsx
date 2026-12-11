import { DashboardCard } from '@/components/pages/private/dashboard/DashboardCard';
import {
  MISSING_IN_API,
  SUMMARY,
} from '@/components/pages/private/dashboard/mock';
import { PeriodTotalCard } from '@/components/pages/private/dashboard/summary/PeriodTotalCard';
import { TransactionPanel } from '@/components/pages/private/transaction/TransactionPanel';
import { CreateButton } from '@/components/shared/CreateButton';
import { Stat } from '@/components/shared/Stat';
import { usePanel } from '@/hooks/usePanel';
import { formatCurrency } from '@/lib/format';

export function SummaryCards() {
  const panel = usePanel();

  return (
    <section
      aria-label="Resumo do período"
      className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-6 lg:grid-cols-3"
    >
      <DashboardCard step={1} className="col-span-2 lg:col-span-1">
        <Stat
          tone="balance"
          label="Saldo atual"
          value={formatCurrency(SUMMARY.balance)}
          valueClassName="md:text-[48px]"
          caption="Acumulado de todas as transações"
        />
        <CreateButton label="Nova transação" onClick={() => panel.show()} />
      </DashboardCard>
      <PeriodTotalCard
        type="INCOME"
        total={SUMMARY.income}
        count={MISSING_IN_API.transactionCount.INCOME}
        step={2}
      />
      <PeriodTotalCard
        type="EXPENSE"
        total={SUMMARY.expense}
        count={MISSING_IN_API.transactionCount.EXPENSE}
        step={3}
      />
      <TransactionPanel open={panel.isOpen} onOpenChange={panel.setOpen} />
    </section>
  );
}
