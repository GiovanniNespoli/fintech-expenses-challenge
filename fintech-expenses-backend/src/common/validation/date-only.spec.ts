import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { IsOptional, Validate, validate } from 'class-validator';
import { EndDateNotBeforeStartDate, IsDateOnly } from './date-only.js';

class DateDto {
  @IsDateOnly()
  date!: string;
}

class RangeDto {
  @IsOptional()
  @IsDateOnly()
  startDate?: string;

  @IsOptional()
  @IsDateOnly()
  @Validate(EndDateNotBeforeStartDate)
  endDate?: string;
}

async function errorsOf<T extends object>(
  cls: new () => T,
  plain: object,
): Promise<string[]> {
  const errors = await validate(plainToInstance(cls, plain));
  return errors.map((e) => e.property);
}

describe('IsDateOnly', () => {
  it('accepts a plain calendar date', async () => {
    expect(await errorsOf(DateDto, { date: '2026-12-10' })).toEqual([]);
  });

  it.each([
    '2026-02-30',
    '2026-13-01',
    '2026-12-10T10:00:00Z',
    '2026-12-10T00:00:00.000Z',
    '10/12/2026',
    '',
  ])('rejects %s', async (date) => {
    expect(await errorsOf(DateDto, { date })).toEqual(['date']);
  });

  it('rejects values that are not strings', async () => {
    expect(await errorsOf(DateDto, { date: 20261210 })).toEqual(['date']);
    expect(await errorsOf(DateDto, {})).toEqual(['date']);
  });
});

describe('EndDateNotBeforeStartDate', () => {
  it('accepts an end date equal to or after the start date', async () => {
    expect(
      await errorsOf(RangeDto, {
        startDate: '2026-12-01',
        endDate: '2026-12-01',
      }),
    ).toEqual([]);
    expect(
      await errorsOf(RangeDto, {
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
    ).toEqual([]);
  });

  it('rejects an end date before the start date', async () => {
    expect(
      await errorsOf(RangeDto, {
        startDate: '2026-12-10',
        endDate: '2026-12-09',
      }),
    ).toEqual(['endDate']);
  });

  it('allows an open range', async () => {
    expect(await errorsOf(RangeDto, { startDate: '2026-12-10' })).toEqual([]);
    expect(await errorsOf(RangeDto, { endDate: '2026-12-10' })).toEqual([]);
  });
});
