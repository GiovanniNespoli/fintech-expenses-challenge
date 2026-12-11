import { cn } from 'cn';
import type { Transaction } from '@/interfaces/transaction';
import { formatSignedCurrency } from '@/lib/format';

interface TransactionAmountProps {
  transaction: Pick<Transaction, 'amount' | 'type'>;
  className?: string;
}

export function TransactionAmount({
  transaction: { amount, type },
  className,
}: TransactionAmountProps) {
  return (
    <span
      className={cn(
        'font-medium whitespace-nowrap',
        type === 'INCOME' ? 'text-income' : 'text-expense',
        className,
      )}
    >
      {formatSignedCurrency(amount, type)}
    </span>
  );
}
