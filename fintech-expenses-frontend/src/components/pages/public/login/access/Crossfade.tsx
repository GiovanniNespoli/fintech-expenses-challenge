import type { ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { quick } from '@/lib/motion';

interface CrossfadeProps {
  id: string;
  className?: string;
  children: ReactNode;
}

export function Crossfade({ id, className, children }: CrossfadeProps) {
  return (
    <AnimatePresence initial={false} mode="wait">
      <m.div
        key={id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={quick}
        className={className}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}
