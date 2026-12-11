import { useEffect, useState } from 'react';
import { Input } from '@/components/shared/form/Input';

const DEBOUNCE_MS = 300;
const MAX_LENGTH = 100;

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

  useEffect(() => {
    if (draft.trim() === value) return;
    const timer = setTimeout(() => onChange(draft), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, value, onChange]);

  return (
    <Input
      type="search"
      label={label}
      hideLabel
      placeholder={placeholder}
      maxLength={MAX_LENGTH}
      className={className}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
    />
  );
}
