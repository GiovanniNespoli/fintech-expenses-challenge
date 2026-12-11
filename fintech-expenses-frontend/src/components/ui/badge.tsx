import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import { Slot } from 'radix-ui';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center rounded-sm px-2 py-1 text-[11px] leading-[13px] font-medium tracking-[1.2px] whitespace-nowrap uppercase',
  {
    variants: {
      variant: {
        neutral: 'bg-muted text-muted-foreground',
        income: 'bg-income-subtle text-income',
        expense: 'bg-expense-subtle text-expense',
        brand: 'bg-secondary text-secondary-foreground',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

function Badge({
  className,
  variant = 'neutral',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
