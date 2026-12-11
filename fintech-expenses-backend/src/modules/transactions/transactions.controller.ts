import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type { Paginated } from '../../common/pagination/paginated.js';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiDataResponse,
  ApiErrorResponses,
  ApiPaginatedResponse,
} from '../../common/swagger/api-responses.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { UserResponseDto } from '../users/dto/user-response.dto.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto.js';
import { TransactionResponseDto } from './dto/transaction-response.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';
import { TransactionsService } from './transactions.service.js';

@ApiTags('Transactions')
@ApiBearerAuth()
@ApiErrorResponses(401)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @ApiOperation({ summary: 'Cria uma transação' })
  @ApiDataResponse(TransactionResponseDto, { status: 201 })
  @ApiErrorResponses(400, 404)
  @Post()
  create(
    @CurrentUser() user: UserResponseDto,
    @Body() dto: CreateTransactionDto,
  ): Promise<TransactionResponseDto> {
    return this.transactionsService.create(user.id, dto);
  }

  @ApiOperation({
    summary: 'Lista as transações com paginação e filtros',
    description:
      'Mais recentes primeiro. Período inclusivo e filtros opcionais por tipo, categorias e trecho da descrição, combinados com AND.',
  })
  @ApiPaginatedResponse(TransactionResponseDto)
  @ApiErrorResponses(400)
  @Get()
  findAll(
    @CurrentUser() user: UserResponseDto,
    @Query() query: ListTransactionsQueryDto,
  ): Promise<Paginated<TransactionResponseDto>> {
    return this.transactionsService.findAll(user.id, query);
  }

  @ApiOperation({ summary: 'Busca uma transação' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiDataResponse(TransactionResponseDto)
  @ApiErrorResponses(400, 404)
  @Get(':id')
  findOne(
    @CurrentUser() user: UserResponseDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TransactionResponseDto> {
    return this.transactionsService.findOne(user.id, id);
  }

  @ApiOperation({ summary: 'Atualiza parcialmente uma transação' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiDataResponse(TransactionResponseDto)
  @ApiErrorResponses(400, 404)
  @Patch(':id')
  update(
    @CurrentUser() user: UserResponseDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTransactionDto,
  ): Promise<TransactionResponseDto> {
    return this.transactionsService.update(user.id, id, dto);
  }

  @ApiOperation({ summary: 'Exclui uma transação' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Transação excluída.' })
  @ApiErrorResponses(400, 404)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: UserResponseDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.transactionsService.remove(user.id, id);
  }
}
