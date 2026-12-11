import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { translatePrismaError } from '../../common/errors/prisma-error.js';
import { ListQueryDto } from '../../common/pagination/list-query.dto.js';
import { Paginated } from '../../common/pagination/paginated.js';
import { containsText } from '../../common/pagination/search-filter.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CategoryResponseDto } from './dto/category-response.dto.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

const CATEGORY_INCLUDE = {
  _count: { select: { transactions: true } },
} satisfies Prisma.CategoryInclude;

type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: typeof CATEGORY_INCLUDE;
}>;

const CATEGORY_ERRORS = {
  P2002: () => new ConflictException('Category name already in use'),
  P2003: () => new ConflictException('Category has transactions'),
  P2025: () => new NotFoundException('Category not found'),
};

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  private toResponse(category: CategoryWithCount): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      transactionCount: category._count.transactions,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  async create(
    userId: string,
    dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    try {
      const category = await this.prisma.category.create({
        data: { name: dto.name, description: dto.description ?? null, userId },
        include: CATEGORY_INCLUDE,
      });
      return this.toResponse(category);
    } catch (error) {
      throw translatePrismaError(error, CATEGORY_ERRORS);
    }
  }

  async findAll(
    userId: string,
    query: ListQueryDto,
  ): Promise<Paginated<CategoryResponseDto>> {
    const { page, limit, search } = query;
    const where: Prisma.CategoryWhereInput = { userId };
    if (search) where.name = containsText(search);

    const [items, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        include: CATEGORY_INCLUDE,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.category.count({ where }),
    ]);

    return new Paginated(
      items.map((category) => this.toResponse(category)),
      { page, limit, total, totalPages: Math.ceil(total / limit) },
    );
  }

  async findOne(userId: string, id: string): Promise<CategoryResponseDto> {
    const category = await this.prisma.category.findFirst({
      where: { id, userId },
      include: CATEGORY_INCLUDE,
    });
    if (!category) throw new NotFoundException('Category not found');
    return this.toResponse(category);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const data: Prisma.CategoryUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    try {
      const category = await this.prisma.category.update({
        where: { id, userId },
        data,
        include: CATEGORY_INCLUDE,
      });
      return this.toResponse(category);
    } catch (error) {
      throw translatePrismaError(error, CATEGORY_ERRORS);
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.category.delete({ where: { id, userId } });
    } catch (error) {
      throw translatePrismaError(error, CATEGORY_ERRORS);
    }
  }
}
