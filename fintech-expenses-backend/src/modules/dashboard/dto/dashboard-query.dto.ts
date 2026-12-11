import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  Validate,
  ValidatorConstraint,
  type ValidationArguments,
  type ValidatorConstraintInterface,
} from 'class-validator';
import {
  EndDateNotBeforeStartDate,
  IsDateOnly,
} from '../../../common/validation/date-only.js';

@ValidatorConstraint({ name: 'bothDatesOrNone', async: false })
class BothDatesOrNone implements ValidatorConstraintInterface {
  validate(_value: unknown, args: ValidationArguments): boolean {
    const { startDate, endDate } = args.object as {
      startDate?: unknown;
      endDate?: unknown;
    };
    return (startDate === undefined) === (endDate === undefined);
  }

  defaultMessage(): string {
    return 'startDate and endDate must be sent together';
  }
}

export class DashboardQueryDto {
  @ApiPropertyOptional({
    format: 'date',
    example: '2026-12-01',
    description: 'Enviar junto com endDate. Sem as duas, usa o mês corrente.',
  })
  @IsOptional()
  @IsDateOnly()
  @Validate(BothDatesOrNone)
  startDate?: string;

  @ApiPropertyOptional({
    format: 'date',
    example: '2026-12-31',
    description: 'Enviar junto com startDate; não pode ser antes dela.',
  })
  @IsOptional()
  @IsDateOnly()
  @Validate(BothDatesOrNone)
  @Validate(EndDateNotBeforeStartDate)
  endDate?: string;
}
