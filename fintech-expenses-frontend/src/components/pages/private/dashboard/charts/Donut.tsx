import { useId } from 'react';

const GAP = 0.8;

interface DonutProps {
  slices: { id: string; value: number; className: string }[];
  value: string;
  caption: string;
}

export function Donut({ slices, value, caption }: DonutProps) {
  const maskId = useId();
  const total = slices.reduce((sum, slice) => sum + slice.value, 0) || 1;
  const arcs = slices.map((slice, index) => {
    const before = slices
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.value, 0);

    return {
      ...slice,
      start: (before / total) * 100,
      length: Math.max((slice.value / total) * 100 - GAP, 0),
    };
  });

  return (
    <div className="relative mx-auto size-37.5 md:size-44">
      <svg aria-hidden viewBox="0 0 100 100" className="size-full -rotate-90">
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="100"
        >
          <circle
            cx="50"
            cy="50"
            r="41"
            pathLength={100}
            fill="none"
            stroke="white"
            strokeWidth="20"
            strokeDasharray="100 100"
            className="draw"
          />
        </mask>
        <g mask={`url(#${maskId})`} fill="none" strokeWidth="18">
          {arcs.map(({ id, start, length, className }) => (
            <circle
              key={id}
              cx="50"
              cy="50"
              r="41"
              pathLength={100}
              strokeDasharray={`${length} ${100 - length}`}
              strokeDashoffset={-(start + GAP / 2)}
              className={className}
            />
          ))}
        </g>
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center text-[10px] text-muted-foreground md:text-[11px]">
        <span className="font-heading text-3xl leading-[1.3] text-foreground italic md:text-4xl md:leading-[1.3]">
          {value}
        </span>
        {caption}
      </p>
    </div>
  );
}
