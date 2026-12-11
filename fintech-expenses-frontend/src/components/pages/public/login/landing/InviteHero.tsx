import * as m from 'motion/react-m';
import { useMotionDelays } from '@/hooks/useMotionDelays';
import { fade } from '@/lib/motion';

export function InviteHero() {
  const delays = useMotionDelays();

  return (
    <m.main
      initial={{ opacity: 0, y: -12 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { ...fade, delay: delays.invite },
      }}
      exit={{ opacity: 0, y: -12, transition: fade }}
      className="absolute inset-x-5 bottom-[calc(50%-54px)] flex flex-col items-center gap-4 text-center max-md:[@media(min-height:600px)_and_(max-height:799px)]:bottom-[calc(50%+30px)] max-md:[@media(max-height:599px)]:bottom-[calc(50%-62px)] md:bottom-[calc(50%-104px)] md:gap-5"
    >
      <p className="eyebrow leading-3 text-muted-foreground max-md:text-[10px]">
        Teck Soluções · Finanças
      </p>
      <h1 className="font-heading text-[clamp(54px,10vw,80px)] [font-feature-settings:'liga'] leading-[0.95] tracking-[-1px] italic md:tracking-[-1.5px]">
        Suas finanças
        <br />
        em órbita.
      </h1>
      <p className="max-w-75 text-[15px] leading-normal text-muted-foreground md:hidden">
        Entradas e saídas por categoria e o saldo da equipe em um só lugar.
      </p>
      <p className="w-105 leading-normal text-muted-foreground max-md:hidden">
        Registre entradas e saídas por categoria e acompanhe o saldo da equipe
        em um só lugar, sem planilhas.
      </p>
    </m.main>
  );
}
