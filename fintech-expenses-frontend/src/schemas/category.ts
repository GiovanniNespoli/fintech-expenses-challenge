import { z } from 'zod';

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome.')
    .max(80, 'Use no máximo 80 caracteres.'),
  description: z.string().trim().max(255, 'Use no máximo 255 caracteres.'),
});

export type CategoryValues = z.infer<typeof categorySchema>;
