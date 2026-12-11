import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '../../../generated/prisma/enums.js';

export class TransactionCategoryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Mercado' })
  name!: string;
}

export class TransactionResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Compras do mês' })
  description!: string;

  @ApiProperty({
    example: '312.45',
    description: 'Texto com 2 casas decimais, sempre positivo.',
  })
  amount!: string;

  @ApiProperty({ enum: TransactionType, enumName: 'TransactionType' })
  type!: TransactionType;

  @ApiProperty({ format: 'date', example: '2026-12-03' })
  date!: string;

  @ApiProperty({ type: TransactionCategoryDto })
  category!: TransactionCategoryDto;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
