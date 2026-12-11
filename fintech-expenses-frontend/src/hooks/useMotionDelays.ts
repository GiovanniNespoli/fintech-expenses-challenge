import { useReducedMotion } from 'motion/react';
import { DELAYS } from '@/lib/motion';

const NO_DELAYS: typeof DELAYS = {
  leave: 0,
  cards: 0,
  cardStep: 0,
  content: 0,
  contentStep: 0,
  phrase: 0,
  invite: 0,
};

export function useMotionDelays() {
  return useReducedMotion() ? NO_DELAYS : DELAYS;
}
