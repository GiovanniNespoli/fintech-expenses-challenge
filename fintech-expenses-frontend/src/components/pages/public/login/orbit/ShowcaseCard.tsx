import { cn } from 'cn';
import { Orbiter } from '@/components/pages/public/login/orbit/Orbiter';
import {
  SHOWCASE_STATS,
  SHOWCASE_TOP_CATEGORIES,
  type ShowcaseKind,
} from '@/components/pages/public/login/orbit/showcaseData';
import { Stat } from '@/components/shared/Stat';
import type { AuthStage } from '@/hooks/useAuthStage';
import { useMotionDelays } from '@/hooks/useMotionDelays';
import { formatCurrency } from '@/lib/format';

const SIZES: Record<ShowcaseKind, string> = {
  saldo: 'w-63 md:w-68',
  entrada: 'w-[calc(50vw-28px)] md:w-68',
  saida: 'w-[calc(50vw-28px)] md:w-68',
  top3: 'w-68 max-md:scale-80',
};

const ANGLES: Record<ShowcaseKind, string> = {
  saldo: '[--orbit-at:0.736] md:[--orbit-at:0.611]',
  entrada: '[--orbit-at:0.986] md:[--orbit-at:0.861]',
  top3: '[--orbit-at:0.236] md:[--orbit-at:0.111]',
  saida: '[--orbit-at:0.486] md:[--orbit-at:0.361]',
};

interface ShowcaseCardProps {
  kind: ShowcaseKind;
  index: number;
  stage: AuthStage;
}

export function ShowcaseCard({ kind, index, stage }: ShowcaseCardProps) {
  const delays = useMotionDelays();
  const isAuth = stage === 'auth';
  const start = isAuth ? delays.cards : delays.leave;
  const isExtra = kind === 'entrada' || kind === 'saida';

  return (
    <Orbiter className={ANGLES[kind]} delay={start + index * delays.cardStep}>
      <div
        className={cn(
          'absolute -translate-1/2 bg-card p-5 transition-[scale,opacity] glide',
          SIZES[kind],
          isAuth ? 'md:scale-85' : 'md:[@media(max-height:899px)]:scale-85',
          isAuth &&
            isExtra &&
            'md:max-xl:opacity-0 md:[@media(max-height:719px)]:opacity-0',
        )}
      >
        {kind === 'top3' ? <TopCategories /> : <StatContent kind={kind} />}
      </div>
    </Orbiter>
  );
}

function StatContent({ kind }: { kind: Exclude<ShowcaseKind, 'top3'> }) {
  const { tone, value, label, caption, compact } = SHOWCASE_STATS[kind];

  return (
    <Stat
      tone={tone}
      value={value}
      valueClassName={
        kind === 'saldo' ? 'max-md:text-[34px]' : 'max-md:text-[26px]'
      }
      label={<Responsive compact={compact.label} full={label} />}
      caption={<Responsive compact={compact.caption} full={caption} />}
    />
  );
}

function Responsive({ compact, full }: { compact: string; full: string }) {
  return (
    <>
      <span className="md:hidden">{compact}</span>
      <span className="max-md:hidden">{full}</span>
    </>
  );
}

function TopCategories() {
  return (
    <div className="flex flex-col gap-3">
      <div className="h-px bg-border-strong" />
      <p className="eyebrow leading-3.25 text-muted-foreground">
        Top 3 categorias de saída
      </p>
      {SHOWCASE_TOP_CATEGORIES.map(({ name, total, share }, index) => (
        <div key={name} className="flex flex-col gap-2">
          <p className="flex items-baseline gap-2 text-[13px] leading-5.75">
            <span className="font-heading text-xl text-secondary italic">
              0{index + 1}
            </span>
            <span className="flex-1">{name}</span>
            <span className="font-medium">
              {formatCurrency(total, { hideCents: true })}
            </span>
          </p>
          <div className="h-0.75 bg-muted">
            <div className="h-full bg-secondary" style={{ width: share }} />
          </div>
        </div>
      ))}
    </div>
  );
}
