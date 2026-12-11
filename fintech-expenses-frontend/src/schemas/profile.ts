import { z } from 'zod';
import { email } from '@/schemas/auth';

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe seu nome.')
    .max(120, 'Use no máximo 120 caracteres.'),
  email,
});

export type ProfileValues = z.infer<typeof profileSchema>;
