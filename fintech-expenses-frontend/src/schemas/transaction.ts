import { z } from 'zod';
import { TRANSACTION_TYPE } from '@/interfaces/transaction';
import { parseAmount } from '@/lib/format';

const MAX_AMOUNT = 9999999999.99;

export const transactionSchema = z.object({
  type: z.enum(TRANSACTION_TYPE),
  description: z
    .string()
    .trim()
    .min(1, 'Informe a descrição.')
    .max(255, 'Use no máximo 255 caracteres.'),
  amount: z
    .string()
    .trim()
    .min(1, 'Informe o valor.')
    .transform(parseAmount)
    .pipe(
      z
        .number('Informe um valor válido, como 1.234,56.')
        .positive('O valor precisa ser maior que zero.')
        .max(MAX_AMOUNT, 'O valor é alto demais.'),
    ),
  date: z.iso.date('Informe a data.'),
  categoryId: z.string().min(1, 'Escolha uma categoria.'),
});

export type TransactionFormValues = z.input<typeof transactionSchema>;
export type TransactionBody = z.output<typeof transactionSchema>;
