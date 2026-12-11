import 'reflect-metadata';
import { validate } from './env.validation.js';

const validEnv = {
  DATABASE_URL: 'postgresql://fintech:fintech@localhost:5433/fintech_expenses',
  JWT_SECRET: 'a'.repeat(32),
  JWT_EXPIRES_IN: '1d',
  PORT: '3000',
};

describe('validate env', () => {
  it('accepts a valid env and converts PORT to number', () => {
    expect(validate(validEnv).PORT).toBe(3000);
  });

  it('rejects a JWT_SECRET shorter than 32 characters', () => {
    expect(() => validate({ ...validEnv, JWT_SECRET: 'short' })).toThrow(
      /JWT_SECRET/,
    );
  });

  it('rejects an invalid JWT_EXPIRES_IN', () => {
    expect(() => validate({ ...validEnv, JWT_EXPIRES_IN: 'one day' })).toThrow(
      /JWT_EXPIRES_IN/,
    );
  });

  it('rejects JWT_EXPIRES_IN without a time unit', () => {
    expect(() => validate({ ...validEnv, JWT_EXPIRES_IN: '3600' })).toThrow(
      /JWT_EXPIRES_IN/,
    );
  });

  it('rejects a missing DATABASE_URL', () => {
    const { DATABASE_URL: _, ...env } = validEnv;
    expect(() => validate(env)).toThrow(/DATABASE_URL/);
  });
});
