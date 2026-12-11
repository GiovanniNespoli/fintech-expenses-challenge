import type { ReactNode, SubmitEvent } from 'react';
import { Loader2Icon } from 'lucide-react';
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

interface FormPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  isSaving?: boolean;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  /** Só na edição: mostra o botão Excluir. */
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
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Um painel aberto a partir de outro não pode enviar o formulário de trás.
    event.stopPropagation();
    onSubmit(event);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <SheetHeader>
            <p className="eyebrow flex h-7.5 items-center text-muted-foreground">
              {eyebrow}
            </p>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 py-6">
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
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </SheetClose>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2Icon className="animate-spin" />}
              {submitLabel}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
