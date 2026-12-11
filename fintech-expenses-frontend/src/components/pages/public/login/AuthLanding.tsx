import { useEffect } from 'react';
import {
  AnimatePresence,
  domMax,
  LayoutGroup,
  LazyMotion,
  MotionConfig,
} from 'motion/react';
import { useNavigate } from 'react-router';
import { AuthCard } from '@/components/pages/public/login/access/AuthCard';
import { HighlightPhrase } from '@/components/pages/public/login/landing/HighlightPhrase';
import { InviteHero } from '@/components/pages/public/login/landing/InviteHero';
import { LandingFooter } from '@/components/pages/public/login/landing/LandingFooter';
import { LandingHeader } from '@/components/pages/public/login/landing/LandingHeader';
import { Orbit } from '@/components/pages/public/login/orbit/Orbit';
import { Showcase } from '@/components/pages/public/login/orbit/Showcase';
import { useAuthStage } from '@/hooks/ui/useAuthStage';

export function AuthLanding() {
  const { stage, mode, change } = useAuthStage();
  const navigate = useNavigate();
  const isAuth = stage === 'auth';

  useEffect(() => {
    if (!isAuth) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') void navigate('/');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuth, navigate]);

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <div className="relative h-dvh overflow-hidden [--panel:min(560px,55vw)]">
            <Orbit stage={stage} />
            <LandingHeader stage={stage} />
            <Showcase stage={stage} />
            <AnimatePresence initial={false}>
              {!isAuth && <InviteHero key="hero" />}
              {!isAuth && <LandingFooter key="footer" />}
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-end">
              <AnimatePresence initial={false}>
                {isAuth && <HighlightPhrase key="phrase" />}
              </AnimatePresence>
              <AuthCard stage={stage} mode={mode} change={change} />
            </div>
          </div>
        </LayoutGroup>
      </MotionConfig>
    </LazyMotion>
  );
}
