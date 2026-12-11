import { useId } from 'react';
import { cn } from 'cn';
import { ChevronDownIcon } from 'lucide-react';
import { Field } from '@/components/shared/form/Field';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { controlClassName } from '@/components/ui/input';

interface MultiSelectProps {
  label: string;
  hideLabel?: boolean;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
}

export function MultiSelect({
  label,
  hideLabel,
  placeholder,
  options,
  value,
  onChange,
  className,
}: MultiSelectProps) {
  const id = useId();
  const selected = options.filter((option) => value.includes(option.value));

  function getSummary() {
    if (selected.length === 0) return placeholder;
    if (selected.length === 1) return selected[0].label;
    return `${selected.length} selecionadas`;
  }

  function toggle(option: string, isChecked: boolean) {
    onChange(
      isChecked ? [...value, option] : value.filter((item) => item !== option),
    );
  }

  return (
    <Field id={id} label={label} hideLabel={hideLabel} className={className}>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          id={id}
          aria-label={`${label}: ${getSummary()}`}
          className={cn(
            controlClassName,
            'group flex items-center justify-between gap-2 text-left',
          )}
        >
          <span className="truncate">{getSummary()}</span>
          <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-300 ease-smooth group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.value}
              checked={value.includes(option.value)}
              onCheckedChange={(isChecked) => toggle(option.value, isChecked)}
              onSelect={(event) => event.preventDefault()}
            >
              {option.label}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </Field>
  );
}
