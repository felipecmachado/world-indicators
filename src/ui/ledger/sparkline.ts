import { getYear, type PeriodValue } from '../../indicators';
import {
  buildBridgePath,
  buildLinePath,
  findMarkedPoints,
  type DrawnPoint,
  type PlotPoint,
} from '../chart/chartScale';

export interface Sparkline {
  path: string;
  bridgePath: string;
  figures: readonly DrawnPoint[];
  pointsByYear: ReadonlyMap<number, DrawnPoint>;
}

export const SPARKLINE_WIDTH = 132;
export const SPARKLINE_HEIGHT = 26;

const EDGE = 4;

interface SparklinePoint extends PlotPoint {
  year: number;
}

export function buildSparkline(history: readonly PeriodValue[]): Sparkline {
  const values = history.flatMap(({ value }) => (value === null ? [] : [value]));
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  const step = (SPARKLINE_WIDTH - 2 * EDGE) / Math.max(history.length - 1, 1);
  const place = (value: number) => (span === 0 ? 0.5 : 1 - (value - min) / span);
  const points = history.map(({ period, value }, index): SparklinePoint => ({
    year: getYear(period),
    x: EDGE + index * step,
    y: value === null ? null : EDGE + place(value) * (SPARKLINE_HEIGHT - 2 * EDGE),
  }));
  return {
    path: buildLinePath(points),
    bridgePath: buildBridgePath(points),
    figures: findMarkedPoints(points),
    pointsByYear: new Map(
      points.flatMap(({ year, x, y }): [number, DrawnPoint][] => (y === null ? [] : [[year, { x, y }]])),
    ),
  };
}
