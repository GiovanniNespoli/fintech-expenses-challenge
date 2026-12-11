import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto } from './login.dto.js';

describe('LoginDto', () => {
  it('trims and lowercases the email before validating it', async () => {
    const dto = plainToInstance(LoginDto, {
      email: ' ANA@Example.com ',
      password: 'senha-segura-1',
    });

    expect(dto.email).toBe('ana@example.com');
    expect(await validate(dto)).toEqual([]);
  });

  it('accepts a short password so a wrong one answers 401, not 400', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'ana@example.com',
      password: '123',
    });

    expect(await validate(dto)).toEqual([]);
  });

  it('rejects an invalid email and an empty password', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'not-an-email',
      password: '',
    });

    const errors = await validate(dto);

    expect(errors.map((e) => e.property)).toEqual(['email', 'password']);
  });

  it('rejects a password longer than 72 characters', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'ana@example.com',
      password: 'a'.repeat(73),
    });

    const errors = await validate(dto);

    expect(errors.map((e) => e.property)).toEqual(['password']);
  });
});
