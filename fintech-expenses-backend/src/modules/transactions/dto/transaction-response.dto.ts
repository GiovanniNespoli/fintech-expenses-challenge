import type { TransactionType } from '../../../generated/prisma/enums.js';

export interface TransactionResponseDto {
  id: string;
  description: string;
  amount: string;
  type: TransactionType;
  date: string;
  category: { id: string; name: string };
  createdAt: Date;
  updatedAt: Date;
}
