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
