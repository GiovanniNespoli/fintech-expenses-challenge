import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTransactionDto } from './create-transaction.dto.js';
import { UpdateTransactionDto } from './update-transaction.dto.js';

const OPTIONS = { whitelist: true, forbidNonWhitelisted: true };
const CATEGORY_ID = '7a1e2b3c-4d5e-4f60-8a7b-9c0d1e2f3a4b';

const VALID = {
  description: 'Almoço',
  amount: 19.99,
  type: 'EXPENSE',
  date: '2026-12-10',
  categoryId: CATEGORY_ID,
};

async function errorsOf(plain: object): Promise<string[]> {
  const dto = plainToInstance(CreateTransactionDto, plain);
  return (await validate(dto, OPTIONS)).map((e) => e.property);
}

describe('CreateTransactionDto', () => {
  it('accepts a valid transaction and trims the description', async () => {
    const dto = plainToInstance(CreateTransactionDto, {
      ...VALID,
      description: '  Almoço ',
    });

    expect(dto.description).toBe('Almoço');
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it.each([-10, 0, 10.123, 1e-7, 0.004, 1e10, 99999999999])(
    'rejects the amount %s without throwing',
    async (amount) => {
      expect(await errorsOf({ ...VALID, amount })).toEqual(['amount']);
    },
  );

  it.each([0.01, 19.99, 100, 9999999999.99])(
    'accepts the amount %s',
    async (amount) => {
      expect(await errorsOf({ ...VALID, amount })).toEqual([]);
    },
  );

  it('rejects an amount sent as text', async () => {
    expect(await errorsOf({ ...VALID, amount: '10' })).toEqual(['amount']);
  });

  it('rejects an unknown type, including lower case', async () => {
    expect(await errorsOf({ ...VALID, type: 'income' })).toEqual(['type']);
    expect(await errorsOf({ ...VALID, type: 'TRANSFER' })).toEqual(['type']);
  });

  it('rejects impossible and non plain dates', async () => {
    expect(await errorsOf({ ...VALID, date: '2026-02-30' })).toEqual(['date']);
    expect(await errorsOf({ ...VALID, date: '2026-12-10T10:00:00Z' })).toEqual([
      'date',
    ]);
  });

  it('rejects a category id that is not a UUID', async () => {
    expect(await errorsOf({ ...VALID, categoryId: '123' })).toEqual([
      'categoryId',
    ]);
  });

  it('rejects fields outside the contract, like userId', async () => {
    expect(await errorsOf({ ...VALID, userId: 'outro' })).toEqual(['userId']);
  });
});

describe('UpdateTransactionDto', () => {
  it('accepts an empty body and a partial one', async () => {
    for (const plain of [{}, { amount: 10 }, { type: 'INCOME' }]) {
      const dto = plainToInstance(UpdateTransactionDto, plain);
      expect(await validate(dto, OPTIONS)).toEqual([]);
    }
  });

  it('rejects null instead of letting it reach the database', async () => {
    const dto = plainToInstance(UpdateTransactionDto, { amount: null });

    expect((await validate(dto, OPTIONS)).map((e) => e.property)).toEqual([
      'amount',
    ]);
  });

  it('still validates the amount rules on a partial update', async () => {
    const dto = plainToInstance(UpdateTransactionDto, { amount: -5 });

    expect((await validate(dto, OPTIONS)).map((e) => e.property)).toEqual([
      'amount',
    ]);
  });
});
