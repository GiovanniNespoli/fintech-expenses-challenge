import { ApiProperty } from '@nestjs/swagger';

export class DashboardPeriodDto {
  @ApiProperty({ format: 'date', example: '2026-12-01' })
  startDate!: string;

  @ApiProperty({ format: 'date', example: '2026-12-31' })
  endDate!: string;
}

export class TopExpenseCategoryDto {
  @ApiProperty({ format: 'uuid' })
  categoryId!: string;

  @ApiProperty({ example: 'Moradia' })
  name!: string;

  @ApiProperty({ example: '2220.90' })
  total!: string;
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

  @ApiProperty({ example: '3552.40', description: 'Saídas do período.' })
  expense!: string;

  @ApiProperty({
    type: [TopExpenseCategoryDto],
    description: 'Até 3 categorias com mais saídas no período.',
  })
  topExpenseCategories!: TopExpenseCategoryDto[];
}
