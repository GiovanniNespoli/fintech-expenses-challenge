import { type Ref, useId } from 'react';
import { Field, type FieldProps } from '@/components/shared/Field';
import {
  Select as BaseSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SelectOption {
  /** Não pode ser vazio: para "Todas", use um valor como `all`. */
  value: string;
  label: string;
}

interface SelectProps extends FieldProps {
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** No React Hook Form, use com `Controller` e espalhe o `field`. */
export function Select({
  label,
  hideLabel,
  error,
  className,
  options,
  value,
  onChange,
  onBlur,
  name,
  placeholder = 'Selecione',
  disabled,
  ref,
}: SelectProps) {
  const id = useId();

  return (
    <Field
      id={id}
      label={label}
      hideLabel={hideLabel}
      error={error}
      className={className}
    >
      <BaseSelect
        name={name}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          ref={ref}
          onBlur={onBlur}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </BaseSelect>
    </Field>
  );
}
