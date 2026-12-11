import { useState } from 'react';
import { CategoryPanel } from '@/components/pages/private/category/CategoryPanel';
import { CATEGORIES } from '@/components/pages/private/dashboard/mock';
import { DatePicker } from '@/components/shared/DatePicker';
import { Input } from '@/components/shared/Input';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { Select } from '@/components/shared/Select';
import { Button } from '@/components/ui/button';
import { usePanel } from '@/hooks/usePanel';
import {
  type Transaction,
  TRANSACTION_LABEL,
  type TransactionType,
} from '@/interfaces/transaction';
import { getToday } from '@/lib/date';

const TYPES = [
  { value: 'INCOME', label: TRANSACTION_LABEL.INCOME.singular },
  { value: 'EXPENSE', label: TRANSACTION_LABEL.EXPENSE.singular },
] as const;

export function TransactionFields({
  transaction,
}: {
  transaction?: Transaction;
}) {
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? 'EXPENSE',
  );
  const [date, setDate] = useState(transaction?.date ?? getToday());
  const [categoryId, setCategoryId] = useState(transaction?.category.id ?? '');
  const category = usePanel();

  return (
    <>
      <SegmentedControl
        label="Tipo"
        options={TYPES}
        value={type}
        onChange={setType}
      />
      <Input
        label="Descrição"
        name="description"
        placeholder="Ex.: Mercado Pão de Açúcar"
        defaultValue={transaction?.description}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Valor (R$)"
          name="amount"
          inputMode="decimal"
          placeholder="0,00"
          defaultValue={transaction?.amount.replace('.', ',')}
        />
        <DatePicker label="Data" name="date" value={date} onChange={setDate} />
      </div>
      <Select
        label="Categoria"
        name="categoryId"
        options={CATEGORIES.map(({ id, name }) => ({ value: id, label: name }))}
        value={categoryId}
        onChange={setCategoryId}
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
      <CategoryPanel open={category.isOpen} onOpenChange={category.setOpen} />
    </>
  );
}
