import { z } from 'zod';

export const email = z
  .string()
  .trim()
  .min(1, 'Informe seu e-mail.')
  .max(255, 'Use no máximo 255 caracteres.')
  .pipe(z.email('Informe um e-mail válido.'));

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, 'Informe sua senha.')
    .max(72, 'A senha tem no máximo 72 caracteres.'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe seu nome.')
    .max(120, 'Use no máximo 120 caracteres.'),
  email,
  password: z
    .string()
    .min(8, 'Use pelo menos 8 caracteres.')
    .max(72, 'Use no máximo 72 caracteres.'),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
