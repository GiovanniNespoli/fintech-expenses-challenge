import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Mercado' })
  name!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Compras de supermercado',
  })
  description!: string | null;

  @ApiProperty({
    example: 18,
    description: 'Transações da categoria em todo o histórico.',
  })
  transactionCount!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
