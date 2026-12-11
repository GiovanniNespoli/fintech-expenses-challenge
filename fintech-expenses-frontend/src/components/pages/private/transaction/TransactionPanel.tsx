import type { SubmitEvent } from 'react';
import { TransactionFields } from '@/components/pages/private/transaction/TransactionFields';
import { FormPanel } from '@/components/shared/FormPanel';
import type { Transaction } from '@/interfaces/transaction';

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
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onOpenChange(false);
  }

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
      onSubmit={handleSubmit}
      onDelete={transaction && onDelete && (() => onDelete(transaction))}
    >
      <TransactionFields transaction={transaction} />
    </FormPanel>
  );
}
