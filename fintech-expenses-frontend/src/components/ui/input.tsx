import * as React from 'react';
import { cn } from 'cn';

/** Visual comum a Input, Select e DatePicker. */
const controlClassName =
  'h-8.75 w-full min-w-0 rounded-sm border border-input bg-card px-3 py-2 text-base text-foreground transition-colors focus-ring placeholder:text-muted-foreground focus-visible:border-foreground disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 aria-invalid:border-destructive md:text-sm';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(controlClassName, className)}
      {...props}
    />
  );
}

export { Input, controlClassName };
