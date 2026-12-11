import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DashboardQueryDto } from './dashboard-query.dto.js';

const OPTIONS = { whitelist: true, forbidNonWhitelisted: true };

async function errorsOf(plain: object): Promise<string[]> {
  const dto = plainToInstance(DashboardQueryDto, plain);
  return (await validate(dto, OPTIONS)).map((e) => e.property);
}

describe('DashboardQueryDto', () => {
  it('accepts no dates, so the current month applies', async () => {
    expect(await errorsOf({})).toEqual([]);
  });

  it('accepts both dates, including a single day', async () => {
    expect(
      await errorsOf({ startDate: '2026-12-01', endDate: '2026-12-31' }),
    ).toEqual([]);
    expect(
      await errorsOf({ startDate: '2026-12-10', endDate: '2026-12-10' }),
    ).toEqual([]);
  });

  it('rejects only one of the dates', async () => {
    expect(await errorsOf({ startDate: '2026-12-01' })).toEqual(['startDate']);
    expect(await errorsOf({ endDate: '2026-12-31' })).toEqual(['endDate']);
  });

  it('rejects an end date before the start date', async () => {
    expect(
      await errorsOf({ startDate: '2026-12-10', endDate: '2026-12-01' }),
    ).toEqual(['endDate']);
  });

  it('rejects invalid and empty dates', async () => {
    expect(
      await errorsOf({ startDate: '2026-02-30', endDate: '2026-03-01' }),
    ).toEqual(['startDate']);
    expect((await errorsOf({ startDate: '', endDate: '' })).sort()).toEqual([
      'endDate',
      'startDate',
    ]);
  });

  it('rejects fields outside the contract', async () => {
    expect(await errorsOf({ userId: 'outro' })).toEqual(['userId']);
  });
});
