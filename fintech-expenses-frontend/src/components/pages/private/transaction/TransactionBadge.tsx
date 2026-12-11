import { Badge } from '@/components/ui/badge';
import {
  TRANSACTION_LABEL,
  type TransactionType,
} from '@/interfaces/transaction';

export function TransactionBadge({ type }: { type: TransactionType }) {
  return (
    <Badge variant={type === 'INCOME' ? 'income' : 'expense'}>
      {TRANSACTION_LABEL[type].singular}
    </Badge>
  );
}
