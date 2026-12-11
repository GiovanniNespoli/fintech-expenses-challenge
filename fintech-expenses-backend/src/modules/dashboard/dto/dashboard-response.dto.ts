import { ApiProperty } from '@nestjs/swagger';

export class DashboardPeriodDto {
  @ApiProperty({ format: 'date', example: '2026-12-01' })
  startDate!: string;

  @ApiProperty({ format: 'date', example: '2026-12-31' })
  endDate!: string;
}

export class ExpenseCategoryDto {
  @ApiProperty({ format: 'uuid' })
  categoryId!: string;

  @ApiProperty({ example: 'Moradia' })
  name!: string;

  @ApiProperty({ example: '2220.90' })
  total!: string;
}

export class TopExpenseCategoryDto extends ExpenseCategoryDto {
  @ApiProperty({
    example: 44,
    description:
      'Porcentagem inteira do total de saídas do período; 0 sem saídas.',
  })
  share!: number;
}

export class DashboardResponseDto {
  @ApiProperty({
    type: DashboardPeriodDto,
    description: 'Período aplicado em entradas, saídas e top 3.',
  })
  period!: DashboardPeriodDto;

  @ApiProperty({
    example: '4143.40',
    description:
      'Entradas menos saídas de todo o histórico; pode ser negativo.',
  })
  balance!: string;

  @ApiProperty({ example: '6050.50', description: 'Entradas do período.' })
  income!: string;

  @ApiProperty({
    example: 3,
    description: 'Quantidade de transações de entrada no período.',
  })
  incomeCount!: number;

  @ApiProperty({ example: '3552.40', description: 'Saídas do período.' })
  expense!: string;

  @ApiProperty({
    example: 27,
    description: 'Quantidade de transações de saída no período.',
  })
  expenseCount!: number;

  @ApiProperty({
    example: 87,
    description:
      'Porcentagem inteira do total de saídas que o top 3 representa; 0 sem saídas.',
  })
  topExpenseShare!: number;

  @ApiProperty({
    type: [TopExpenseCategoryDto],
    description: 'Até 3 categorias com mais saídas no período.',
  })
  topExpenseCategories!: TopExpenseCategoryDto[];
}
