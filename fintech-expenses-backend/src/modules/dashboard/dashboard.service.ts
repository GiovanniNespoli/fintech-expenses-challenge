import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { TransactionType } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DashboardQueryDto } from './dto/dashboard-query.dto.js';
import type {
  DashboardResponseDto,
  ExpenseCategoryDto,
} from './dto/dashboard-response.dto.js';
import type { ExpensesByCategoryResponseDto } from './dto/expenses-by-category-response.dto.js';
import { MonthlyQueryDto } from './dto/monthly-query.dto.js';
import type { MonthlySummaryDto } from './dto/monthly-summary.dto.js';

const TIME_ZONE = 'America/Sao_Paulo';
const TOP_CATEGORIES = 3;

interface Period {
  startDate: string;
  endDate: string;
}

interface MonthRow {
  month: string;
  income: Prisma.Decimal;
  expense: Prisma.Decimal;
}

interface TypeTotal {
  type: TransactionType;
  _sum: { amount: Prisma.Decimal | null };
  _count?: { _all: number };
}

function currentMonth(now: Date): Period {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(now);
  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  return {
    startDate: new Date(Date.UTC(year, month - 1, 1))
      .toISOString()
      .slice(0, 10),
    endDate: new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10),
  };
}

function resolvePeriod({ startDate, endDate }: DashboardQueryDto): Period {
  return startDate && endDate
    ? { startDate, endDate }
    : currentMonth(new Date());
}

function firstMonth(lastMonth: string, months: number): string {
  const [year, month] = lastMonth.split('-').map(Number);
  return new Date(Date.UTC(year, month - months, 1)).toISOString().slice(0, 10);
}

function dateRange({ startDate, endDate }: Period) {
  return { gte: new Date(startDate), lte: new Date(endDate) };
}

function sumOf(rows: TypeTotal[], type: TransactionType): Prisma.Decimal {
  return (
    rows.find((row) => row.type === type)?._sum.amount ?? new Prisma.Decimal(0)
  );
}

function countOf(rows: TypeTotal[], type: TransactionType): number {
  return rows.find((row) => row.type === type)?._count?._all ?? 0;
}

function percentOf(part: Prisma.Decimal, total: Prisma.Decimal): number {
  if (total.isZero()) return 0;
  return part.div(total).mul(100).toDecimalPlaces(0).toNumber();
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(
    userId: string,
    query: DashboardQueryDto,
  ): Promise<DashboardResponseDto> {
    const period = resolvePeriod(query);

    const [allTime, inPeriod, topExpenseCategories] = await Promise.all([
      this.prisma.transaction.groupBy({
        by: ['type'],
        where: { userId },
        _sum: { amount: true },
      }),
      this.prisma.transaction.groupBy({
        by: ['type'],
        where: { userId, date: dateRange(period) },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      this.expensesByCategory(userId, period, TOP_CATEGORIES),
    ]);

    const balance = sumOf(allTime, TransactionType.INCOME).minus(
      sumOf(allTime, TransactionType.EXPENSE),
    );

    const expense = sumOf(inPeriod, TransactionType.EXPENSE);
    const topTotal = topExpenseCategories.reduce(
      (sum, { total }) => sum.plus(total),
      new Prisma.Decimal(0),
    );

    return {
      period,
      balance: balance.toFixed(2),
      income: sumOf(inPeriod, TransactionType.INCOME).toFixed(2),
      incomeCount: countOf(inPeriod, TransactionType.INCOME),
      expense: expense.toFixed(2),
      expenseCount: countOf(inPeriod, TransactionType.EXPENSE),
      topExpenseShare: percentOf(topTotal, expense),
      topExpenseCategories: topExpenseCategories.map(
        ({ categoryId, name, total }) => ({
          categoryId,
          name,
          total,
          share: percentOf(new Prisma.Decimal(total), expense),
        }),
      ),
    };
  }

  async getExpensesByCategory(
    userId: string,
    query: DashboardQueryDto,
  ): Promise<ExpensesByCategoryResponseDto> {
    const period = resolvePeriod(query);
    return {
      period,
      categories: await this.expensesByCategory(userId, period),
    };
  }

  async getMonthly(
    userId: string,
    { months }: MonthlyQueryDto,
  ): Promise<MonthlySummaryDto[]> {
    const last = currentMonth(new Date()).startDate;
    const first = firstMonth(last, months);

    // The user filter stays in the JOIN: in a WHERE it would drop the empty months
    const rows = await this.prisma.$queryRaw<MonthRow[]>`
      SELECT to_char(m.month, 'YYYY-MM') AS month,
             COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'INCOME'), 0) AS income,
             COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'EXPENSE'), 0) AS expense
      FROM generate_series(${first}::timestamp, ${last}::timestamp, interval '1 month') AS m(month)
      LEFT JOIN transactions t
        ON t.user_id = ${userId}::uuid
       AND t.date >= m.month
       AND t.date < m.month + interval '1 month'
      GROUP BY m.month
      ORDER BY m.month`;

    return rows.map(({ month, income, expense }) => ({
      month,
      income: income.toFixed(2),
      expense: expense.toFixed(2),
      isCurrent: last.startsWith(month),
    }));
  }

  private async expensesByCategory(
    userId: string,
    period: Period,
    take?: number,
  ): Promise<ExpenseCategoryDto[]> {
    const rows = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, type: TransactionType.EXPENSE, date: dateRange(period) },
      _sum: { amount: true },
      orderBy: [{ _sum: { amount: 'desc' } }, { categoryId: 'asc' }],
      take,
    });
    const categories = await this.prisma.category.findMany({
      where: { id: { in: rows.map((row) => row.categoryId) }, userId },
      select: { id: true, name: true },
    });
    const names = new Map(categories.map((c) => [c.id, c.name]));

    return rows.flatMap((row) => {
      const name = names.get(row.categoryId);
      if (name === undefined) return [];
      return [
        {
          categoryId: row.categoryId,
          name,
          total: (row._sum.amount ?? new Prisma.Decimal(0)).toFixed(2),
        },
      ];
    });
  }
}
