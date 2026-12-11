import { cn } from 'cn';

export function TeckWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn('font-heading text-[26px] leading-[1.3] italic', className)}
    >
      Teck Finanças
    </span>
  );
}
