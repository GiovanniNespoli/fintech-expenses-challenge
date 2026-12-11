import { type ChangeEvent, type ComponentProps, useId } from 'react';
import { Field, type FieldProps } from '@/components/shared/form/Field';
import { Input as BaseInput } from '@/components/ui/input';

type InputProps = FieldProps &
  Omit<ComponentProps<'input'>, 'className'> & {
    mask?: (text: string) => string;
  };

export function Input({
  id,
  label,
  hideLabel,
  error,
  className,
  mask,
  onChange,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (mask) event.target.value = mask(event.target.value);
    onChange?.(event);
  }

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
        onChange={handleChange}
      />
    </Field>
  );
}
