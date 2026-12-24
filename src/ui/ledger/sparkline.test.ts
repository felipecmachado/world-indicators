import { describe, expect, it } from 'vitest';
import type { PeriodValue, SeriesValue } from '../../indicators';
import { buildSparkline } from './sparkline';

function makeHistory(values: SeriesValue[]): PeriodValue[] {
  return values.map((value, index) => ({ period: `${2000 + index}`, value, isEstimate: false }));
}

describe('buildSparkline', () => {
  it('runs from edge to edge and joins the years around a gap', () => {
    const { path, pointsByYear } = buildSparkline(makeHistory([1, null, 3]));
    expect(path).toBe('M4 22L128 4');
    expect(pointsByYear.get(2002)).toEqual({ x: 128, y: 4 });
    expect(pointsByYear.has(2001)).toBe(false);
  });

  it('draws a flat history through the middle', () => {
    expect(buildSparkline(makeHistory([5, 5])).path).toBe('M4 13L128 13');
  });

  it('draws nothing without data', () => {
    expect(buildSparkline(makeHistory([null, null])).path).toBe('');
  });
});
