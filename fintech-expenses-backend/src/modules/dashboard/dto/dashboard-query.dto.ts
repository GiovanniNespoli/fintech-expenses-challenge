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
  @IsOptional()
  @IsDateOnly()
  @Validate(BothDatesOrNone)
  startDate?: string;

  @IsOptional()
  @IsDateOnly()
  @Validate(BothDatesOrNone)
  @Validate(EndDateNotBeforeStartDate)
  endDate?: string;
}
