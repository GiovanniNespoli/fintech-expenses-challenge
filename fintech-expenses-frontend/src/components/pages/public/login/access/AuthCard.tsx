import { type PointerEvent, useEffect, useEffectEvent, useRef } from 'react';
import { cn } from 'cn';
import {
  animate,
  AnimatePresence,
  type PanInfo,
  useDragControls,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import * as m from 'motion/react-m';
import { Link, useNavigate } from 'react-router';
import { AuthPanel } from '@/components/pages/public/login/access/AuthPanel';
import { Button } from '@/components/ui/button';
import type { AuthChange, AuthMode, AuthStage } from '@/hooks/ui/useAuthStage';
import { useMediaQuery } from '@/hooks/ui/useMediaQuery';
import { useMotionDelays } from '@/hooks/ui/useMotionDelays';
import { fade, morph, quick, resize } from '@/lib/motion';

const SHAPES: Record<AuthStage, string> = {
  invite:
    'absolute inset-x-5 top-[calc(50%+70px)] h-10.25 bg-secondary max-md:[@media(min-height:600px)_and_(max-height:799px)]:top-[calc(50%-14px)] max-md:[@media(max-height:599px)]:top-[calc(50%+78px)] md:right-auto md:left-[calc(50%-78px)] md:top-[calc(50%+148px)] md:w-39',
  auth: 'relative shrink-0 border-t border-border-strong bg-card shadow-modal md:absolute md:inset-y-0 md:left-0 md:w-(--panel) md:border-t-0 md:border-r md:shadow-none',
};

interface AuthCardProps {
  stage: AuthStage;
  mode: AuthMode;
  change: AuthChange;
}

export function AuthCard({ stage, mode, change }: AuthCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const dragControls = useDragControls();
  const dragY = useMotionValue(0);
  const delays = useMotionDelays();
  const isReduced = useReducedMotion();
  const navigate = useNavigate();
  const isAuth = stage === 'auth';
  const isSheet = isAuth && !isDesktop;
  const topRadius = isAuth ? (isDesktop ? 0 : 4) : 2;
  const bottomRadius = isAuth ? 0 : 2;

  const stageDelay = isAuth ? 0 : delays.leave;
  const layoutTransition =
    change === 'mode' ? resize : { ...morph, delay: stageDelay };

  const moveFocus = useEffectEvent(() => {
    if (!isAuth) {
      ctaRef.current?.focus({ preventScroll: true });
      return;
    }

    const panel = cardRef.current?.querySelector('main');
    if (!panel || panel.contains(document.activeElement)) return;

    panel
      .querySelector<HTMLElement>(isDesktop ? 'input[name="email"]' : 'h1')
      ?.focus({ preventScroll: true });
  });

  const focusDelay = isReduced ? 0 : (morph.duration + stageDelay) * 1000;

  useEffect(() => {
    if (change !== 'stage') return;

    const timeout = setTimeout(() => moveFocus(), focusDelay);
    return () => clearTimeout(timeout);
  }, [stage, change, focusDelay]);

  function handleDragEnd(_: unknown, { offset, velocity }: PanInfo) {
    if (offset.y <= 120 && velocity.y <= 500) return;
    animate(dragY, 0, { ...morph, delay: delays.leave });
    void navigate('/');
  }

  return (
    <m.div
      ref={cardRef}
      layout
      layoutId="auth-card"
      className={cn(
        'pointer-events-auto transition-[background-color] duration-420',
        !isAuth && 'motion-safe:delay-170',
        SHAPES[stage],
      )}
      style={{
        y: dragY,
        borderTopLeftRadius: topRadius,
        borderTopRightRadius: topRadius,
        borderBottomLeftRadius: bottomRadius,
        borderBottomRightRadius: bottomRadius,
      }}
      transition={{ layout: layoutTransition }}
      drag={isSheet ? 'y' : false}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.8 }}
      dragTransition={{ bounceStiffness: 400, bounceDamping: 40 }}
      onDragEnd={handleDragEnd}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {isAuth ? (
          <m.div
            key="panel"
            layout="position"
            className="md:h-full"
            exit={{ opacity: 0, transition: quick }}
            transition={{ layout: layoutTransition }}
          >
            <AuthPanel
              mode={mode}
              onDragStart={(event: PointerEvent) =>
                isSheet && dragControls.start(event)
              }
            />
          </m.div>
        ) : (
          <m.div
            key="cta"
            layout="position"
            className="size-full"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { ...fade, delay: delays.invite },
            }}
            exit={{ opacity: 0, transition: quick }}
            transition={{ layout: layoutTransition }}
          >
            <Button asChild variant="secondary" className="size-full">
              <Link ref={ctaRef} to="/login">
                Começar agora <span aria-hidden>→</span>
              </Link>
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
}
