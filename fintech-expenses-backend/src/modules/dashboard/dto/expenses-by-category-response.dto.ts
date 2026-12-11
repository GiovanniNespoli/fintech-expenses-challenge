import { ApiProperty } from '@nestjs/swagger';
import {
  DashboardPeriodDto,
  ExpenseCategoryDto,
} from './dashboard-response.dto.js';

export class ExpensesByCategoryResponseDto {
  @ApiProperty({ type: DashboardPeriodDto, description: 'Período aplicado.' })
  period!: DashboardPeriodDto;

  @ApiProperty({
    type: [ExpenseCategoryDto],
    description:
      'Todas as categorias com saída no período, da maior para a menor.',
  })
  categories!: ExpenseCategoryDto[];
}
