import { UserMenu } from '@/components/pages/private/dashboard/header/UserMenu';
import { PeriodSelect } from '@/components/pages/private/dashboard/PeriodSelect';
import { TeckWordmark } from '@/components/shared/TeckWordmark';

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-strong bg-card">
      <div className="mx-auto flex h-14 max-w-360 items-center justify-between px-4 md:h-18 md:px-8 lg:px-12">
        <TeckWordmark className="max-md:text-[22px]" />
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5 max-md:hidden">
            <span aria-hidden className="eyebrow">
              Período
            </span>
            <PeriodSelect hideLabel className="w-50" />
          </div>
          <div className="h-7 w-px bg-border max-md:hidden" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
