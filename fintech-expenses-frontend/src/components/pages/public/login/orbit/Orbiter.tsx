import type { ReactNode } from 'react';
import { cn } from 'cn';

interface OrbiterProps {
  className: string;
  delay: number;
  children: ReactNode;
}

export function Orbiter({ className, delay, children }: OrbiterProps) {
  return (
    <div
      style={{ transitionDelay: `${delay}s` }}
      className={cn(
        'absolute top-1/2 left-1/2 translate-x-(--center-x) translate-y-(--center-y) transition-[--orbit-x,--orbit-y,translate] glide [--orbit-x:var(--radius-x)] [--orbit-y:var(--radius-y)]',
        className,
      )}
    >
      <div className="orbit-x">
        <div className="orbit-y">{children}</div>
      </div>
    </div>
  );
}
