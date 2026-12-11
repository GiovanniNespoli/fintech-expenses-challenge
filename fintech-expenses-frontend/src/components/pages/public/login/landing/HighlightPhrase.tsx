import * as m from 'motion/react-m';
import { useMotionDelays } from '@/hooks/ui/useMotionDelays';
import { fade, quick } from '@/lib/motion';

export function HighlightPhrase() {
  const delays = useMotionDelays();

  return (
    <m.div
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { ...fade, delay: delays.phrase } }}
      exit={{ opacity: 0, transition: quick }}
      className="absolute top-30 left-[calc(var(--panel)+24px)] w-[calc(100vw-var(--panel)-48px)] max-md:hidden xl:left-[calc(var(--panel)+64px)] xl:w-auto xl:whitespace-nowrap"
    >
      <p className="font-heading text-[clamp(48px,6.5vw,64px)] leading-[0.95] tracking-[-1px] italic">
        Cada centavo
        <br />
        no lugar certo.
      </p>
      <p className="mt-3 text-sm text-muted-foreground">
        Entradas, saídas e categorias. Só o que importa.
      </p>
    </m.div>
  );
}
