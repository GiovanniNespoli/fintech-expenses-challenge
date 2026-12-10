import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto.js';
import { UpdateUserDto } from './update-user.dto.js';

describe('user DTOs', () => {
  it('trims and lowercases the email before validating it on create', async () => {
    const dto = plainToInstance(CreateUserDto, {
      name: 'Ana',
      email: ' ANA@Example.com ',
      password: 'senha-segura-1',
    });

    expect(dto.email).toBe('ana@example.com');
    expect(await validate(dto)).toEqual([]);
  });

  it('applies the same email normalization on update', async () => {
    const dto = plainToInstance(UpdateUserDto, { email: ' Bia@Example.com ' });

    expect(dto.email).toBe('bia@example.com');
    expect(await validate(dto)).toEqual([]);
  });

  it('still rejects an invalid email', async () => {
    const dto = plainToInstance(CreateUserDto, {
      name: 'Ana',
      email: 'not-an-email',
      password: 'senha-segura-1',
    });

    const errors = await validate(dto);

    expect(errors.map((e) => e.property)).toEqual(['email']);
  });
});
