import type { CSSProperties } from 'react';
import {
  SEAL_PATH,
  TAGLINE_GLYPHS,
  TECK_GLYPHS,
  TECK_LAP_SECONDS,
} from '@/components/shared/teckLogo';

const INTRO = {
  teck: 0.08,
  teckStep: 0.09,
  tagline: 0.42,
  taglineStep: 0.04,
  seal: 0.9,
} as const;

const LOOP = { wave: 0.16, waveStep: 0.05, glint: 0.24, glintStep: 0.035 };

const delay = (seconds: number): CSSProperties => ({
  animationDelay: `${seconds.toFixed(3)}s`,
});

const loopDelay = (start: number, index: number, step: number) =>
  delay(TECK_LAP_SECONDS * (1 + start + index * step));

export function TeckLoaderLetters() {
  return (
    <g className="fill-primary">
      {TECK_GLYPHS.map(({ id, d }, i) => (
        <g
          key={id}
          className="tk-in-up"
          style={delay(INTRO.teck + i * INTRO.teckStep)}
        >
          <path
            className="tk-wave"
            style={loopDelay(LOOP.wave, i, LOOP.waveStep)}
            d={d}
          />
        </g>
      ))}
      {TAGLINE_GLYPHS.map(({ id, d, dx }, i) => (
        <g
          key={id}
          className="tk-in-spread"
          style={
            {
              ...delay(INTRO.tagline + i * INTRO.taglineStep),
              '--tk-dx': `${dx}px`,
            } as CSSProperties
          }
        >
          <path
            className="tk-glint"
            style={loopDelay(LOOP.glint, i, LOOP.glintStep)}
            d={d}
          />
        </g>
      ))}
      <g className="tk-in-seal" style={delay(INTRO.seal)}>
        <path
          className="tk-glint"
          style={loopDelay(LOOP.glint, TAGLINE_GLYPHS.length, LOOP.glintStep)}
          d={SEAL_PATH}
        />
      </g>
    </g>
  );
}
