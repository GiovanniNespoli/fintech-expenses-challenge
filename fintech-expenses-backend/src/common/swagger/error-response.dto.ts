import { ApiProperty } from '@nestjs/swagger';
import { ErrorCode } from '../errors/error-codes.js';

export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode!: number;

  @ApiProperty({ example: 'Not Found' })
  error!: string;

  @ApiProperty({
    enum: Object.values(ErrorCode),
    example: ErrorCode.NOT_FOUND,
    description: 'Código estável para o cliente decidir a reação.',
  })
  code!: string;

  @ApiProperty({ example: 'Category not found' })
  message!: string;

  @ApiProperty({
    type: [String],
    nullable: true,
    example: null,
    description: 'Um erro por campo quando o código é VALIDATION_ERROR.',
  })
  details!: string[] | null;

  @ApiProperty({ example: '/categories/3f0c5d1e-8a54-4c1b-9a52-7a1f6c2d9b10' })
  path!: string;

  @ApiProperty({ format: 'date-time' })
  timestamp!: string;
}
