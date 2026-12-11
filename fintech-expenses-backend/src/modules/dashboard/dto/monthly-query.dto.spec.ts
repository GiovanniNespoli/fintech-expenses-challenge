import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MonthlyQueryDto } from './monthly-query.dto.js';

const OPTIONS = { whitelist: true, forbidNonWhitelisted: true };

describe('MonthlyQueryDto', () => {
  it('defaults to 6 months', async () => {
    const dto = plainToInstance(MonthlyQueryDto, {});

    expect(dto.months).toBe(6);
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it.each(['1', '12'])(
    'accepts %s and turns it into a number',
    async (months) => {
      const dto = plainToInstance(MonthlyQueryDto, { months });

      expect(dto.months).toBe(Number(months));
      expect(await validate(dto, OPTIONS)).toEqual([]);
    },
  );

  it.each(['0', '13', '1.5', 'abc', ''])(
    'rejects months=%j',
    async (months) => {
      const dto = plainToInstance(MonthlyQueryDto, { months });

      expect((await validate(dto, OPTIONS)).map((e) => e.property)).toEqual([
        'months',
      ]);
    },
  );
});
