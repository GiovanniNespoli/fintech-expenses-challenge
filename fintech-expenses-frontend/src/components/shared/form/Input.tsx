import { type ComponentProps, useId } from 'react';
import { Field, type FieldProps } from '@/components/shared/form/Field';
import { Input as BaseInput } from '@/components/ui/input';

type InputProps = FieldProps & Omit<ComponentProps<'input'>, 'className'>;

export function Input({
  id,
  label,
  hideLabel,
  error,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field
      id={inputId}
      label={label}
      hideLabel={hideLabel}
      error={error}
      className={className}
    >
      <BaseInput
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
    </Field>
  );
}
