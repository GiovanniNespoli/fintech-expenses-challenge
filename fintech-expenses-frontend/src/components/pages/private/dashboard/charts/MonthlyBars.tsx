import { type CSSProperties, useState } from 'react';
import { ChartTooltip } from '@/components/pages/private/dashboard/charts/ChartTooltip';
import { MonthColumn } from '@/components/pages/private/dashboard/charts/MonthColumn';
import type { MonthlySummary } from '@/interfaces/dashboard';
import { formatCompact } from '@/lib/format';

const GRID_STEPS = 3;
const NICE_STEPS = [1, 2, 3, 5, 10];

function getGridStep(months: MonthlySummary[]) {
  const highest = Math.max(
    1,
    ...months.flatMap(({ income, expense }) => [
      Number(income),
      Number(expense),
    ]),
  );
  const raw = highest / GRID_STEPS;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const nice = NICE_STEPS.find((step) => step * magnitude >= raw) ?? 10;
  return nice * magnitude;
}

export function MonthlyBars({ months }: { months: MonthlySummary[] }) {
  const [hovered, setHovered] = useState({ index: 0, isVisible: false });

  const step = getGridStep(months);
  const max = step * GRID_STEPS;
  const hide = () =>
    setHovered((current) => ({ ...current, isVisible: false }));

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex items-center gap-4 text-xs md:gap-5 md:text-[13px]">
        <LegendItem className="bg-income" label="Entradas" />
        <LegendItem className="bg-expense" label="Saídas" />
        <span className="text-xs text-muted-foreground max-md:hidden">
          Meses anteriores em tom claro
        </span>
      </div>
      <div className="relative h-52.5 md:h-69">
        <div className="absolute inset-x-0 top-7.5 bottom-7.5 left-9 md:top-15 md:bottom-9 md:left-15">
          {Array.from({ length: GRID_STEPS + 1 }, (_, index) => (
            <div
              key={index}
              aria-hidden
              className="absolute inset-x-0 h-px bg-border first:bg-input"
              style={{ bottom: `${(index / GRID_STEPS) * 100}%` }}
            >
              <span className="absolute right-full mr-1 -translate-y-1/2 text-[10px] whitespace-nowrap text-muted-foreground md:mr-3 md:text-[11px]">
                {index === 0 && <span className="max-md:hidden">R$ </span>}
                {formatCompact(step * index)}
              </span>
            </div>
          ))}
          <div
            className="absolute inset-0 flex"
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') hide();
            }}
            onBlur={hide}
          >
            {months.map((month, index) => (
              <MonthColumn
                key={month.month}
                month={month}
                max={max}
                style={{ '--step': index + 4 } as CSSProperties}
                onActivate={() => setHovered({ index, isVisible: true })}
              />
            ))}
          </div>
          <ChartTooltip
            month={months[hovered.index]}
            isVisible={hovered.isVisible}
            center={((hovered.index + 0.5) / months.length) * 100}
            max={max}
          />
        </div>
      </div>
    </div>
  );
}

function LegendItem({
  className,
  label,
}: {
  className: string;
  label: string;
}) {
  return (
    <span className="flex items-center gap-1.5 md:gap-2">
      <span className={`size-2.5 rounded-sm ${className}`} />
      {label}
    </span>
  );
}
