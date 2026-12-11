import { cn } from 'cn';
import { Orbiter } from '@/components/pages/public/login/orbit/Orbiter';
import type { AuthStage } from '@/hooks/ui/useAuthStage';
import { useMotionDelays } from '@/hooks/ui/useMotionDelays';

const PHRASES = [
  {
    lines: ['Cada centavo', 'no lugar certo.'],
    angle: '[--orbit-at:0.486]',
    className: 'text-3xl leading-[1.05] italic',
  },
  {
    lines: ['Entradas, saídas', 'e categorias.', 'Só o que importa.'],
    angle: '[--orbit-at:0.986]',
    className: 'text-right text-2xl leading-[1.1]',
  },
];

export function ShowcasePhrases({ stage }: { stage: AuthStage }) {
  const delays = useMotionDelays();
  const isAuth = stage === 'auth';

  return PHRASES.map(({ lines, angle, className }) => (
    <Orbiter
      key={angle}
      className={angle}
      delay={isAuth ? delays.cards : delays.leave}
    >
      <p
        style={{ transitionDelay: `${isAuth ? 0 : delays.invite}s` }}
        className={cn(
          'absolute -translate-1/2 font-heading whitespace-nowrap transition-opacity duration-250 ease-smooth max-md:invisible',
          className,
          isAuth && 'opacity-0',
        )}
      >
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
    </Orbiter>
  ));
}
