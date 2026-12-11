import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiDataResponse,
  ApiErrorResponses,
} from '../../common/swagger/api-responses.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiBearerAuth()
@ApiErrorResponses(401)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Devolve o usuário autenticado' })
  @ApiDataResponse(UserResponseDto)
  @Get('me')
  findMe(@CurrentUser() user: UserResponseDto): UserResponseDto {
    return user;
  }

  @ApiOperation({ summary: 'Atualiza nome e/ou e-mail do usuário autenticado' })
  @ApiDataResponse(UserResponseDto)
  @ApiErrorResponses(400, 409)
  @Patch('me')
  updateMe(
    @CurrentUser() user: UserResponseDto,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.update(user.id, dto);
  }

  @ApiOperation({
    summary: 'Exclui o usuário autenticado, com suas categorias e transações',
  })
  @ApiNoContentResponse({ description: 'Usuário excluído.' })
  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMe(@CurrentUser() user: UserResponseDto): Promise<void> {
    return this.usersService.remove(user.id);
  }
}
