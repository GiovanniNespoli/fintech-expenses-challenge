import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma, type Category } from '../../generated/prisma/client.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { CategoriesService } from './categories.service.js';

const NOW = new Date('2026-12-10T12:00:00.000Z');
const USER_ID = '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111';
const CATEGORY_ID = '7a1e2b3c-4d5e-4f60-8a7b-9c0d1e2f3a4b';

function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: CATEGORY_ID,
    name: 'Mercado',
    description: null,
    userId: USER_ID,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function prismaError(code: 'P2002' | 'P2003' | 'P2025') {
  return new Prisma.PrismaClientKnownRequestError('boom', {
    code,
    clientVersion: '7.10.1',
  });
}

describe('CategoriesService', () => {
  const category = {
    create: vi.fn(),
    findMany: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const service = new CategoriesService({
    category,
  } as unknown as PrismaService);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('create', () => {
    it('saves the category for the authenticated user and hides userId', async () => {
      category.create.mockResolvedValue(makeCategory());

      const result = await service.create(USER_ID, { name: 'Mercado' });

      expect(category.create).toHaveBeenCalledWith({
        data: { name: 'Mercado', description: null, userId: USER_ID },
      });
      expect(result).not.toHaveProperty('userId');
      expect(result).toEqual({
        id: CATEGORY_ID,
        name: 'Mercado',
        description: null,
        createdAt: NOW,
        updatedAt: NOW,
      });
    });

    it('turns a repeated name for the same user into 409 Conflict', async () => {
      category.create.mockRejectedValue(prismaError('P2002'));

      await expect(
        service.create(USER_ID, { name: 'Mercado' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('findAll', () => {
    it('lists only the categories of the user, ordered by name', async () => {
      category.findMany.mockResolvedValue([makeCategory()]);

      await service.findAll(USER_ID);

      expect(category.findMany).toHaveBeenCalledWith({
        where: { userId: USER_ID },
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findOne', () => {
    it('looks the category up by id and owner', async () => {
      category.findFirst.mockResolvedValue(makeCategory());

      await service.findOne(USER_ID, CATEGORY_ID);

      expect(category.findFirst).toHaveBeenCalledWith({
        where: { id: CATEGORY_ID, userId: USER_ID },
      });
    });

    it('answers 404 for a category that is missing or belongs to someone else', async () => {
      category.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne(USER_ID, CATEGORY_ID),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('scopes the update by owner and sends only the received fields', async () => {
      category.update.mockResolvedValue(makeCategory({ name: 'Feira' }));

      await service.update(USER_ID, CATEGORY_ID, { name: 'Feira' });

      expect(category.update).toHaveBeenCalledWith({
        where: { id: CATEGORY_ID, userId: USER_ID },
        data: { name: 'Feira' },
      });
    });

    it('clears the description when null is sent', async () => {
      category.update.mockResolvedValue(makeCategory());

      await service.update(USER_ID, CATEGORY_ID, { description: null });

      expect(category.update).toHaveBeenCalledWith({
        where: { id: CATEGORY_ID, userId: USER_ID },
        data: { description: null },
      });
    });

    it("answers 404 when the category is someone else's", async () => {
      category.update.mockRejectedValue(prismaError('P2025'));

      await expect(
        service.update(USER_ID, CATEGORY_ID, { name: 'Feira' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('answers 409 when the new name is already used by the user', async () => {
      category.update.mockRejectedValue(prismaError('P2002'));

      await expect(
        service.update(USER_ID, CATEGORY_ID, { name: 'Feira' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('remove', () => {
    it('scopes the delete by owner', async () => {
      category.delete.mockResolvedValue(makeCategory());

      await service.remove(USER_ID, CATEGORY_ID);

      expect(category.delete).toHaveBeenCalledWith({
        where: { id: CATEGORY_ID, userId: USER_ID },
      });
    });

    it('answers 409 when the category still has transactions', async () => {
      category.delete.mockRejectedValue(prismaError('P2003'));

      await expect(service.remove(USER_ID, CATEGORY_ID)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it("answers 404 when the category is someone else's", async () => {
      category.delete.mockRejectedValue(prismaError('P2025'));

      await expect(service.remove(USER_ID, CATEGORY_ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
