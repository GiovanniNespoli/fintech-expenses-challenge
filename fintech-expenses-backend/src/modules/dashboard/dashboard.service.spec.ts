import { Prisma } from '../../generated/prisma/client.js';
import { TransactionType } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { DashboardService } from './dashboard.service.js';

const USER_ID = '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111';
const FOOD = '7a1e2b3c-4d5e-4f60-8a7b-9c0d1e2f3a4b';
const LEISURE = '8b2f3c4d-5e6f-4a71-9b8c-0d1e2f3a4b5c';
const RENT = '9c304d5e-6f70-4b82-8c9d-1e2f3a4b5c6d';

function dec(value: string) {
  return new Prisma.Decimal(value);
}

function byType(
  income: string | null,
  expense: string | null,
  counts: { income?: number; expense?: number } = {},
) {
  const rows = [];
  if (income !== null) {
    rows.push({
      type: TransactionType.INCOME,
      _sum: { amount: dec(income) },
      _count: { _all: counts.income ?? 1 },
    });
  }
  if (expense !== null) {
    rows.push({
      type: TransactionType.EXPENSE,
      _sum: { amount: dec(expense) },
      _count: { _all: counts.expense ?? 1 },
    });
  }
  return rows;
}

describe('DashboardService', () => {
  const transaction = { groupBy: vi.fn() };
  const category = { findMany: vi.fn() };
  const queryRaw = vi.fn();
  const service = new DashboardService({
    transaction,
    category,
    $queryRaw: queryRaw,
  } as unknown as PrismaService);

  function mockAggregates(options: {
    allTime: ReturnType<typeof byType>;
    inPeriod: ReturnType<typeof byType>;
    top?: { categoryId: string; _sum: { amount: Prisma.Decimal } }[];
  }) {
    transaction.groupBy.mockImplementation(
      (args: { by: string[]; where: { date?: unknown } }) => {
        if (args.by[0] === 'categoryId')
          return Promise.resolve(options.top ?? []);
        return Promise.resolve(
          args.where.date === undefined ? options.allTime : options.inPeriod,
        );
      },
    );
  }

  function calls(by: 'type' | 'categoryId') {
    return transaction.groupBy.mock.calls
      .map(([args]) => args)
      .filter((args) => args.by[0] === by);
  }

  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ['Date'] });
    category.findMany.mockResolvedValue([]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('period', () => {
    it('uses the current month in São Paulo when no dates are sent', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getDashboard(USER_ID, {});

      expect(result.period).toEqual({
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      });
    });

    it('still reads the previous month at night on the first day in UTC', async () => {
      vi.setSystemTime(new Date('2026-12-01T01:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getDashboard(USER_ID, {});

      expect(result.period).toEqual({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      });
    });

    it('ends the month on the 29th in a leap year', async () => {
      vi.setSystemTime(new Date('2028-02-10T12:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getDashboard(USER_ID, {});

      expect(result.period).toEqual({
        startDate: '2028-02-01',
        endDate: '2028-02-29',
      });
    });

    it('uses the period sent and applies it to the period queries only', async () => {
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getDashboard(USER_ID, {
        startDate: '2026-10-01',
        endDate: '2026-10-15',
      });

      const range = {
        gte: new Date('2026-10-01T00:00:00.000Z'),
        lte: new Date('2026-10-15T00:00:00.000Z'),
      };
      expect(result.period).toEqual({
        startDate: '2026-10-01',
        endDate: '2026-10-15',
      });
      const [allTime, inPeriod] = calls('type');
      expect(allTime.where).toEqual({ userId: USER_ID });
      expect(inPeriod.where).toEqual({ userId: USER_ID, date: range });
      expect(calls('categoryId')[0].where).toEqual({
        userId: USER_ID,
        type: TransactionType.EXPENSE,
        date: range,
      });
    });
  });

  describe('totals', () => {
    it('computes the balance from the whole history and income and expense from the period', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: byType('5000.5', '1200.25'),
        inPeriod: byType('3000', '800.1'),
      });

      const result = await service.getDashboard(USER_ID, {});

      expect(result.balance).toBe('3800.25');
      expect(result.income).toBe('3000.00');
      expect(result.expense).toBe('800.10');
    });

    it('returns 0.00 for a type with no rows', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getDashboard(USER_ID, {});

      expect(result).toMatchObject({
        balance: '0.00',
        income: '0.00',
        expense: '0.00',
        topExpenseCategories: [],
      });
    });

    it('shows a negative balance when the expenses are larger', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: byType(null, '150.5'),
        inPeriod: byType(null, '150.5'),
      });

      const result = await service.getDashboard(USER_ID, {});

      expect(result.balance).toBe('-150.50');
      expect(result.income).toBe('0.00');
    });

    it('keeps the cents exact where a float would drift', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: byType('0.3', '0.1'),
        inPeriod: byType('0.3', '0.1'),
      });

      const result = await service.getDashboard(USER_ID, {});

      expect(result.balance).toBe('0.20');
    });
  });

  describe('counts and shares', () => {
    it('counts the transactions of the period by type', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: byType('5000', '1000', { income: 40, expense: 90 }),
        inPeriod: byType('3000', '800', { income: 3, expense: 27 }),
      });

      const result = await service.getDashboard(USER_ID, {});

      expect(result).toMatchObject({ incomeCount: 3, expenseCount: 27 });
    });

    it('returns 0 counts and 0 shares when the period has no transactions', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getDashboard(USER_ID, {});

      expect(result).toMatchObject({
        incomeCount: 0,
        expenseCount: 0,
        topExpenseShare: 0,
      });
    });

    it('gives each top category its share of the period expenses and rounds the sum once', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: [],
        inPeriod: byType('0', '1000'),
        top: [
          { categoryId: RENT, _sum: { amount: dec('445') } },
          { categoryId: FOOD, _sum: { amount: dec('294') } },
          { categoryId: LEISURE, _sum: { amount: dec('145') } },
        ],
      });
      category.findMany.mockResolvedValue([
        { id: RENT, name: 'Aluguel' },
        { id: FOOD, name: 'Mercado' },
        { id: LEISURE, name: 'Lazer' },
      ]);

      const result = await service.getDashboard(USER_ID, {});

      expect(result.topExpenseCategories.map(({ share }) => share)).toEqual([
        45, 29, 15,
      ]);
      expect(result.topExpenseShare).toBe(88);
    });

    it('does not divide by zero when there are ranked categories but no expense total', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: [],
        inPeriod: [],
        top: [{ categoryId: FOOD, _sum: { amount: dec('10') } }],
      });
      category.findMany.mockResolvedValue([{ id: FOOD, name: 'Mercado' }]);

      const result = await service.getDashboard(USER_ID, {});

      expect(result.topExpenseShare).toBe(0);
      expect(result.topExpenseCategories[0].share).toBe(0);
    });

    it('does not add the share to the expenses by category', async () => {
      mockAggregates({
        allTime: [],
        inPeriod: [],
        top: [{ categoryId: FOOD, _sum: { amount: dec('10') } }],
      });
      category.findMany.mockResolvedValue([{ id: FOOD, name: 'Mercado' }]);

      const result = await service.getExpensesByCategory(USER_ID, {});

      expect(result.categories[0]).not.toHaveProperty('share');
    });
  });

  describe('top expense categories', () => {
    it('asks the database for the 3 largest expense categories, ordered with a tie break', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      await service.getDashboard(USER_ID, {});

      const [top] = calls('categoryId');
      expect(top.by).toEqual(['categoryId']);
      expect(top.take).toBe(3);
      expect(top.orderBy).toEqual([
        { _sum: { amount: 'desc' } },
        { categoryId: 'asc' },
      ]);
      expect(top.where.type).toBe(TransactionType.EXPENSE);
    });

    it('keeps the order of the ranking and attaches the category names', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: [],
        inPeriod: [],
        top: [
          { categoryId: RENT, _sum: { amount: dec('1500') } },
          { categoryId: FOOD, _sum: { amount: dec('420.9') } },
          { categoryId: LEISURE, _sum: { amount: dec('99.99') } },
        ],
      });
      category.findMany.mockResolvedValue([
        { id: FOOD, name: 'Mercado' },
        { id: LEISURE, name: 'Lazer' },
        { id: RENT, name: 'Aluguel' },
      ]);

      const result = await service.getDashboard(USER_ID, {});

      expect(result.topExpenseCategories).toEqual([
        { categoryId: RENT, name: 'Aluguel', total: '1500.00', share: 0 },
        { categoryId: FOOD, name: 'Mercado', total: '420.90', share: 0 },
        { categoryId: LEISURE, name: 'Lazer', total: '99.99', share: 0 },
      ]);
      expect(category.findMany).toHaveBeenCalledWith({
        where: { id: { in: [RENT, FOOD, LEISURE] }, userId: USER_ID },
        select: { id: true, name: true },
      });
    });

    it('drops a ranked category whose name could not be found', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      mockAggregates({
        allTime: [],
        inPeriod: [],
        top: [
          { categoryId: RENT, _sum: { amount: dec('1500') } },
          { categoryId: FOOD, _sum: { amount: dec('420.9') } },
        ],
      });
      category.findMany.mockResolvedValue([{ id: FOOD, name: 'Mercado' }]);

      const result = await service.getDashboard(USER_ID, {});

      expect(result.topExpenseCategories).toEqual([
        { categoryId: FOOD, name: 'Mercado', total: '420.90', share: 0 },
      ]);
    });
  });

  describe('getExpensesByCategory', () => {
    it('asks for every expense category of the user, ordered with a tie break', async () => {
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getExpensesByCategory(USER_ID, {
        startDate: '2026-10-01',
        endDate: '2026-10-15',
      });

      const [args] = calls('categoryId');
      expect(args.where).toEqual({
        userId: USER_ID,
        type: TransactionType.EXPENSE,
        date: {
          gte: new Date('2026-10-01T00:00:00.000Z'),
          lte: new Date('2026-10-15T00:00:00.000Z'),
        },
      });
      expect(args.orderBy).toEqual([
        { _sum: { amount: 'desc' } },
        { categoryId: 'asc' },
      ]);
      expect(args.take).toBeUndefined();
      expect(result).toEqual({
        period: { startDate: '2026-10-01', endDate: '2026-10-15' },
        categories: [],
      });
    });

    it('keeps the order of the database and drops a category that is not of the user', async () => {
      mockAggregates({
        allTime: [],
        inPeriod: [],
        top: [
          { categoryId: RENT, _sum: { amount: dec('1500') } },
          { categoryId: FOOD, _sum: { amount: dec('99.9') } },
          { categoryId: LEISURE, _sum: { amount: dec('99.9') } },
        ],
      });
      category.findMany.mockResolvedValue([
        { id: LEISURE, name: 'Lazer' },
        { id: FOOD, name: 'Mercado' },
      ]);

      const result = await service.getExpensesByCategory(USER_ID, {});

      expect(category.findMany.mock.calls[0]![0].where).toEqual({
        id: { in: [RENT, FOOD, LEISURE] },
        userId: USER_ID,
      });
      expect(result.categories).toEqual([
        { categoryId: FOOD, name: 'Mercado', total: '99.90' },
        { categoryId: LEISURE, name: 'Lazer', total: '99.90' },
      ]);
    });

    it('uses the current month in São Paulo when no dates are sent', async () => {
      vi.setSystemTime(new Date('2026-12-01T01:00:00Z'));
      mockAggregates({ allTime: [], inPeriod: [] });

      const result = await service.getExpensesByCategory(USER_ID, {});

      expect(result.period).toEqual({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      });
    });
  });

  // The empty months are filled by generate_series, in the database
  describe('getMonthly', () => {
    function row(month: string, income: string, expense: string) {
      return { month, income: dec(income), expense: dec(expense) };
    }

    it('returns every month with 2 decimals and marks only the current one', async () => {
      vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
      queryRaw.mockResolvedValue([
        row('2026-10', '0', '0'),
        row('2026-11', '5200', '3554.7'),
        row('2026-12', '6050.5', '0'),
      ]);

      expect(await service.getMonthly(USER_ID, { months: 3 })).toEqual([
        {
          month: '2026-10',
          income: '0.00',
          expense: '0.00',
          isCurrent: false,
        },
        {
          month: '2026-11',
          income: '5200.00',
          expense: '3554.70',
          isCurrent: false,
        },
        {
          month: '2026-12',
          income: '6050.50',
          expense: '0.00',
          isCurrent: true,
        },
      ]);
    });

    it.each([
      {
        name: 'the last 6 months',
        now: '2026-12-15T15:00:00Z',
        months: 6,
        window: ['2026-07-01', '2026-12-01'],
      },
      {
        name: 'only the current month',
        now: '2026-12-15T15:00:00Z',
        months: 1,
        window: ['2026-12-01', '2026-12-01'],
      },
      {
        name: 'months of the previous year',
        now: '2027-01-15T15:00:00Z',
        months: 3,
        window: ['2026-11-01', '2027-01-01'],
      },
      {
        name: 'the previous month while São Paulo is still in it',
        now: '2027-01-01T01:00:00Z',
        months: 3,
        window: ['2026-10-01', '2026-12-01'],
      },
    ])(
      'asks for $name, always of the user',
      async ({ now, months, window }) => {
        vi.setSystemTime(new Date(now));
        queryRaw.mockResolvedValue([]);

        await service.getMonthly(USER_ID, { months });

        const [, ...params] = queryRaw.mock.calls[0]!;
        expect(params).toEqual([...window, USER_ID]);
      },
    );
  });
});
