import { type Ref, useId, useState } from 'react';
import { cn } from 'cn';
import { format, parseISO } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { ptBR } from 'react-day-picker/locale/pt-BR';
import { Field, type FieldProps } from '@/components/shared/form/Field';
import { Calendar } from '@/components/ui/calendar';
import { controlClassName } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface DatePickerProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

function focusDay(event: Event) {
  if (!(event.currentTarget instanceof HTMLElement)) return;

  const day = event.currentTarget.querySelector<HTMLButtonElement>(
    'td button[tabindex="0"]',
  );
  if (!day) return;

  event.preventDefault();
  day.focus();
}

export function DatePicker({
  label,
  hideLabel,
  error,
  className,
  value,
  onChange,
  onBlur,
  name,
  placeholder = 'dd/mm/aaaa',
  disabled,
  ref,
}: DatePickerProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);

  const selected = value ? parseISO(value) : undefined;
  const formatted = selected && format(selected, 'dd/MM/yyyy');

  function handleSelect(date: Date) {
    onChange(format(date, 'yyyy-MM-dd'));
    setIsOpen(false);
  }

  return (
    <Field
      id={id}
      label={label}
      hideLabel={hideLabel}
      error={error}
      className={className}
    >
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          id={id}
          ref={ref}
          name={name}
          type="button"
          disabled={disabled}
          onBlur={onBlur}
          aria-label={formatted ? `${label}: ${formatted}` : label}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            controlClassName,
            'flex items-center justify-between gap-2 whitespace-nowrap',
            !formatted && 'text-muted-foreground',
          )}
        >
          {formatted ?? placeholder}
          <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent
          align="end"
          collisionPadding={16}
          aria-label={label}
          className="w-auto p-1"
          onOpenAutoFocus={focusDay}
        >
          <Calendar
            mode="single"
            required
            locale={ptBR}
            defaultMonth={selected}
            selected={selected}
            onSelect={handleSelect}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
