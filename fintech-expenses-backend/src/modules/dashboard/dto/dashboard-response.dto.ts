export interface DashboardResponseDto {
  period: { startDate: string; endDate: string };
  balance: string;
  income: string;
  expense: string;
  topExpenseCategories: { categoryId: string; name: string; total: string }[];
}
