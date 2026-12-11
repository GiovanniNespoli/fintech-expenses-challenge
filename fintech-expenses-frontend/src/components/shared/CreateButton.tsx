import { cn } from 'cn';
import { Button } from '@/components/ui/button';

interface CreateButtonProps {
  label: string;
  shortLabel?: string;
  className?: string;
  onClick: () => void;
}

export function CreateButton({
  label,
  shortLabel,
  className,
  onClick,
}: CreateButtonProps) {
  return (
    <Button
      onClick={onClick}
      aria-label={label}
      className={cn(shortLabel && 'max-md:gap-1', className)}
    >
      <span aria-hidden>+</span>
      {shortLabel && <span className="md:hidden">{shortLabel}</span>}
      <span className={cn(shortLabel && 'max-md:hidden')}>{label}</span>
    </Button>
  );
}
