import { cn } from 'cn';
import { Orbiter } from '@/components/pages/public/login/orbit/Orbiter';
import type { AuthStage } from '@/hooks/ui/useAuthStage';
import { useMotionDelays } from '@/hooks/ui/useMotionDelays';

const SIZES =
  '[--inner-x:180px] [--inner-y:125px] [--outer-x:290px] [--outer-y:210px] md:[--inner-x:320px] md:[--inner-y:220px] md:[--outer-x:520px] md:[--outer-y:350px] md:[@media(max-height:719px)]:[--inner-y:180px] md:[@media(max-height:719px)]:[--outer-y:220px] md:[@media(min-height:720px)_and_(max-height:820px)]:[--inner-y:200px] md:[@media(min-height:720px)_and_(max-height:820px)]:[--outer-y:260px]';

const POSITIONS: Record<AuthStage, string> = {
  invite:
    '[--center-x:0px] [--center-y:0px] [--shrink-x:1] [--shrink-y:1] md:[--center-y:20px]',
  auth: 'max-md:opacity-40 [--center-x:0px] [--center-y:0px] [--shrink-x:1] [--shrink-y:1] md:[--center-x:calc(var(--panel)/2)] md:[--center-y:calc(20px+8.3dvh)] md:[--shrink-x:0.83] md:[--shrink-y:0.72] md:[@media(max-height:719px)]:[--center-y:calc(20px+16dvh)] md:[@media(min-height:720px)_and_(max-height:820px)]:[--center-y:calc(20px+13dvh)]',
};

const RING =
  'absolute top-1/2 left-1/2 translate-x-[calc(var(--center-x)-50%)] translate-y-[calc(var(--center-y)-50%)] scale-x-(--shrink-x) scale-y-(--shrink-y) rounded-[50%] border transition-[translate,scale] glide';

const INNER_TRACK =
  '[--radius-x:calc(var(--inner-x)*var(--shrink-x))] [--radius-y:calc(var(--inner-y)*var(--shrink-y))]';

const OUTER_TRACK =
  'md:[--radius-x:calc(var(--outer-x)*var(--shrink-x))] md:[--radius-y:calc(var(--outer-y)*var(--shrink-y))]';

const DOT = 'absolute -translate-1/2 rounded-full';

export function Orbit({ stage }: { stage: AuthStage }) {
  const delays = useMotionDelays();
  const delay = stage === 'auth' ? 0 : delays.leave;
  const style = { transitionDelay: `${delay}s` };

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 transition-opacity glide',
        SIZES,
        POSITIONS[stage],
      )}
    >
      <div
        style={style}
        className={cn(
          RING,
          'h-[calc(var(--outer-y)*2)] w-[calc(var(--outer-x)*2)]',
        )}
      />
      <div
        style={style}
        className={cn(
          RING,
          'h-[calc(var(--inner-y)*2)] w-[calc(var(--inner-x)*2)]',
        )}
      />
      <Orbiter
        delay={delay}
        className={cn(
          INNER_TRACK,
          '[--orbit-at:0.417] [--orbit-period:45s] max-md:hidden',
        )}
      >
        <span className={cn(DOT, 'size-2 bg-primary')} />
      </Orbiter>
      <Orbiter
        delay={delay}
        className={cn(
          INNER_TRACK,
          OUTER_TRACK,
          '[--orbit-at:0.556] [--orbit-period:60s] md:[--orbit-at:0.736] md:[--orbit-period:90s]',
        )}
      >
        <span className={cn(DOT, 'size-3 bg-secondary md:size-3.5')} />
      </Orbiter>
    </div>
  );
}
