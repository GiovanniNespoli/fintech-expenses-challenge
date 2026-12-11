import type { ReactNode, SubmitEvent } from 'react';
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
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface FormPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  isSaving?: boolean;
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
  onSubmit,
  onDelete,
  children,
}: FormPanelProps) {
  const isWide = useMediaQuery('(min-width: 768px)');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.stopPropagation();
    onSubmit(event);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isWide ? 'right' : 'bottom'}>
        <form
          noValidate
          onSubmit={handleSubmit}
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
            {children}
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
              <Button type="button" variant="outline" className="max-md:flex-1">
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
