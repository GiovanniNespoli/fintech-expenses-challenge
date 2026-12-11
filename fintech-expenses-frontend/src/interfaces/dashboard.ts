export interface Period {
  startDate: string;
  endDate: string;
}

export interface ExpenseCategory {
  categoryId: string;
  name: string;
  total: string;
}

export interface TopExpenseCategory extends ExpenseCategory {
  share: number;
}

export interface DashboardSummary {
  period: Period;
  balance: string;
  income: string;
  incomeCount: number;
  expense: string;
  expenseCount: number;
  topExpenseShare: number;
  topExpenseCategories: TopExpenseCategory[];
}

export interface ExpensesByCategory {
  period: Period;
  categories: ExpenseCategory[];
}

export interface MonthlySummary {
  month: string;
  income: string;
  expense: string;
  isCurrent: boolean;
}
