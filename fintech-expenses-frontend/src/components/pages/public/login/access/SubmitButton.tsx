import { Loader2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  label: string;
  isPending: boolean;
}

export function SubmitButton({ label, isPending }: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={isPending}>
      {isPending && <Loader2Icon aria-hidden className="animate-spin" />}
      {label}
    </Button>
  );
}
