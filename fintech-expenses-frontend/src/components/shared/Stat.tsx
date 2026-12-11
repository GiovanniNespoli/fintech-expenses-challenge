import type { ReactNode } from 'react';
import { cn } from 'cn';

const TONES = {
  balance: 'leading-13 italic',
  income: 'leading-11 text-income',
  expense: 'leading-11 text-expense',
} as const;

interface StatProps {
  tone: keyof typeof TONES;
  label: ReactNode;
  value: string;
  caption: ReactNode;
  valueClassName?: string;
}

export function Stat({
  tone,
  label,
  value,
  caption,
  valueClassName,
}: StatProps) {
  return (
    <div className="flex flex-col gap-2 pt-4 whitespace-nowrap">
      <div className="h-px bg-border-strong" />
      <p className="eyebrow leading-3.25 text-muted-foreground">{label}</p>
      <p
        className={cn(
          'font-heading text-[40px] tracking-[-0.5px]',
          valueClassName,
          TONES[tone],
        )}
      >
        {value}
      </p>
      <p className="text-[13px] leading-4 text-muted-foreground">{caption}</p>
    </div>
  );
}
