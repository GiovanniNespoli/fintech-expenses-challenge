import { formatCurrency } from '@/lib/format';

export const SHOWCASE_STATS = {
  saldo: {
    tone: 'balance',
    value: formatCurrency('12480.35'),
    label: 'Saldo atual',
    caption: 'Acumulado de todas as transações',
    compact: {
      label: 'Saldo atual',
      caption: 'Acumulado de todas as transações',
    },
  },
  entrada: {
    tone: 'income',
    value: `+ ${formatCurrency('4200.00')}`,
    label: 'Receita de cliente · 10/12',
    caption: 'Entrada · Projeto Atlas',
    compact: { label: 'Entrada · 10/12', caption: 'Receita de cliente' },
  },
  saida: {
    tone: 'expense',
    value: `− ${formatCurrency('89.90')}`,
    label: 'Alimentação · 09/12',
    caption: 'Saída · Almoço com cliente',
    compact: { label: 'Saída · 09/12', caption: 'Alimentação' },
  },
} as const;

export const SHOWCASE_TOP_CATEGORIES = [
  { name: 'Moradia', total: '2100.00', share: '90%' },
  { name: 'Alimentação', total: '1380.00', share: '60%' },
  { name: 'Transporte', total: '642.00', share: '28%' },
] as const;

export type ShowcaseKind = keyof typeof SHOWCASE_STATS | 'top3';
