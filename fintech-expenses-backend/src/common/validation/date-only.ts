import { applyDecorators } from '@nestjs/common';
import {
  IsDateString,
  Matches,
  ValidatorConstraint,
  type ValidationArguments,
  type ValidatorConstraintInterface,
} from 'class-validator';

export function IsDateOnly(): PropertyDecorator {
  return applyDecorators(
    Matches(/^\d{4}-\d{2}-\d{2}$/, {
      message: '$property must be a date in the format YYYY-MM-DD',
    }),
    IsDateString({ strict: true }),
  );
}

@ValidatorConstraint({ name: 'endDateNotBeforeStartDate', async: false })
export class EndDateNotBeforeStartDate implements ValidatorConstraintInterface {
  validate(endDate: unknown, args: ValidationArguments): boolean {
    const { startDate } = args.object as { startDate?: unknown };
    if (typeof endDate !== 'string' || typeof startDate !== 'string') {
      return true;
    }
    return endDate >= startDate;
  }

  defaultMessage(): string {
    return 'endDate must not be before startDate';
  }
}
