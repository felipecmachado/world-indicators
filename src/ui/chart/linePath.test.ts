import { describe, expect, it } from 'vitest';
import type { SeriesValue } from '../../indicators';
import {
  buildBridgePath,
  buildLinePath,
  findMarkedPoints,
  hasBridges,
  splitLine,
  toLinePath,
  traceCurve,
  type CurveSegment,
  type PlotPoint,
} from './linePath';

function plot(values: SeriesValue[]): PlotPoint[] {
  return values.map((y, index) => ({ x: index * 10, y }));
}

function readHeight({ from, start, end, to }: CurveSegment, share: number): number {
  const rest = 1 - share;
  return (
    rest ** 3 * from.y +
    3 * rest ** 2 * share * start.y +
    3 * rest * share ** 2 * end.y +
    share ** 3 * to.y
  );
}

describe('traceCurve', () => {
  it('goes through every figure and never leaves the range of two neighbours', () => {
    const values = [5, 5, 9, 1, 2, 2.1, 30, 29, 29, 4, 4.5];
    const curve = traceCurve(plot(values));
    expect(curve.map(({ to }) => to.y)).toEqual(values.slice(1));
    curve.forEach((segment, index) => {
      const [low, high] = [values[index], values[index + 1]].sort((a, b) => a - b);
      for (let share = 0; share <= 1; share += 0.05) {
        const height = readHeight(segment, share);
        expect(height).toBeGreaterThanOrEqual(low - 1e-9);
        expect(height).toBeLessThanOrEqual(high + 1e-9);
      }
    });
  });

  it('keeps a straight line straight', () => {
    expect(buildLinePath(plot([0, 3]))).toBe('M0.0 0.0C3.3 1.0 6.7 2.0 10.0 3.0');
    expect(buildLinePath(plot([0, 3, 6]))).toBe(
      'M0.0 0.0C3.3 1.0 6.7 2.0 10.0 3.0C13.3 4.0 16.7 5.0 20.0 6.0',
    );
  });
});

describe('years without a figure', () => {
  it('stop the line, and the bridge joins both sides', () => {
    const points = plot([0, 3, null, null, 12, 15]);
    expect(buildLinePath(points)).toBe(
      'M0.0 0.0C3.3 1.0 6.7 2.0 10.0 3.0M40.0 12.0C43.3 13.0 46.7 14.0 50.0 15.0',
    );
    expect(buildBridgePath(points)).toBe('M10.0 3.0C20.0 6.0 30.0 9.0 40.0 12.0');
  });

  it('have no bridge before the first figure or after the last', () => {
    expect(hasBridges(plot([null, null, 1, 2, null]))).toBe(false);
    expect(hasBridges(plot([null, 1, null]))).toBe(false);
    expect(buildBridgePath(plot([null, null]))).toBe('');
  });

  it('get every figure of the series marked, and so does a lone figure', () => {
    const mark = (values: SeriesValue[]) => findMarkedPoints(plot(values)).map(({ y }) => y);
    expect(mark([1, 2, null, 3])).toEqual([1, 2, 3]);
    expect(mark([null, 4, null])).toEqual([4]);
    expect(mark([null, 1, 2, 3, null])).toEqual([]);
    expect(mark([null])).toEqual([]);
  });
});

describe('splitLine', () => {
  it('cuts the line at both ends of the window', () => {
    const { outside, inside } = splitLine(plot([0, 3, 6, 9, 12]), { from: 10, to: 30 });
    expect(toLinePath(inside)).toBe('M10.0 3.0C13.3 4.0 16.7 5.0 20.0 6.0C23.3 7.0 26.7 8.0 30.0 9.0');
    expect(outside.map(({ from, to }) => [from.x, to.x])).toEqual([
      [0, 10],
      [30, 40],
    ]);
  });

  it('cuts a bridge that crosses the start of the window, on the same curve', () => {
    const points = plot([0, 8, null, 9]);
    const { outside, inside } = splitLine(points, { from: 20, to: 30 });
    const [, bridge] = traceCurve(points);
    expect(inside).toHaveLength(1);
    expect(inside[0].isBridge).toBe(true);
    expect(inside[0].from.y).toBeCloseTo(readHeight(bridge, 0.5));
    expect(outside.at(-1)?.to.x).toBe(20);
  });

  it('is all outside without a window', () => {
    expect(splitLine(plot([1, 2]), null).inside).toEqual([]);
  });
});
