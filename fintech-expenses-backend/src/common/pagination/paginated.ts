export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Resultado de uma listagem paginada. O `ResponseInterceptor` reconhece a
 * classe por `instanceof` e devolve `{ data, meta }` sem envelope duplo.
 */
export class Paginated<T> {
  constructor(
    readonly data: T[],
    readonly meta: PaginationMeta,
  ) {}
}
