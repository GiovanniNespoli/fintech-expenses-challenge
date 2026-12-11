import type { TransactionType } from '@/interfaces/transaction';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const roundCurrency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

export function formatCurrency(
  value: string,
  { hideCents = false }: { hideCents?: boolean } = {},
) {
  return (hideCents ? roundCurrency : currency).format(Number(value));
}

export function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const initials = words.length > 1 ? [words[0], words.at(-1)] : words;

  return initials
    .map((word) => Array.from(word ?? '')[0])
    .join('')
    .toUpperCase();
}

const compact = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const SIGNS: Record<TransactionType, string> = { INCOME: '+', EXPENSE: '−' };

export function formatSignedCurrency(value: string, type: TransactionType) {
  return `${SIGNS[type]} ${formatCurrency(value)}`;
}

export function formatCompact(value: number) {
  return compact.format(value);
}

export function formatDay(date: string) {
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

const MONTH_FORMATS = {
  name: new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' }),
  short: new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' }),
  full: new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
} as const;

export function formatMonth(month: string, style: keyof typeof MONTH_FORMATS) {
  const text = MONTH_FORMATS[style]
    .format(new Date(`${month}-01T00:00:00Z`))
    .replace('.', '');
  return style === 'name' ? text : text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatCount(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function parseAmount(text: string) {
  const compact = text.replace(/\s/g, '');
  const normalized = compact.includes(',')
    ? compact.replace(/\./g, '').replace(',', '.')
    : /^\d{1,3}(\.\d{3})+$/.test(compact)
      ? compact.replace(/\./g, '')
      : compact;

  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : NaN;
}

const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MAX_AMOUNT_DIGITS = 12;

export function maskAmount(text: string) {
  const digits = text.replace(/\D/g, '').replace(/^0+/, '');
  if (digits === '') return '';
  return decimal.format(Number(digits.slice(0, MAX_AMOUNT_DIGITS)) / 100);
}
