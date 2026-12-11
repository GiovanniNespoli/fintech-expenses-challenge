import { cn } from 'cn';
import { ShowcaseCard } from '@/components/pages/public/login/orbit/ShowcaseCard';
import { ShowcasePhrases } from '@/components/pages/public/login/orbit/ShowcasePhrases';
import type { AuthStage } from '@/hooks/ui/useAuthStage';

const KINDS = ['saldo', 'entrada', 'top3', 'saida'] as const;

const ORBITS: Record<AuthStage, string> = {
  invite:
    '[--center-x:0px] [--center-y:0px] [--radius-x:calc(50vw+205px)] [--radius-y:262px] [clip-path:inset(60px_0_48px)] max-md:[@media(max-height:799px)]:[--center-y:-95px] max-md:[@media(max-height:799px)]:[clip-path:inset(calc(50%+43px)_0_48px)] max-md:[@media(max-height:599px)]:opacity-0 md:[--center-y:20px] md:[--radius-x:clamp(480px,50vw-160px,520px)] md:[--radius-y:clamp(290px,50dvh-142px,350px)] md:[clip-path:inset(80px_0_74px)]',
  auth: '[--center-x:0px] [--center-y:-20px] [--radius-x:calc(50vw+285px)] [--radius-y:262px] [clip-path:inset(60px_0_0)] max-md:opacity-40 max-md:[@media(max-height:819px)]:opacity-0 md:[--center-x:calc(var(--panel)/2)] md:[--center-y:max(134px,371px+var(--radius-min)-50dvh)] md:[--radius-min:95px] md:[--radius-x:clamp(150px,(100vw-var(--panel))/2-132px,400px)] md:[--radius-y:clamp(var(--radius-min),50dvh-237px,260px)] md:[clip-path:inset(80px_0_0)] xl:[@media(min-height:720px)]:[--radius-min:165px]',
};

export function Showcase({ stage }: { stage: AuthStage }) {
  return (
    <div
      aria-hidden
      className={cn(
        'absolute inset-0 transition-[clip-path,opacity] glide [--orbit-period:90s]',
        ORBITS[stage],
      )}
    >
      {KINDS.map((kind, index) => (
        <ShowcaseCard key={kind} kind={kind} index={index} stage={stage} />
      ))}
      <ShowcasePhrases stage={stage} />
    </div>
  );
}
