import { ChartsCard } from '@/components/pages/private/dashboard/charts/ChartsCard';
import { TopCategories } from '@/components/pages/private/dashboard/charts/TopCategories';
import { Greeting } from '@/components/pages/private/dashboard/Greeting';
import { DashboardHeader } from '@/components/pages/private/dashboard/header/DashboardHeader';
import { RecordsCard } from '@/components/pages/private/dashboard/records/RecordsCard';
import { SummaryCards } from '@/components/pages/private/dashboard/summary/SummaryCards';

export function DashboardView() {
  return (
    <div className="min-h-dvh">
      <DashboardHeader />
      <main className="mx-auto flex max-w-360 flex-col gap-4 px-4 pt-5 pb-8 md:gap-6 md:px-8 md:pt-8 md:pb-12 lg:px-12">
        <Greeting />
        <SummaryCards />
        <div className="grid gap-4 md:gap-6 lg:grid-cols-[2fr_1fr]">
          <ChartsCard />
          <TopCategories />
        </div>
        <RecordsCard />
      </main>
    </div>
  );
}
