import * as m from 'motion/react-m';
import { useMotionDelays } from '@/hooks/ui/useMotionDelays';
import { fade } from '@/lib/motion';

const STEPS = [
  { compact: 'Registre', full: 'Registre entradas e saídas' },
  { compact: 'Organize', full: 'Organize por categoria' },
  { compact: 'Acompanhe', full: 'Acompanhe o saldo do período' },
];

export function LandingFooter() {
  const delays = useMotionDelays();

  return (
    <m.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { ...fade, delay: delays.invite } }}
      exit={{ opacity: 0, transition: fade }}
      className="absolute inset-x-5 bottom-0 flex h-12 items-start justify-between border-t pt-3 text-xs md:inset-x-12 md:h-18.5 md:items-baseline md:pt-4"
    >
      <ol className="flex gap-3.5 md:gap-10">
        {STEPS.map(({ compact, full }, index) => (
          <li key={compact} className="flex items-baseline gap-1.25 md:gap-2">
            <span className="font-heading text-base text-secondary italic md:text-lg">
              0{index + 1}
            </span>
            <span className="md:hidden">{compact}</span>
            <span className="max-md:hidden">{full}</span>
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground max-lg:hidden">
        © 2026 Teck Soluções
      </p>
    </m.footer>
  );
}
