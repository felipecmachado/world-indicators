import { getYear, type PeriodValue } from '../../indicators';

export interface SparklinePoint {
  x: number;
  y: number;
}

export interface Sparkline {
  path: string;
  pointsByYear: ReadonlyMap<number, SparklinePoint>;
}

export const SPARKLINE_WIDTH = 132;
export const SPARKLINE_HEIGHT = 26;

const EDGE = 4;

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

export function buildSparkline(history: readonly PeriodValue[]): Sparkline {
  const values = history.flatMap(({ value }) => (value === null ? [] : [value]));
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  const step = (SPARKLINE_WIDTH - 2 * EDGE) / Math.max(history.length - 1, 1);
  const place = (value: number) => (span === 0 ? 0.5 : 1 - (value - min) / span);
  const points = history.flatMap(({ period, value }, index): [number, SparklinePoint][] => {
    if (value === null) return [];
    const y = EDGE + place(value) * (SPARKLINE_HEIGHT - 2 * EDGE);
    return [[getYear(period), { x: round(EDGE + index * step), y: round(y) }]];
  });
  return {
    path: points.map(([, { x, y }], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(''),
    pointsByYear: new Map(points),
  };
}
