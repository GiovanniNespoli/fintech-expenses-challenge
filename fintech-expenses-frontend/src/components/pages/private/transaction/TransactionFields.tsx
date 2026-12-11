import { Controller, type UseFormReturn } from 'react-hook-form';
import { CategoryPanel } from '@/components/pages/private/category/CategoryPanel';
import { DatePicker } from '@/components/shared/form/DatePicker';
import { Input } from '@/components/shared/form/Input';
import { SegmentedControl } from '@/components/shared/form/SegmentedControl';
import { Select } from '@/components/shared/form/Select';
import { Button } from '@/components/ui/button';
import { useCategoryOptions } from '@/hooks/data/useCategories';
import { usePanel } from '@/hooks/ui/usePanel';
import { type Transaction, TRANSACTION_LABEL } from '@/interfaces/transaction';
import { maskAmount } from '@/lib/format';
import type {
  TransactionBody,
  TransactionFormValues,
} from '@/schemas/transaction';

const TYPES = [
  { value: 'INCOME', label: TRANSACTION_LABEL.INCOME.singular },
  { value: 'EXPENSE', label: TRANSACTION_LABEL.EXPENSE.singular },
] as const;

interface TransactionFieldsProps {
  form: UseFormReturn<TransactionFormValues, unknown, TransactionBody>;
  messages: Partial<Record<keyof TransactionFormValues, string>>;
  transaction?: Transaction;
}

export function TransactionFields({
  form: { register, control, setValue },
  messages,
  transaction,
}: TransactionFieldsProps) {
  const { options } = useCategoryOptions();
  const category = usePanel();
  const current = transaction?.category;
  const categoryOptions =
    current && !options.some(({ value }) => value === current.id)
      ? [...options, { value: current.id, label: current.name }]
      : options;

  return (
    <>
      <Controller
        name="type"
        control={control}
        render={({ field }) => (
          <SegmentedControl
            label="Tipo"
            options={TYPES}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Input
        label="Descrição"
        placeholder="Ex.: Mercado Pão de Açúcar"
        maxLength={255}
        error={messages.description}
        {...register('description')}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Valor (R$)"
          inputMode="numeric"
          placeholder="0,00"
          mask={maskAmount}
          error={messages.amount}
          {...register('amount')}
        />
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <DatePicker label="Data" error={messages.date} {...field} />
          )}
        />
      </div>
      <Controller
        name="categoryId"
        control={control}
        render={({ field }) => (
          <Select
            label="Categoria"
            options={categoryOptions}
            error={messages.categoryId}
            {...field}
          />
        )}
      />
      <p className="flex gap-1.5 text-[13px] text-muted-foreground">
        Não achou a categoria?
        <Button
          type="button"
          variant="link"
          size="inline"
          onClick={() => category.show()}
        >
          Criar nova
        </Button>
      </p>
      <CategoryPanel
        key={category.key}
        open={category.isOpen}
        onOpenChange={category.setOpen}
        onSaved={({ id }) =>
          setValue('categoryId', id, { shouldValidate: true })
        }
      />
    </>
  );
}
