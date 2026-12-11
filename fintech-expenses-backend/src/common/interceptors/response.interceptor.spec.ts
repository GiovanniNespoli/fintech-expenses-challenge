import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { Paginated } from '../pagination/paginated.js';
import { ResponseInterceptor } from './response.interceptor.js';

describe('ResponseInterceptor', () => {
  const interceptor = new ResponseInterceptor();
  const context = {} as ExecutionContext;

  function run(body: unknown): Promise<unknown> {
    const next: CallHandler = { handle: () => of(body) };
    return lastValueFrom(interceptor.intercept(context, next));
  }

  it('envolve o corpo em { data }', async () => {
    await expect(run({ id: '1', name: 'Ana' })).resolves.toEqual({
      data: { id: '1', name: 'Ana' },
    });
  });

  it('repassa o Paginated sem envelope duplo', async () => {
    const meta = { page: 1, limit: 10, total: 1, totalPages: 1 };
    const body = new Paginated([{ id: '1' }], meta);

    const result = await run(body);

    expect(result).toBe(body);
    expect(result).toEqual({ data: [{ id: '1' }], meta });
  });

  it('repassa o undefined, para o 204 sair sem corpo', async () => {
    await expect(run(undefined)).resolves.toBeUndefined();
  });
});
