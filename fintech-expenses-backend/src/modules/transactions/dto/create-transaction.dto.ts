import { ApiProperty } from '@nestjs/swagger';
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
  @ApiProperty({ example: 'Compras do mês', maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description!: string;

  @ApiProperty({
    type: Number,
    example: 312.45,
    minimum: 0.01,
    maximum: 9999999999.99,
    description: 'Positivo, com no máximo 2 casas. O sinal vem do tipo.',
  })
  @IsNumber()
  @IsPositive()
  @Max(9999999999.99)
  @Validate(TwoDecimalPlaces)
  amount!: number;

  @ApiProperty({ enum: TransactionType, enumName: 'TransactionType' })
  @IsEnum(TransactionType)
  type!: TransactionType;

  @ApiProperty({ format: 'date', example: '2026-12-03' })
  @IsDateOnly()
  date!: string;

  @ApiProperty({
    format: 'uuid',
    description: 'Categoria do próprio usuário; de outro usuário dá 404.',
  })
  @IsUUID()
  categoryId!: string;
}
