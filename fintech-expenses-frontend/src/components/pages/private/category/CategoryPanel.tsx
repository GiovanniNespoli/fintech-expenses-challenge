import type { SubmitEvent } from 'react';
import { FormPanel } from '@/components/shared/FormPanel';
import { Input } from '@/components/shared/Input';
import type { Category } from '@/interfaces/category';

interface CategoryPanelProps {
  category?: Category;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (category: Category) => void;
}

export function CategoryPanel({
  category,
  open,
  onOpenChange,
  onDelete,
}: CategoryPanelProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onOpenChange(false);
  }

  return (
    <FormPanel
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Categorias"
      title={category ? 'Editar categoria' : 'Nova categoria'}
      description="Categorias organizam suas transações e alimentam o top 3 do dashboard. Só você vê as suas."
      submitLabel={category ? 'Salvar alterações' : 'Salvar categoria'}
      onSubmit={handleSubmit}
      onDelete={category && onDelete && (() => onDelete(category))}
    >
      <Input
        label="Nome"
        name="name"
        placeholder="Alimentação"
        defaultValue={category?.name}
      />
      <Input
        label="Descrição (opcional)"
        name="description"
        placeholder="Ex.: Mercado, refeições e almoços com clientes"
        defaultValue={category?.description ?? ''}
      />
    </FormPanel>
  );
}
