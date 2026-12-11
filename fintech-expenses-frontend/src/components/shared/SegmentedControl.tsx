import { cn } from 'cn';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface SegmentedControlProps<T extends string> {
  /** Nome do grupo. Fica visível, a menos que `hideLabel` seja usado. */
  label: string;
  hideLabel?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  disabled,
  className,
}: SegmentedControlProps<T>) {
  function handleChange(next: string) {
    // Clicar na opção ativa devolve '': sempre deve haver uma marcada.
    const option = options.find((item) => item.value === next);
    if (option) onChange(option.value);
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {!hideLabel && (
        <span aria-hidden className="text-[13px] leading-4 font-medium">
          {label}
        </span>
      )}
      <ToggleGroup
        type="single"
        aria-label={label}
        value={value}
        onValueChange={handleChange}
        disabled={disabled}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
