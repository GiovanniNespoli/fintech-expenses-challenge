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

  it('defaults CORS_ORIGINS to the local frontend', () => {
    expect(validate(validEnv).CORS_ORIGINS).toBe('http://localhost:5173');
  });

  it('accepts more than one origin in CORS_ORIGINS', () => {
    const CORS_ORIGINS = 'http://localhost:5173,https://app.example.com';
    expect(validate({ ...validEnv, CORS_ORIGINS }).CORS_ORIGINS).toBe(
      CORS_ORIGINS,
    );
  });

  it.each(['*', 'http://localhost:5173/'])(
    'rejects CORS_ORIGINS "%s"',
    (CORS_ORIGINS) => {
      expect(() => validate({ ...validEnv, CORS_ORIGINS })).toThrow(
        /CORS_ORIGINS/,
      );
    },
  );
});
