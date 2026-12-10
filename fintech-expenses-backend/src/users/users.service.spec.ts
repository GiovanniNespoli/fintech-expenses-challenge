import { ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma, type User } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.service.js';

const NOW = new Date('2026-12-10T12:00:00.000Z');

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111',
    name: 'Ana',
    email: 'ana@example.com',
    passwordHash: 'hash',
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function prismaError(code: 'P2002' | 'P2025') {
  return new Prisma.PrismaClientKnownRequestError('boom', {
    code,
    clientVersion: '7.10.1',
  });
}

describe('UsersService', () => {
  const user = {
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const service = new UsersService({ user } as unknown as PrismaService);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('create', () => {
    it('stores a bcrypt hash and never returns the password hash', async () => {
      user.create.mockImplementation(({ data }) =>
        Promise.resolve(makeUser({ passwordHash: data.passwordHash })),
      );

      const result = await service.create({
        name: 'Ana',
        email: 'ana@example.com',
        password: 'senha-segura-1',
      });

      const { data } = user.create.mock.calls[0]![0];
      expect(data.passwordHash).not.toBe('senha-segura-1');
      expect(await bcrypt.compare('senha-segura-1', data.passwordHash)).toBe(
        true,
      );
      expect(result).not.toHaveProperty('passwordHash');
      expect(result).toEqual({
        id: '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111',
        name: 'Ana',
        email: 'ana@example.com',
        createdAt: NOW,
        updatedAt: NOW,
      });
    });

    it('normalizes the email before saving', async () => {
      user.create.mockResolvedValue(makeUser());

      await service.create({
        name: 'Ana',
        email: '  Ana@Example.COM ',
        password: 'senha-segura-1',
      });

      expect(user.create.mock.calls[0]![0].data.email).toBe('ana@example.com');
    });

    it('turns a unique violation into 409 Conflict', async () => {
      user.create.mockRejectedValue(prismaError('P2002'));

      await expect(
        service.create({
          name: 'Ana',
          email: 'ana@example.com',
          password: 'senha-segura-1',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('findById', () => {
    it('throws 404 when the user does not exist', async () => {
      user.findUnique.mockResolvedValue(null);

      await expect(service.findById('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('only sends the provided fields and normalizes the email', async () => {
      user.update.mockResolvedValue(makeUser());

      await service.update('id-1', { email: ' Bia@Example.com ' });

      expect(user.update.mock.calls[0]![0].data).toEqual({
        email: 'bia@example.com',
      });
    });

    it('throws 404 when the user to update does not exist', async () => {
      user.update.mockRejectedValue(prismaError('P2025'));

      await expect(
        service.update('id-1', { name: 'Bia' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('throws 404 when the user to delete does not exist', async () => {
      user.delete.mockRejectedValue(prismaError('P2025'));

      await expect(service.remove('id-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
