import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { TransactionFields } from '@/components/pages/private/transaction/TransactionFields';
import { FormPanel } from '@/components/shared/form/FormPanel';
import { useTransactionActions } from '@/hooks/data/useTransactions';
import type { Transaction } from '@/interfaces/transaction';
import { getToday } from '@/lib/date';
import { maskAmount } from '@/lib/format';
import { showFormErrors } from '@/lib/errors/formErrors';
import {
  type TransactionBody,
  type TransactionFormValues,
  transactionSchema,
} from '@/schemas/transaction';

interface TransactionPanelProps {
  transaction?: Transaction;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (transaction: Transaction) => void;
}

export function TransactionPanel({
  transaction,
  open,
  onOpenChange,
  onDelete,
}: TransactionPanelProps) {
  const { createTransaction, isCreating, updateTransaction, isUpdating } =
    useTransactionActions();
  const form = useForm<TransactionFormValues, unknown, TransactionBody>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.type ?? 'EXPENSE',
      description: transaction?.description ?? '',
      amount: maskAmount(transaction?.amount ?? ''),
      date: transaction?.date ?? getToday(),
      categoryId: transaction?.category.id ?? '',
    },
  });

  const { errors } = form.formState;

  function handleError(error: Error) {
    showFormErrors(error, form);
  }

  const submit = form.handleSubmit((body) => {
    const options = {
      onSuccess: () => onOpenChange(false),
      onError: handleError,
    };

    if (transaction) updateTransaction({ id: transaction.id, body }, options);
    else createTransaction(body, options);
  });

  return (
    <FormPanel
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Transações"
      title={transaction ? 'Editar transação' : 'Nova transação'}
      description={
        transaction
          ? 'Ajuste os dados da transação. O saldo e os totais do período acompanham a mudança.'
          : 'Registre uma entrada ou saída. Ela entra no saldo e nos totais do período na hora.'
      }
      submitLabel={transaction ? 'Salvar alterações' : 'Salvar transação'}
      isSaving={isCreating || isUpdating}
      error={errors.root?.message}
      onSubmit={submit}
      onDelete={transaction && onDelete && (() => onDelete(transaction))}
    >
      <TransactionFields
        form={form}
        messages={{
          description: errors.description?.message,
          amount: errors.amount?.message,
          date: errors.date?.message,
          categoryId: errors.categoryId?.message,
        }}
        transaction={transaction}
      />
    </FormPanel>
  );
}
