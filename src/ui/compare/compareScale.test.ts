import { describe, expect, it } from 'vitest';
import type { SeriesValue } from '../../indicators';
import {
  buildCompareChart,
  findLineAt,
  findYearIndex,
  getLabelGap,
  LABEL_GAP,
  spreadLabels,
  type ChartArea,
  type ComparedHistory,
} from './compareScale';

const AREA: ChartArea = { left: 40, right: 240, top: 10, bottom: 110 };

function makeCompared(iso3: string, values: SeriesValue[]): ComparedHistory {
  const history = values.map((value, index) => ({ period: `${2000 + index}`, value, isEstimate: false }));
  return { iso3, name: iso3, color: '#000', history };
}

describe('buildCompareChart', () => {
  it('draws every country on one scale', () => {
    const chart = buildCompareChart(
      [makeCompared('AAA', [0, 5, 10]), makeCompared('BBB', [10, 10, null])],
      '2001',
      AREA,
    );
    expect(chart?.lines.map(({ points }) => points.map(({ x, y }) => [x, y]))).toEqual([
      [[40, 110], [140, 60], [240, 10]],
      [[40, 10], [140, 10], [240, null]],
    ]);
    expect(chart?.chosenX).toBe(140);
    expect(chart?.chosenIndex).toBe(1);
    expect(chart?.lines.map(({ end }) => end.x)).toEqual([240, 140]);
    expect(chart?.periods).toEqual(['2000', '2001', '2002']);
  });

  it('leaves out a country without data and ends at the last known year', () => {
    const chart = buildCompareChart(
      [makeCompared('AAA', [1, 2, null]), makeCompared('BBB', [null, null, null])],
      '2002',
      AREA,
    );
    expect(chart?.lines.map(({ iso3 }) => iso3)).toEqual(['AAA']);
    expect(chart?.periods.at(-1)).toBe('2001');
    expect(chart?.chosenX).toBeNull();
  });

  it('leaves out a decade whose label would touch the last year', () => {
    const values = Array.from({ length: 25 }, (_, index) => index);
    const listYears = (right: number) =>
      buildCompareChart([makeCompared('AAA', values)], null, { ...AREA, right })?.years.map(({ period }) => period);
    expect(listYears(900)).toEqual(['2000', '2010', '2020', '2024']);
    expect(listYears(180)).toEqual(['2000', '2010', '2024']);
  });

  it('has nothing to draw without data', () => {
    expect(buildCompareChart([makeCompared('AAA', [null])], null, AREA)).toBeNull();
    expect(buildCompareChart([], null, AREA)).toBeNull();
  });
});

describe('spreadLabels', () => {
  it('moves labels apart and keeps them inside the chart', () => {
    expect(spreadLabels([20, 60], 10, 110, LABEL_GAP)).toEqual([20, 60]);
    expect(spreadLabels([110, 108], 10, 110, LABEL_GAP)).toEqual([110, 110 - LABEL_GAP]);
    expect(spreadLabels([10, 10, 12], 10, 110, LABEL_GAP)).toEqual([
      10,
      10 + LABEL_GAP,
      10 + 2 * LABEL_GAP,
    ]);
  });

  it('fits ten labels in a low chart, closer together', () => {
    const wanted = [60, 61, 62, 60, 59, 100, 101, 12, 11, 60];
    const gap = getLabelGap(wanted.length, 10, 118);
    const placed = spreadLabels(wanted, 10, 118, gap).sort((a, b) => a - b);
    expect(gap).toBe(12);
    expect(placed[0]).toBeGreaterThanOrEqual(10);
    expect(placed[9]).toBeLessThanOrEqual(118);
    placed.slice(1).forEach((y, index) => expect(y - placed[index]).toBeGreaterThanOrEqual(gap - 1e-6));
    expect(getLabelGap(10, 10, 400)).toBe(LABEL_GAP);
  });
});

describe('pointing at the chart', () => {
  const chart = buildCompareChart(
    [makeCompared('AAA', [0, null, 0]), makeCompared('BBB', [10, 10, null])],
    null,
    AREA,
  )!;
  const findAt = (x: number, y: number) => findLineAt(chart, AREA, x, y)?.iso3 ?? null;

  it('finds the closest year inside the plot', () => {
    expect([0, 85, 95, 239].map((x) => findYearIndex(x, AREA, 3))).toEqual([0, 0, 1, 2]);
    expect(findYearIndex(300, AREA, 3)).toBeNull();
  });

  it('finds the line under the pointer, also over its gap and at its label', () => {
    expect(findAt(140, 105)).toBe('AAA');
    expect(findAt(60, 15)).toBe('BBB');
    expect(findAt(100, 60)).toBeNull();
    expect(findAt(230, 10)).toBeNull();
    expect(findAt(290, 10)).toBe('BBB');
  });
});
