import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Validate,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
} from 'class-validator';
import { IsDateOnly } from '../../../common/validation/date-only.js';
import { TransactionType } from '../../../generated/prisma/enums.js';

@ValidatorConstraint({ name: 'twoDecimalPlaces', async: false })
class TwoDecimalPlaces implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return (
      typeof value === 'number' &&
      Number.isFinite(value) &&
      Math.round(value * 100) / 100 === value
    );
  }

  defaultMessage(): string {
    return '$property must have at most 2 decimal places';
  }
}

export class CreateTransactionDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description!: string;

  @IsNumber()
  @IsPositive()
  @Max(9999999999.99)
  @Validate(TwoDecimalPlaces)
  amount!: number;

  @IsEnum(TransactionType)
  type!: TransactionType;

  @IsDateOnly()
  date!: string;

  @IsUUID()
  categoryId!: string;
}
