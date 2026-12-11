import { NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { TransactionType } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { TransactionsService } from './transactions.service.js';

const NOW = new Date('2026-12-10T12:00:00.000Z');
const USER_ID = '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111';
const CATEGORY_ID = '7a1e2b3c-4d5e-4f60-8a7b-9c0d1e2f3a4b';
const OTHER_CATEGORY_ID = '8b2f3c4d-5e6f-4a71-9b8c-0d1e2f3a4b5c';
const TRANSACTION_ID = '9b2c3d4e-5f60-4a71-8b82-0c1d2e3f4a5b';

function makeTransaction(overrides: Record<string, unknown> = {}) {
  return {
    id: TRANSACTION_ID,
    description: 'Almoço',
    amount: new Prisma.Decimal('150'),
    type: TransactionType.EXPENSE,
    date: new Date('2026-12-10'),
    categoryId: CATEGORY_ID,
    userId: USER_ID,
    category: { id: CATEGORY_ID, name: 'Mercado' },
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function prismaError(code: 'P2003' | 'P2025') {
  return new Prisma.PrismaClientKnownRequestError('boom', {
    code,
    clientVersion: '7.10.1',
  });
}

const QUERY = { page: 1, limit: 10 };

describe('TransactionsService', () => {
  const transaction = {
    create: vi.fn(),
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const category = { findFirst: vi.fn() };
  const service = new TransactionsService({
    transaction,
    category,
  } as unknown as PrismaService);

  beforeEach(() => {
    vi.resetAllMocks();
    category.findFirst.mockResolvedValue({ id: CATEGORY_ID });
  });

  describe('create', () => {
    const dto = {
      description: 'Almoço',
      amount: 150,
      type: TransactionType.EXPENSE,
      date: '2026-12-10',
      categoryId: CATEGORY_ID,
    };

    it('saves the transaction for the user and returns amount and date as text', async () => {
      transaction.create.mockResolvedValue(makeTransaction());

      const result = await service.create(USER_ID, dto);

      expect(category.findFirst).toHaveBeenCalledWith({
        where: { id: CATEGORY_ID, userId: USER_ID },
        select: { id: true },
      });
      const { data } = transaction.create.mock.calls[0]![0];
      expect(data).toEqual({
        description: 'Almoço',
        amount: 150,
        type: TransactionType.EXPENSE,
        date: new Date('2026-12-10T00:00:00.000Z'),
        categoryId: CATEGORY_ID,
        userId: USER_ID,
      });
      expect(result).not.toHaveProperty('userId');
      expect(result.amount).toBe('150.00');
      expect(result.date).toBe('2026-12-10');
      expect(result.category).toEqual({ id: CATEGORY_ID, name: 'Mercado' });
    });

    it("answers 404 and writes nothing when the category is someone else's", async () => {
      category.findFirst.mockResolvedValue(null);

      await expect(service.create(USER_ID, dto)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(transaction.create).not.toHaveBeenCalled();
    });

    it('answers 404 when the category is deleted between the check and the write', async () => {
      transaction.create.mockRejectedValue(prismaError('P2003'));

      await expect(service.create(USER_ID, dto)).rejects.toThrow(
        'Category not found',
      );
    });
  });

  describe('findAll', () => {
    it('always filters by the user and pages with skip and take', async () => {
      transaction.findMany.mockResolvedValue([makeTransaction()]);
      transaction.count.mockResolvedValue(25);

      const result = await service.findAll(USER_ID, { page: 3, limit: 10 });

      const args = transaction.findMany.mock.calls[0]![0];
      expect(args.where).toEqual({ userId: USER_ID });
      expect(args.skip).toBe(20);
      expect(args.take).toBe(10);
      expect(transaction.count).toHaveBeenCalledWith({
        where: { userId: USER_ID },
      });
      expect(result.meta).toEqual({
        page: 3,
        limit: 10,
        total: 25,
        totalPages: 3,
      });
      expect(result.data).toHaveLength(1);
    });

    it('combines search, type, categories and an inclusive period in the where', async () => {
      transaction.findMany.mockResolvedValue([]);
      transaction.count.mockResolvedValue(0);

      await service.findAll(USER_ID, {
        ...QUERY,
        search: 'merc',
        type: TransactionType.INCOME,
        categoryIds: [CATEGORY_ID, OTHER_CATEGORY_ID],
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      });

      const where = {
        userId: USER_ID,
        description: { contains: 'merc', mode: 'insensitive' },
        type: TransactionType.INCOME,
        categoryId: { in: [CATEGORY_ID, OTHER_CATEGORY_ID] },
        date: {
          gte: new Date('2026-12-01T00:00:00.000Z'),
          lte: new Date('2026-12-31T00:00:00.000Z'),
        },
      };
      expect(transaction.findMany.mock.calls[0]![0].where).toEqual(where);
      expect(transaction.count).toHaveBeenCalledWith({ where });
    });

    it('accepts an open period with only one of the dates', async () => {
      transaction.findMany.mockResolvedValue([]);
      transaction.count.mockResolvedValue(0);

      await service.findAll(USER_ID, { ...QUERY, startDate: '2026-12-01' });

      expect(transaction.findMany.mock.calls[0]![0].where.date).toEqual({
        gte: new Date('2026-12-01T00:00:00.000Z'),
      });
    });

    it('reports zero pages when there is nothing to list', async () => {
      transaction.findMany.mockResolvedValue([]);
      transaction.count.mockResolvedValue(0);

      const result = await service.findAll(USER_ID, QUERY);

      expect(result.data).toEqual([]);
      expect(result.meta).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      });
    });

    it('rounds the page count up', async () => {
      transaction.findMany.mockResolvedValue([]);
      transaction.count.mockResolvedValue(15);

      const result = await service.findAll(USER_ID, QUERY);

      expect(result.meta.totalPages).toBe(2);
    });
  });

  describe('findOne', () => {
    it('looks the transaction up by id and owner', async () => {
      transaction.findFirst.mockResolvedValue(makeTransaction());

      await service.findOne(USER_ID, TRANSACTION_ID);

      expect(transaction.findFirst.mock.calls[0]![0].where).toEqual({
        id: TRANSACTION_ID,
        userId: USER_ID,
      });
    });

    it('answers 404 when it is missing or belongs to someone else', async () => {
      transaction.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne(USER_ID, TRANSACTION_ID),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('scopes the update by owner and sends only the received fields', async () => {
      transaction.update.mockResolvedValue(makeTransaction());

      await service.update(USER_ID, TRANSACTION_ID, { amount: 99.9 });

      const args = transaction.update.mock.calls[0]![0];
      expect(args.where).toEqual({ id: TRANSACTION_ID, userId: USER_ID });
      expect(args.data).toEqual({ amount: 99.9 });
      expect(category.findFirst).not.toHaveBeenCalled();
    });

    it("answers 404 and writes nothing when the new category is someone else's", async () => {
      category.findFirst.mockResolvedValue(null);

      await expect(
        service.update(USER_ID, TRANSACTION_ID, { categoryId: CATEGORY_ID }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(transaction.update).not.toHaveBeenCalled();
    });

    it("answers 404 when the transaction is someone else's", async () => {
      transaction.update.mockRejectedValue(prismaError('P2025'));

      await expect(
        service.update(USER_ID, TRANSACTION_ID, { description: 'x' }),
      ).rejects.toThrow('Transaction not found');
    });
  });

  describe('remove', () => {
    it('scopes the delete by owner', async () => {
      transaction.delete.mockResolvedValue(makeTransaction());

      await service.remove(USER_ID, TRANSACTION_ID);

      expect(transaction.delete).toHaveBeenCalledWith({
        where: { id: TRANSACTION_ID, userId: USER_ID },
      });
    });

    it("answers 404 when the transaction is someone else's", async () => {
      transaction.delete.mockRejectedValue(prismaError('P2025'));

      await expect(
        service.remove(USER_ID, TRANSACTION_ID),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
