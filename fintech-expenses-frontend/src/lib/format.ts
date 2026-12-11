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
