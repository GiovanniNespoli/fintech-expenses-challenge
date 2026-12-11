import type { Prisma } from '../../generated/prisma/client.js';

/**
 * Filtro "contém", sem diferenciar maiúsculas. O Prisma não escapa os curingas
 * do LIKE, então sem isto uma busca por `%` ou `_` traria todas as linhas.
 */
export function containsText(search: string) {
  return {
    contains: search.replace(/[\\%_]/g, '\\$&'),
    mode: 'insensitive',
  } satisfies Prisma.StringFilter;
}
