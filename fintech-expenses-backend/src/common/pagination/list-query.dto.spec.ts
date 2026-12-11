import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListQueryDto } from './list-query.dto.js';

const OPTIONS = { whitelist: true, forbidNonWhitelisted: true };

async function errorsOf(plain: object): Promise<string[]> {
  const dto = plainToInstance(ListQueryDto, plain);
  return (await validate(dto, OPTIONS)).map((e) => e.property);
}

describe('ListQueryDto', () => {
  it('defaults to page 1 and limit 10', async () => {
    const dto = plainToInstance(ListQueryDto, {});

    expect(dto).toMatchObject({ page: 1, limit: 10 });
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it('accepts limit 100, used by the category select, and rejects 101', async () => {
    expect(await errorsOf({ limit: '100' })).toEqual([]);
    expect(await errorsOf({ limit: '101' })).toEqual(['limit']);
  });

  it('rejects an empty search and unknown filters', async () => {
    expect(await errorsOf({ search: ' ' })).toEqual(['search']);
    expect(await errorsOf({ type: 'INCOME' })).toEqual(['type']);
  });
});
