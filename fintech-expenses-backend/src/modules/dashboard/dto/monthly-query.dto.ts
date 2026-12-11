import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class MonthlyQueryDto {
  @ApiPropertyOptional({
    type: 'integer',
    default: 6,
    minimum: 1,
    maximum: 12,
    description: 'Quantidade de meses, terminando no mês corrente.',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  months = 6;
}
