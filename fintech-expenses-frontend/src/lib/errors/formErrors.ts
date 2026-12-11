import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import {
  type ErrorMessages,
  getApiError,
  getErrorMessage,
  isClientError,
} from '@/lib/errors/errorMessages';

export function showFormErrors<T extends FieldValues>(
  error: unknown,
  { getValues, setError }: Pick<UseFormReturn<T>, 'getValues' | 'setError'>,
  messages?: ErrorMessages,
) {
  if (!isClientError(error)) return;

  const details = getApiError(error)?.details ?? [];
  const invalidNames = new Set(details.map((detail) => detail.split(' ')[0]));
  const invalidFields = Object.keys(getValues()).filter((name) =>
    invalidNames.has(name),
  ) as Path<T>[];

  if (invalidFields.length === 0) {
    setError('root', { message: getErrorMessage(error, messages) });
    return;
  }

  invalidFields.forEach((name, index) =>
    setError(
      name,
      { message: 'Confira este campo.' },
      { shouldFocus: index === 0 },
    ),
  );
}
