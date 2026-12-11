export const queryKeys = {
  me: ['me'],
  categories: ['categories'],
  categoryOptions: ['categories', 'options'],
  categoryList: (params: object) => ['categories', 'list', params],
  transactions: ['transactions'],
  transactionList: (params: object) => ['transactions', 'list', params],
  dashboard: ['dashboard'],
  summary: (period: object) => ['dashboard', 'summary', period],
  monthly: ['dashboard', 'monthly'],
  expensesByCategory: (period: object) => ['dashboard', 'expenses', period],
} as const;
