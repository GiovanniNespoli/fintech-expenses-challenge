import {
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';

export function getToday() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getCurrentMonth() {
  return format(new Date(), 'yyyy-MM');
}

export function getRecentMonths(count: number) {
  const firstDay = startOfMonth(new Date());
  return Array.from({ length: count }, (_, index) =>
    format(subMonths(firstDay, index), 'yyyy-MM'),
  );
}

export function getGreeting() {
  const now = new Date();
  const hour = now.getHours();
  const weekday = format(now, 'EEEE', { locale: ptBR }).split('-')[0];
  const day = format(now, "d 'de' MMMM", { locale: ptBR });
  const date = `${weekday}, ${day}`;

  if (hour >= 5 && hour < 12) return { date, text: 'Bom dia' };
  if (hour >= 12 && hour < 18) return { date, text: 'Boa tarde' };
  return { date, text: 'Boa noite' };
}

export function getMonthPeriod(month: string) {
  const first = parseISO(`${month}-01`);
  return {
    startDate: format(first, 'yyyy-MM-dd'),
    endDate: format(endOfMonth(first), 'yyyy-MM-dd'),
  };
}
