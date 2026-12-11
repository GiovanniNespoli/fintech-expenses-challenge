import type { ReactNode } from 'react';

interface ChartHeadingProps {
  title: string;
  caption: string;
  children?: ReactNode;
}

export function ChartHeading({ title, caption, children }: ChartHeadingProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-border-strong pb-4 md:flex-row md:items-start md:justify-between md:pb-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="font-heading text-2xl leading-[1.3] md:text-[26px]">
          {title}
        </h2>
        <p className="text-xs text-muted-foreground md:text-[13px]">
          {caption}
        </p>
      </div>
      {children}
    </div>
  );
}
