import { useId, type CSSProperties } from 'react';
import { TeckLoaderLetters } from '@/components/shared/TeckLoaderLetters';
import {
  CRESCENT_PATH,
  ORBIT_PATH,
  PLANET_PATH,
  SATELLITE,
  TECK_LAP_SECONDS,
} from '@/components/shared/teckLogo';
import '@/components/shared/TeckLoader.css';

interface TeckLoaderProps {
  withWordmark?: boolean;
  label?: string;
  className?: string;
}

const LAP_STYLE = { '--tk-duration': `${TECK_LAP_SECONDS}s` } as CSSProperties;

const { cx, cy, rx, ry, theta0, r } = SATELLITE;
const TO_UNIT_CIRCLE = `translate(${cx} ${cy}) scale(${rx} ${ry}) rotate(${theta0})`;
const FROM_UNIT_CIRCLE = `rotate(${-theta0}) scale(${1 / rx} ${1 / ry})`;

function Satellite({ recede = false }: { recede?: boolean }) {
  const dot = <circle className="tk-depth fill-secondary" r={r} />;

  return (
    <g transform={TO_UNIT_CIRCLE}>
      <g className="tk-spin">
        <g transform="translate(1 0)">
          <g className="tk-unspin">
            <g transform={FROM_UNIT_CIRCLE}>
              {recede ? <g className="tk-recede">{dot}</g> : dot}
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

export function TeckLoader({
  withWordmark = false,
  label = 'Carregando…',
  className,
}: TeckLoaderProps) {
  const clipId = `tk-clip-${useId().replace(/[^\w-]/g, '')}`;
  const [width, height, top] = withWordmark ? [481, 142, 12] : [196, 130, 18];

  return (
    <div role="status" className={className} style={LAP_STYLE}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path clipRule="evenodd" d={`M0 0H600V200H0Z${PLANET_PATH}`} />
          </clipPath>
        </defs>
        <g transform={`translate(-19 -${top})`}>
          <path className="fill-brand" d={CRESCENT_PATH} />
          <path className="fill-secondary" d={ORBIT_PATH} />
          <g clipPath={`url(#${clipId})`}>
            <Satellite recede />
          </g>
          <g className="tk-front">
            <Satellite />
          </g>
          {withWordmark && <TeckLoaderLetters />}
        </g>
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
