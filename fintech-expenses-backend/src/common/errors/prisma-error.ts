import type { HttpException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

export type PrismaErrorMap = Readonly<Record<string, () => HttpException>>;

export function translatePrismaError(
  error: unknown,
  map: PrismaErrorMap,
): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return map[error.code]?.() ?? error;
  }
  return error;
}
