import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListTransactionsQueryDto } from './list-transactions-query.dto.js';

const OPTIONS = { whitelist: true, forbidNonWhitelisted: true };
const CATEGORY_ID = '7a1e2b3c-4d5e-4f60-8a7b-9c0d1e2f3a4b';

async function errorsOf(plain: object): Promise<string[]> {
  const dto = plainToInstance(ListTransactionsQueryDto, plain);
  return (await validate(dto, OPTIONS)).map((e) => e.property);
}

describe('ListTransactionsQueryDto', () => {
  it('defaults to page 1 and limit 10', async () => {
    const dto = plainToInstance(ListTransactionsQueryDto, {});

    expect(dto.page).toBe(1);
    expect(dto.limit).toBe(10);
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it('turns the query strings into numbers', async () => {
    const dto = plainToInstance(ListTransactionsQueryDto, {
      page: '2',
      limit: '25',
    });

    expect(dto.page).toBe(2);
    expect(dto.limit).toBe(25);
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it.each([
    { page: '0' },
    { page: '-1' },
    { page: '1.5' },
    { page: 'abc' },
    { page: '100001' },
    { limit: '0' },
    { limit: '101' },
    { limit: 'abc' },
  ])('rejects the pagination %j', async (query) => {
    expect((await errorsOf(query)).length).toBeGreaterThan(0);
  });

  it('accepts the filters and an inclusive period', async () => {
    expect(
      await errorsOf({
        type: 'INCOME',
        categoryId: CATEGORY_ID,
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
    ).toEqual([]);
  });

  it('rejects an invalid type, category id and date', async () => {
    expect(await errorsOf({ type: 'income' })).toEqual(['type']);
    expect(await errorsOf({ categoryId: 'abc' })).toEqual(['categoryId']);
    expect(await errorsOf({ startDate: '2026-02-30' })).toEqual(['startDate']);
  });

  it('rejects an end date before the start date', async () => {
    expect(
      await errorsOf({ startDate: '2026-12-10', endDate: '2026-12-09' }),
    ).toEqual(['endDate']);
  });

  it('allows an open period with only one of the dates', async () => {
    expect(await errorsOf({ startDate: '2026-12-10' })).toEqual([]);
    expect(await errorsOf({ endDate: '2026-12-10' })).toEqual([]);
  });

  it('rejects a filter sent empty, like ?type=', async () => {
    expect(await errorsOf({ type: '' })).toEqual(['type']);
  });
});
