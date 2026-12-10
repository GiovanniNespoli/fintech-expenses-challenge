import {
  type ExecutionContext,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { JwtService } from '@nestjs/jwt';
import type { UserResponseDto } from '../../users/dto/user-response.dto.js';
import type { UsersService } from '../../users/users.service.js';
import { Public } from '../decorators/public.decorator.js';
import { AuthGuard } from './auth.guard.js';

class PrivateController {
  closed() {}

  @Public()
  open() {}
}

@Public()
class PublicController {
  any() {}
}

const USER: UserResponseDto = {
  id: '5f0c3d1e-8a3b-4c55-9d52-7d1f3f0a1111',
  name: 'Ana',
  email: 'ana@example.com',
  createdAt: new Date('2026-12-10T12:00:00.000Z'),
  updatedAt: new Date('2026-12-10T12:00:00.000Z'),
};

function makeContext(
  headers: Record<string, string> = {},
  handler: () => void = PrivateController.prototype.closed,
  controller: object = PrivateController,
) {
  const request: { headers: Record<string, string>; user?: UserResponseDto } = {
    headers,
  };
  const context = {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
}

describe('AuthGuard', () => {
  const jwt = { verifyAsync: vi.fn() };
  const users = { findById: vi.fn() };
  const guard = new AuthGuard(
    jwt as unknown as JwtService,
    users as unknown as UsersService,
    new Reflector(),
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lets a @Public() route through without a token', async () => {
    const { context } = makeContext({}, PrivateController.prototype.open);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(jwt.verifyAsync).not.toHaveBeenCalled();
  });

  it('lets every route of a @Public() controller through', async () => {
    const { context } = makeContext(
      {},
      PublicController.prototype.any,
      PublicController,
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('rejects a request without the Authorization header', async () => {
    const { context } = makeContext();

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Missing token'),
    );
  });

  it('rejects an Authorization header that is not Bearer', async () => {
    const { context } = makeContext({ authorization: 'Basic abc' });

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Missing token'),
    );
    expect(jwt.verifyAsync).not.toHaveBeenCalled();
  });

  it('rejects an invalid or expired token', async () => {
    jwt.verifyAsync.mockRejectedValue(new Error('jwt expired'));
    const { context } = makeContext({ authorization: 'Bearer bad-token' });

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Invalid token'),
    );
  });

  it('rejects a valid token whose user was deleted', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: USER.id });
    users.findById.mockRejectedValue(new NotFoundException('User not found'));
    const { context } = makeContext({ authorization: 'Bearer good-token' });

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Invalid token'),
    );
  });

  it('does not hide unexpected errors behind a 401', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: USER.id });
    users.findById.mockRejectedValue(new Error('database down'));
    const { context } = makeContext({ authorization: 'Bearer good-token' });

    await expect(guard.canActivate(context)).rejects.toThrow('database down');
  });

  it('attaches the user to the request for a valid token', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: USER.id });
    users.findById.mockResolvedValue(USER);
    const { context, request } = makeContext({
      authorization: 'Bearer good-token',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(jwt.verifyAsync).toHaveBeenCalledWith('good-token');
    expect(users.findById).toHaveBeenCalledWith(USER.id);
    expect(request.user).toEqual(USER);
  });
});
