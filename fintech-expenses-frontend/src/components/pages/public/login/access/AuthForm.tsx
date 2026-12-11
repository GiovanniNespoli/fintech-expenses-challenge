import type { ComponentProps, ReactNode } from 'react';
import { FormAlert } from '@/components/pages/public/login/access/FormAlert';
import { Button } from '@/components/ui/button';

interface AuthFormProps {
  submitLabel: string;
  isPending: boolean;
  error?: string;
  onSubmit: ComponentProps<'form'>['onSubmit'];
  children: ReactNode;
}

export function AuthForm({
  submitLabel,
  isPending,
  error,
  onSubmit,
  children,
}: AuthFormProps) {
  return (
    <form
      noValidate
      aria-busy={isPending}
      onSubmit={onSubmit}
      className="flex w-full flex-col gap-4.5 md:gap-5"
    >
      {children}
      <FormAlert message={error} />
      <Button type="submit" isPending={isPending}>
        {submitLabel}
      </Button>
    </form>
  );
}
