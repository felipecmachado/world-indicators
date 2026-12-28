import { describe, expect, it } from 'vitest';
import type { PeriodValue, SeriesValue } from '../../indicators';
import { buildSparkline } from './sparkline';

function makeHistory(values: SeriesValue[]): PeriodValue[] {
  return values.map((value, index) => ({ period: `${2000 + index}`, value, isEstimate: false }));
}

describe('buildSparkline', () => {
  it('runs from edge to edge and bridges a gap', () => {
    const { path, bridgePath, figures, pointsByYear } = buildSparkline(makeHistory([1, null, 3]));
    expect(path).toBe('');
    expect(bridgePath).toBe('M4.0 19.0C41.0 14.0 78.0 9.0 115.0 4.0');
    expect(figures).toHaveLength(2);
    expect(pointsByYear.get(2002)).toEqual({ x: 115, y: 4 });
    expect(pointsByYear.has(2001)).toBe(false);
  });

  it('draws a flat history through the middle', () => {
    const { path, bridgePath, figures } = buildSparkline(makeHistory([5, 5]));
    expect([path, bridgePath, figures]).toEqual(['M4.0 11.5C41.0 11.5 78.0 11.5 115.0 11.5', '', []]);
  });

  it('draws nothing without data', () => {
    expect(buildSparkline(makeHistory([null, null])).path).toBe('');
  });
});
