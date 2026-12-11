import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormPanel } from '@/components/shared/form/FormPanel';
import { Input } from '@/components/shared/form/Input';
import { useCategoryActions } from '@/hooks/data/useCategories';
import type { Category } from '@/interfaces/category';
import { getApiError } from '@/lib/errors/errorMessages';
import { showFormErrors } from '@/lib/errors/formErrors';
import { categorySchema, type CategoryValues } from '@/schemas/category';

interface CategoryPanelProps {
  category?: Category;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (category: Category) => void;
  onSaved?: (category: Category) => void;
}

export function CategoryPanel({
  category,
  open,
  onOpenChange,
  onDelete,
  onSaved,
}: CategoryPanelProps) {
  const { createCategory, isCreating, updateCategory, isUpdating } =
    useCategoryActions();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
    },
  });

  function handleError(error: Error) {
    if (getApiError(error)?.code === 'CONFLICT') {
      setError(
        'name',
        { message: 'Você já tem uma categoria com esse nome.' },
        { shouldFocus: true },
      );
      return;
    }

    showFormErrors(error, { getValues, setError });
  }

  const submit = handleSubmit((body) => {
    const options = {
      onSuccess: (saved: Category) => {
        onSaved?.(saved);
        onOpenChange(false);
      },
      onError: handleError,
    };

    if (category) updateCategory({ id: category.id, body }, options);
    else createCategory(body, options);
  });

  return (
    <FormPanel
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Categorias"
      title={category ? 'Editar categoria' : 'Nova categoria'}
      description="Categorias organizam suas transações e alimentam o top 3 do dashboard. Só você vê as suas."
      submitLabel={category ? 'Salvar alterações' : 'Salvar categoria'}
      isSaving={isCreating || isUpdating}
      error={errors.root?.message}
      onSubmit={submit}
      onDelete={category && onDelete && (() => onDelete(category))}
    >
      <Input
        label="Nome"
        placeholder="Alimentação"
        maxLength={80}
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="Descrição (opcional)"
        placeholder="Ex.: Mercado, refeições e almoços com clientes"
        maxLength={255}
        error={errors.description?.message}
        {...register('description')}
      />
    </FormPanel>
  );
}
