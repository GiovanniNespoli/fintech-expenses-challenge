import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { User } from '../../generated/prisma/client.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

const NOW = new Date('2026-12-10T12:00:00.000Z');
const PASSWORD = 'correct-password';

describe('AuthService', () => {
  const users = {
    create: vi.fn(),
    findByEmail: vi.fn(),
    toResponse: UsersService.prototype.toResponse,
  };
  const jwt = { signAsync: vi.fn() };
  const service = new AuthService(
    users as unknown as UsersService,
    jwt as unknown as JwtService,
  );

  let user: User;

  beforeAll(async () => {
    user = {
      id: '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111',
      name: 'Ana',
      email: 'ana@example.com',
      passwordHash: await bcrypt.hash(PASSWORD, 4),
      createdAt: NOW,
      updatedAt: NOW,
    };
  });

  beforeEach(() => {
    vi.resetAllMocks();
    jwt.signAsync.mockResolvedValue('signed-token');
  });

  describe('login', () => {
    it('returns a token for the user id and never the password hash', async () => {
      users.findByEmail.mockResolvedValue(user);

      const result = await service.login({
        email: user.email,
        password: PASSWORD,
      });

      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: user.id });
      expect(result.accessToken).toBe('signed-token');
      expect(result.user).toEqual({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: NOW,
        updatedAt: NOW,
      });
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('rejects a wrong password with 401', async () => {
      users.findByEmail.mockResolvedValue(user);

      await expect(
        service.login({ email: user.email, password: 'wrong-password' }),
      ).rejects.toThrow(new UnauthorizedException('Invalid credentials'));
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });

    it('rejects an unknown email with the same 401 as a wrong password', async () => {
      users.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'ghost@example.com', password: PASSWORD }),
      ).rejects.toThrow(new UnauthorizedException('Invalid credentials'));
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });
  });

  describe('register', () => {
    const dto = { name: 'Ana', email: 'ana@example.com', password: PASSWORD };

    it('creates the user and returns a token for it', async () => {
      const created = users.toResponse(user);
      users.create.mockResolvedValue(created);

      const result = await service.register(dto);

      expect(users.create).toHaveBeenCalledWith(dto);
      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: user.id });
      expect(result).toEqual({ accessToken: 'signed-token', user: created });
    });

    it('propagates the 409 for a duplicate email without issuing a token', async () => {
      users.create.mockRejectedValue(
        new ConflictException('Email already in use'),
      );

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });
  });
});
