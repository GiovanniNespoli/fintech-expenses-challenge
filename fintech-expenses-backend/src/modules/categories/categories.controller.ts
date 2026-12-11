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
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ListQueryDto } from '../../common/pagination/list-query.dto.js';
import type { Paginated } from '../../common/pagination/paginated.js';
import {
  ApiDataResponse,
  ApiErrorResponses,
  ApiPaginatedResponse,
} from '../../common/swagger/api-responses.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { UserResponseDto } from '../users/dto/user-response.dto.js';
import { CategoriesService } from './categories.service.js';
import { CategoryResponseDto } from './dto/category-response.dto.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@ApiTags('Categories')
@ApiBearerAuth()
@ApiErrorResponses(401)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiOperation({ summary: 'Cria uma categoria' })
  @ApiDataResponse(CategoryResponseDto, { status: 201 })
  @ApiErrorResponses(400, 409)
  @Post()
  create(
    @CurrentUser() user: UserResponseDto,
    @Body() dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.create(user.id, dto);
  }

  @ApiOperation({
    summary: 'Lista as categorias com paginação e busca',
    description: 'Ordenadas por nome. A busca é por trecho do nome.',
  })
  @ApiPaginatedResponse(CategoryResponseDto)
  @ApiErrorResponses(400)
  @Get()
  findAll(
    @CurrentUser() user: UserResponseDto,
    @Query() query: ListQueryDto,
  ): Promise<Paginated<CategoryResponseDto>> {
    return this.categoriesService.findAll(user.id, query);
  }

  @ApiOperation({ summary: 'Busca uma categoria' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiDataResponse(CategoryResponseDto)
  @ApiErrorResponses(400, 404)
  @Get(':id')
  findOne(
    @CurrentUser() user: UserResponseDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.findOne(user.id, id);
  }

  @ApiOperation({ summary: 'Atualiza parcialmente uma categoria' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiDataResponse(CategoryResponseDto)
  @ApiErrorResponses(400, 404, 409)
  @Patch(':id')
  update(
    @CurrentUser() user: UserResponseDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.update(user.id, id, dto);
  }

  @ApiOperation({
    summary: 'Exclui uma categoria',
    description: 'Com transações vinculadas, devolve 409.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Categoria excluída.' })
  @ApiErrorResponses(400, 404, 409)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: UserResponseDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.categoriesService.remove(user.id, id);
  }
}
