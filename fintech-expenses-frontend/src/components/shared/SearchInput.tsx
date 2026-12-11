import { useState } from 'react';
import { Input } from '@/components/shared/Input';

interface SearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SearchInput({
  label,
  placeholder,
  value,
  onChange,
  className,
}: SearchInputProps) {
  const [draft, setDraft] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  if (lastValue !== value) {
    setLastValue(value);
    if (value === '') setDraft('');
  }

  return (
    <Input
      type="search"
      label={label}
      hideLabel
      placeholder={placeholder}
      className={className}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(event.target.value);
      }}
    />
  );
}
