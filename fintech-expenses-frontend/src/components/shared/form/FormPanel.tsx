import type { ReactNode, SubmitEvent } from 'react';
import { FormAlert } from '@/components/shared/form/FormAlert';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/ui/useMediaQuery';

interface FormPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  isSaving?: boolean;
  error?: string;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  onDelete?: () => void;
  children: ReactNode;
}

export function FormPanel({
  open,
  onOpenChange,
  eyebrow,
  title,
  description,
  submitLabel,
  isSaving = false,
  error,
  onSubmit,
  onDelete,
  children,
}: FormPanelProps) {
  const isWide = useMediaQuery('(min-width: 768px)');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.stopPropagation();
    onSubmit(event);
  }

  function handleOpenChange(next: boolean) {
    if (!isSaving) onOpenChange(next);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side={isWide ? 'right' : 'bottom'}>
        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isSaving}
          className="flex min-h-0 flex-1 flex-col"
        >
          <SheetHeader>
            <div
              aria-hidden
              className="mx-auto mb-1.5 h-1 w-10 rounded-sm bg-muted md:hidden"
            />
            <p className="eyebrow flex h-7.5 items-center">{eyebrow}</p>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-5 pb-6 md:px-8 md:py-6">
            <fieldset disabled={isSaving} className="contents">
              {children}
            </fieldset>
            <FormAlert message={error} />
          </div>
          <SheetFooter>
            {onDelete && (
              <Button
                type="button"
                variant="ghost"
                className="mr-auto -ml-4 text-destructive"
                disabled={isSaving}
                onClick={onDelete}
              >
                Excluir
              </Button>
            )}
            <SheetClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                className="max-md:flex-1"
              >
                Cancelar
              </Button>
            </SheetClose>
            <Button
              type="submit"
              className="max-md:flex-1"
              isPending={isSaving}
            >
              {submitLabel}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
