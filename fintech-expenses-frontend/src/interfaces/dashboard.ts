export interface ExpenseCategory {
  categoryId: string;
  name: string;
  total: string;
}

export interface DashboardSummary {
  period: { startDate: string; endDate: string };
  balance: string;
  income: string;
  expense: string;
  topExpenseCategories: ExpenseCategory[];
}

export interface MonthlySummary {
  month: string;
  income: string;
  expense: string;
  isCurrent: boolean;
}
