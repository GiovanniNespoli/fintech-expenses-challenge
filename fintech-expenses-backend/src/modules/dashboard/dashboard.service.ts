import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { TransactionType } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DashboardQueryDto } from './dto/dashboard-query.dto.js';
import type {
  DashboardResponseDto,
  TopExpenseCategoryDto,
} from './dto/dashboard-response.dto.js';
import type { ExpensesByCategoryResponseDto } from './dto/expenses-by-category-response.dto.js';

const TIME_ZONE = 'America/Sao_Paulo';
const TOP_CATEGORIES = 3;

interface Period {
  startDate: string;
  endDate: string;
}

interface TypeTotal {
  type: TransactionType;
  _sum: { amount: Prisma.Decimal | null };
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

function dateRange({ startDate, endDate }: Period) {
  return { gte: new Date(startDate), lte: new Date(endDate) };
}

function sumOf(rows: TypeTotal[], type: TransactionType): Prisma.Decimal {
  return (
    rows.find((row) => row.type === type)?._sum.amount ?? new Prisma.Decimal(0)
  );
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
      }),
      this.expensesByCategory(userId, period, TOP_CATEGORIES),
    ]);

    const balance = sumOf(allTime, TransactionType.INCOME).minus(
      sumOf(allTime, TransactionType.EXPENSE),
    );

    return {
      period,
      balance: balance.toFixed(2),
      income: sumOf(inPeriod, TransactionType.INCOME).toFixed(2),
      expense: sumOf(inPeriod, TransactionType.EXPENSE).toFixed(2),
      topExpenseCategories,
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

  private async expensesByCategory(
    userId: string,
    period: Period,
    take?: number,
  ): Promise<TopExpenseCategoryDto[]> {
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
