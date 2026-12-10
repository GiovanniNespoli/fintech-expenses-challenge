import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { UserResponseDto } from '../../users/dto/user-response.dto.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UserResponseDto =>
    context.switchToHttp().getRequest<Request & { user: UserResponseDto }>()
      .user,
);
