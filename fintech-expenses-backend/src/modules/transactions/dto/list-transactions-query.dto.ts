import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsUUID,
  Validate,
} from 'class-validator';
import { ListQueryDto } from '../../../common/pagination/list-query.dto.js';
import {
  EndDateNotBeforeStartDate,
  IsDateOnly,
} from '../../../common/validation/date-only.js';
import { TransactionType } from '../../../generated/prisma/enums.js';

export class ListTransactionsQueryDto extends ListQueryDto {
  @ApiPropertyOptional({ enum: TransactionType, enumName: 'TransactionType' })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? [value] : value,
  )
  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    maxItems: 50,
    description: 'Repetir o parâmetro: ?categoryIds=a&categoryIds=b.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsUUID('all', { each: true })
  categoryIds?: string[];

  @ApiPropertyOptional({
    format: 'date',
    example: '2026-12-01',
    description: 'Início inclusivo do período.',
  })
  @IsOptional()
  @IsDateOnly()
  startDate?: string;

  @ApiPropertyOptional({
    format: 'date',
    example: '2026-12-31',
    description: 'Fim inclusivo; não pode ser antes de startDate.',
  })
  @IsOptional()
  @IsDateOnly()
  @Validate(EndDateNotBeforeStartDate)
  endDate?: string;
}
