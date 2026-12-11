import { ApiProperty } from '@nestjs/swagger';

export class MonthlySummaryDto {
  @ApiProperty({ example: '2026-12', description: 'Mês no formato YYYY-MM.' })
  month!: string;

  @ApiProperty({ example: '6050.50', description: 'Entradas do mês.' })
  income!: string;

  @ApiProperty({ example: '3552.40', description: 'Saídas do mês.' })
  expense!: string;

  @ApiProperty({
    example: true,
    description: 'Verdadeiro só no mês corrente (America/Sao_Paulo).',
  })
  isCurrent!: boolean;
}
