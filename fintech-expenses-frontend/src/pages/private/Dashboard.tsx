import { UserMenu } from '@/components/pages/private/dashboard/UserMenu';
import { TeckWordmark } from '@/components/shared/TeckWordmark';

export function Dashboard() {
  return (
    <>
      <header className="flex items-center justify-between gap-4 border-b border-border-strong px-5 py-3 md:px-8">
        <TeckWordmark />
        <UserMenu />
      </header>
      <main className="px-5 py-8 md:px-8">
        <h1 className="text-2xl">Dashboard</h1>
      </main>
    </>
  );
}
