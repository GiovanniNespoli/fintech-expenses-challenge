import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCategoryDto } from './create-category.dto.js';
import { UpdateCategoryDto } from './update-category.dto.js';

const OPTIONS = { whitelist: true, forbidNonWhitelisted: true };

describe('CreateCategoryDto', () => {
  it('trims the name and the description', async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      name: '  Mercado ',
      description: '  Compras do mês ',
    });

    expect(dto.name).toBe('Mercado');
    expect(dto.description).toBe('Compras do mês');
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it('turns an empty description into null', async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      name: 'Mercado',
      description: '   ',
    });

    expect(dto.description).toBeNull();
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it('rejects a blank name and a name longer than 80 characters', async () => {
    const blank = plainToInstance(CreateCategoryDto, { name: '   ' });
    const long = plainToInstance(CreateCategoryDto, { name: 'a'.repeat(81) });

    expect((await validate(blank, OPTIONS)).map((e) => e.property)).toEqual([
      'name',
    ]);
    expect((await validate(long, OPTIONS)).map((e) => e.property)).toEqual([
      'name',
    ]);
  });

  it('rejects fields outside the contract, like userId', async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      name: 'Mercado',
      userId: 'outro-usuario',
    });

    expect((await validate(dto, OPTIONS)).map((e) => e.property)).toEqual([
      'userId',
    ]);
  });
});

describe('UpdateCategoryDto', () => {
  it('accepts an empty body', async () => {
    const dto = plainToInstance(UpdateCategoryDto, {});

    expect(await validate(dto, OPTIONS)).toEqual([]);
  });

  it('rejects name: null instead of letting it reach the database', async () => {
    const dto = plainToInstance(UpdateCategoryDto, { name: null });

    expect((await validate(dto, OPTIONS)).map((e) => e.property)).toEqual([
      'name',
    ]);
  });

  it('accepts description: null to clear the field', async () => {
    const dto = plainToInstance(UpdateCategoryDto, { description: null });

    expect(dto.description).toBeNull();
    expect(await validate(dto, OPTIONS)).toEqual([]);
  });
});
