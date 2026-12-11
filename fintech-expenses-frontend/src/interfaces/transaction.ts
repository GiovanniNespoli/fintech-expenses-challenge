export const TRANSACTION_TYPE = {
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
} as const;

export type TransactionType =
  (typeof TRANSACTION_TYPE)[keyof typeof TRANSACTION_TYPE];

export const TRANSACTION_LABEL = {
  INCOME: { singular: 'Entrada', plural: 'Entradas' },
  EXPENSE: { singular: 'Saída', plural: 'Saídas' },
} as const;

export interface TransactionCategory {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: string;
  type: TransactionType;
  date: string;
  category: TransactionCategory;
  createdAt: string;
  updatedAt: string;
}
