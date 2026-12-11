import type { ReactNode } from 'react';
import { cn } from 'cn';
import { Skeleton } from '@/components/ui/skeleton';

const TONES = {
  balance: 'leading-13 italic',
  income: 'leading-11 text-income',
  expense: 'leading-11 text-expense',
} as const;

interface StatProps {
  tone: keyof typeof TONES;
  label: ReactNode;
  value?: string;
  isLoading?: boolean;
  caption: ReactNode;
  valueClassName?: string;
}

export function Stat({
  tone,
  label,
  value,
  isLoading = false,
  caption,
  valueClassName,
}: StatProps) {
  return (
    <div className="flex flex-col gap-2 pt-4 whitespace-nowrap">
      <div className="h-px bg-border-strong" />
      <p className="eyebrow leading-3.25">{label}</p>
      <div
        className={cn(
          'font-heading text-[40px] tracking-[-0.5px]',
          valueClassName,
          TONES[tone],
        )}
      >
        {isLoading ? <Skeleton className="h-[1em] w-40" /> : value}
      </div>
      <div className="text-[13px] leading-4 text-muted-foreground">
        {isLoading ? <Skeleton className="h-4 w-28" /> : caption}
      </div>
    </div>
  );
}
