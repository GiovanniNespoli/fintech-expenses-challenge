import { cn } from 'cn';
import teckLogo from '@/assets/teck-logo.svg';

export function TeckWordmark({ className }: { className?: string }) {
  return (
    <img
      src={teckLogo}
      alt="Teck Soluções"
      width={477}
      height={134}
      className={cn('h-9 w-auto shrink-0', className)}
    />
  );
}
