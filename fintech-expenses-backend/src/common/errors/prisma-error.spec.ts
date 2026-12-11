import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { translatePrismaError } from './prisma-error.js';

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('boom', {
    code,
    clientVersion: '7.10.1',
  });
}

const MAP = {
  P2002: () => new ConflictException('duplicated'),
  P2025: () => new NotFoundException('missing'),
};

describe('translatePrismaError', () => {
  it('turns a mapped Prisma code into the mapped exception', () => {
    expect(translatePrismaError(prismaError('P2002'), MAP)).toBeInstanceOf(
      ConflictException,
    );
    expect(translatePrismaError(prismaError('P2025'), MAP)).toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns the original error for an unmapped Prisma code', () => {
    const error = prismaError('P2003');

    expect(translatePrismaError(error, MAP)).toBe(error);
  });

  it('returns the original error when it is not a Prisma error', () => {
    const error = new Error('boom');

    expect(translatePrismaError(error, MAP)).toBe(error);
  });
});
