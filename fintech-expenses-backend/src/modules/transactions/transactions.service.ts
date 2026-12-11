import { Injectable, NotFoundException } from '@nestjs/common';
import { translatePrismaError } from '../../common/errors/prisma-error.js';
import { Paginated } from '../../common/pagination/paginated.js';
import { containsText } from '../../common/pagination/search-filter.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto.js';
import type { TransactionResponseDto } from './dto/transaction-response.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';

const TRANSACTION_INCLUDE = {
  category: { select: { id: true, name: true } },
} satisfies Prisma.TransactionInclude;

type TransactionWithCategory = Prisma.TransactionGetPayload<{
  include: typeof TRANSACTION_INCLUDE;
}>;

const TRANSACTION_ERRORS = {
  P2003: () => new NotFoundException('Category not found'),
  P2025: () => new NotFoundException('Transaction not found'),
};

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  private toResponse(
    transaction: TransactionWithCategory,
  ): TransactionResponseDto {
    return {
      id: transaction.id,
      description: transaction.description,
      amount: transaction.amount.toFixed(2),
      type: transaction.type,
      date: transaction.date.toISOString().slice(0, 10),
      category: transaction.category,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    };
  }

  private async assertCategoryOwned(
    userId: string,
    categoryId: string,
  ): Promise<void> {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, userId },
      select: { id: true },
    });
    if (!category) throw new NotFoundException('Category not found');
  }

  async create(
    userId: string,
    dto: CreateTransactionDto,
  ): Promise<TransactionResponseDto> {
    await this.assertCategoryOwned(userId, dto.categoryId);
    try {
      const transaction = await this.prisma.transaction.create({
        data: {
          description: dto.description,
          amount: dto.amount,
          type: dto.type,
          date: new Date(dto.date),
          categoryId: dto.categoryId,
          userId,
        },
        include: TRANSACTION_INCLUDE,
      });
      return this.toResponse(transaction);
    } catch (error) {
      throw translatePrismaError(error, TRANSACTION_ERRORS);
    }
  }

  async findAll(
    userId: string,
    query: ListTransactionsQueryDto,
  ): Promise<Paginated<TransactionResponseDto>> {
    const { page, limit, search, type, categoryIds, startDate, endDate } =
      query;
    const where: Prisma.TransactionWhereInput = { userId };
    if (type) where.type = type;
    if (categoryIds) where.categoryId = { in: categoryIds };
    if (search) where.description = containsText(search);
    if (startDate || endDate) {
      const date: Prisma.DateTimeFilter = {};
      if (startDate) date.gte = new Date(startDate);
      if (endDate) date.lte = new Date(endDate);
      where.date = date;
    }

    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: TRANSACTION_INCLUDE,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return new Paginated(
      items.map((transaction) => this.toResponse(transaction)),
      { page, limit, total, totalPages: Math.ceil(total / limit) },
    );
  }

  async findOne(userId: string, id: string): Promise<TransactionResponseDto> {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: TRANSACTION_INCLUDE,
    });
    if (!transaction) throw new NotFoundException('Transaction not found');
    return this.toResponse(transaction);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTransactionDto,
  ): Promise<TransactionResponseDto> {
    if (dto.categoryId !== undefined) {
      await this.assertCategoryOwned(userId, dto.categoryId);
    }
    const data: Prisma.TransactionUncheckedUpdateInput = {};
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.amount !== undefined) data.amount = dto.amount;
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.date !== undefined) data.date = new Date(dto.date);
    if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
    try {
      const transaction = await this.prisma.transaction.update({
        where: { id, userId },
        data,
        include: TRANSACTION_INCLUDE,
      });
      return this.toResponse(transaction);
    } catch (error) {
      throw translatePrismaError(error, TRANSACTION_ERRORS);
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.transaction.delete({ where: { id, userId } });
    } catch (error) {
      throw translatePrismaError(error, TRANSACTION_ERRORS);
    }
  }
}
