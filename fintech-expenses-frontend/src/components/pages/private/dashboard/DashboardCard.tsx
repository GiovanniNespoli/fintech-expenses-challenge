import type { CSSProperties, ReactNode } from 'react';
import { cn } from 'cn';

interface DashboardCardProps {
  step: number;
  className?: string;
  children: ReactNode;
}

export function DashboardCard({
  step,
  className,
  children,
}: DashboardCardProps) {
  return (
    <section
      className={cn(
        'flex min-w-0 rise flex-col gap-4 bg-card p-4 md:gap-5 md:p-6',
        className,
      )}
      style={{ '--step': step } as CSSProperties}
    >
      {children}
    </section>
  );
}
