import type { ReactNode } from 'react';
import { cn } from 'cn';
import { Label } from '@/components/ui/label';

export interface FieldProps {
  label: string;
  hideLabel?: boolean;
  error?: string;
  className?: string;
}

interface FieldWrapperProps extends FieldProps {
  id: string;
  children: ReactNode;
}

export function Field({
  id,
  label,
  hideLabel = false,
  error,
  className,
  children,
}: FieldWrapperProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Label htmlFor={id} className={cn(hideLabel && 'sr-only')}>
        {label}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
