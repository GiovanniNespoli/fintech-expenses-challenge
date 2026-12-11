import { type Type, applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { STATUS_CODES } from 'node:http';
import { PaginationMeta } from '../pagination/paginated.js';
import { ErrorResponseDto } from './error-response.dto.js';

interface DataResponseOptions {
  status?: number;
  isArray?: boolean;
}

export function ApiDataResponse(
  model: Type,
  { status = 200, isArray = false }: DataResponseOptions = {},
) {
  const item = { $ref: getSchemaPath(model) };
  return applyDecorators(
    ApiExtraModels(model),
    ApiResponse({
      status,
      description: STATUS_CODES[status],
      schema: {
        required: ['data'],
        properties: { data: isArray ? { type: 'array', items: item } : item },
      },
    }),
  );
}

export function ApiPaginatedResponse(model: Type) {
  return applyDecorators(
    ApiExtraModels(model, PaginationMeta),
    ApiResponse({
      status: 200,
      description: STATUS_CODES[200],
      schema: {
        required: ['data', 'meta'],
        properties: {
          data: { type: 'array', items: { $ref: getSchemaPath(model) } },
          meta: { $ref: getSchemaPath(PaginationMeta) },
        },
      },
    }),
  );
}

export function ApiErrorResponses(...statuses: number[]) {
  return applyDecorators(
    ...statuses.map((status) =>
      ApiResponse({
        status,
        description: STATUS_CODES[status],
        type: ErrorResponseDto,
      }),
    ),
  );
}
