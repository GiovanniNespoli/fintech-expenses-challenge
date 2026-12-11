import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiDataResponse,
  ApiErrorResponses,
} from '../../common/swagger/api-responses.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { UserResponseDto } from '../users/dto/user-response.dto.js';
import { DashboardService } from './dashboard.service.js';
import { DashboardQueryDto } from './dto/dashboard-query.dto.js';
import { DashboardResponseDto } from './dto/dashboard-response.dto.js';
import { ExpensesByCategoryResponseDto } from './dto/expenses-by-category-response.dto.js';

@ApiTags('Dashboard')
@ApiBearerAuth()
@ApiErrorResponses(401)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @ApiOperation({
    summary: 'Saldo, totais do período e top 3 categorias de saída',
    description: 'Sem período, usa o mês corrente (America/Sao_Paulo).',
  })
  @ApiDataResponse(DashboardResponseDto)
  @ApiErrorResponses(400)
  @Get()
  getDashboard(
    @CurrentUser() user: UserResponseDto,
    @Query() query: DashboardQueryDto,
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboard(user.id, query);
  }

  @ApiOperation({
    summary: 'Total de saídas de cada categoria no período',
    description:
      'Só categorias com saída. Sem período, usa o mês corrente (America/Sao_Paulo).',
  })
  @ApiDataResponse(ExpensesByCategoryResponseDto)
  @ApiErrorResponses(400)
  @Get('expenses-by-category')
  getExpensesByCategory(
    @CurrentUser() user: UserResponseDto,
    @Query() query: DashboardQueryDto,
  ): Promise<ExpensesByCategoryResponseDto> {
    return this.dashboardService.getExpensesByCategory(user.id, query);
  }
}
