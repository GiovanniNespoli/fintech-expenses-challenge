import { cn } from 'cn';
import * as m from 'motion/react-m';
import { TeckWordmark } from '@/components/shared/TeckWordmark';
import type { AuthStage } from '@/hooks/useAuthStage';
import { useMotionDelays } from '@/hooks/useMotionDelays';
import { morph } from '@/lib/motion';

export function LandingHeader({ stage }: { stage: AuthStage }) {
  const delays = useMotionDelays();
  const isAuth = stage === 'auth';
  const transition = {
    layout: { ...morph, delay: isAuth ? 0 : delays.leave },
  };

  return (
    <header
      className={cn(
        'absolute inset-x-0 top-0 transition-opacity duration-420',
        isAuth && 'max-md:opacity-40',
      )}
    >
      <TeckWordmark className="absolute top-4 left-5 leading-8 max-md:text-[22px] md:top-7 md:left-12 md:leading-10" />
      <m.p
        layout="position"
        layoutDependency={stage}
        transition={transition}
        className={cn(
          'absolute top-4 right-5 eyebrow leading-8 text-muted-foreground max-md:text-[10px] md:top-7 md:right-12 md:leading-10',
          isAuth && 'md:max-xl:right-6',
        )}
      >
        <span className="md:hidden">Despesas · 2026</span>
        <span className="max-md:hidden">
          Plataforma interna de despesas · 2026
        </span>
      </m.p>
      <m.div
        layout
        layoutDependency={stage}
        transition={transition}
        className={cn(
          'absolute inset-x-5 top-15 h-px bg-border-strong md:inset-x-12 md:top-20',
          isAuth &&
            'md:right-6 md:left-[calc(var(--panel)+24px)] xl:right-12 xl:left-[calc(var(--panel)+64px)]',
        )}
      />
    </header>
  );
}
