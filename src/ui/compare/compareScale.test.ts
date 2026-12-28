import { describe, expect, it } from 'vitest';
import type { ChangeSpan, Period, SeriesValue } from '../../indicators';
import {
  buildCompareChart,
  collectLines,
  findLineAt,
  findYearIndex,
  getLabelGap,
  LABEL_GAP,
  spreadLabels,
  type CompareChart,
  type ComparedHistory,
  type CompareRoom,
} from './compareScale';

const ROOM: CompareRoom = { size: { width: 310, height: 133 }, gutter: 40, labelWidth: 60 };

function makeCompared(iso3: string, values: SeriesValue[]): ComparedHistory {
  const history = values.map((value, index) => ({ period: `${2000 + index}`, value, isEstimate: false }));
  return { iso3, name: iso3, color: '#000', history, judged: null };
}

function draw(
  histories: ComparedHistory[],
  chosenYear: Period | null = null,
  window: ChangeSpan | null = null,
): CompareChart | null {
  const lines = collectLines(histories, window);
  return lines && buildCompareChart(lines, chosenYear, ROOM);
}

describe('buildCompareChart', () => {
  it('draws every country on one scale', () => {
    const chart = draw([makeCompared('AAA', [0, 5, 10]), makeCompared('BBB', [10, 5, null])], '2001');
    expect(chart?.lines.map(({ points }) => points.map(({ x, y }) => [x, y]))).toEqual([
      [[40, 110], [140, 59.5], [240, 9]],
      [[40, 9], [140, 59.5], [240, null]],
    ]);
    expect(chart?.chosenIndex).toBe(1);
    expect(chart?.lines.map(({ end }) => end.x)).toEqual([240, 140]);
    expect(chart?.periods).toEqual(['2000', '2001', '2002']);
    expect(chart?.band).toBeNull();
  });

  it('leaves out a country without data and ends at the last known year', () => {
    const chart = draw(
      [makeCompared('AAA', [1, 2, null]), makeCompared('BBB', [null, null, null])],
      '2002',
    );
    expect(chart?.lines.map(({ iso3 }) => iso3)).toEqual(['AAA']);
    expect(chart?.periods.at(-1)).toBe('2001');
    expect(chart?.chosenIndex).toBeNull();
  });

  it('names the years of a quarterly history at their first quarters', () => {
    const periods = ['2023-Q3', '2023-Q4', '2024-Q1', '2024-Q2', '2024-Q3', '2024-Q4', '2025-Q1'];
    const history = periods.map((period, index) => ({ period, value: index, isEstimate: false }));
    const chart = draw([{ iso3: 'AAA', name: 'AAA', color: null, history, judged: null }]);
    expect(chart?.ticks.map(({ text }) => text)).toEqual(['2024', '2025']);
  });

  it('has a band for the window, and reaches its last year', () => {
    const chart = draw([makeCompared('AAA', [1, 2, null])], null, { from: '2001', to: '2002' });
    expect(chart?.periods.at(-1)).toBe('2002');
    expect(chart?.band?.span).toEqual({ from: 140, to: 240 });
    expect(chart?.area.top).toBe(22);
  });

  it('gives room to leaders only when a label had to move', () => {
    const near = draw([makeCompared('AAA', [0, 10]), makeCompared('BBB', [10, 9])]);
    const far = draw([0, 5, 5.1, 5.2, 10].map((value) => makeCompared(`${value}`, [0, value])));
    expect(near?.lines.some(({ isLabelMoved }) => isLabelMoved)).toBe(false);
    expect(near?.labelX).toBe(250);
    expect(far?.lines.map(({ isLabelMoved }) => isLabelMoved)).toEqual([
      false,
      true,
      false,
      true,
      false,
    ]);
    expect(far?.area.right).toBe(227);
  });

  it('has nothing to draw without data', () => {
    expect(draw([makeCompared('AAA', [null])])).toBeNull();
    expect(draw([])).toBeNull();
  });
});

describe('spreadLabels', () => {
  it('moves labels apart and keeps them inside the chart', () => {
    expect(spreadLabels([20, 60], 10, 110, LABEL_GAP)).toEqual([20, 60]);
    expect(spreadLabels([110, 108], 10, 110, LABEL_GAP)).toEqual([110, 110 - LABEL_GAP]);
    expect(spreadLabels([60, 62, 200], 10, 210, LABEL_GAP)).toEqual([53.5, 68.5, 200]);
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
  const chart = draw([makeCompared('AAA', [0, null, 0]), makeCompared('BBB', [10, 10, null])])!;
  const findAt = (x: number, y: number) => findLineAt(chart, x, y)?.iso3 ?? null;

  it('finds the closest year inside the plot', () => {
    expect([0, 85, 95, 239].map((x) => findYearIndex(x, chart.area, 3))).toEqual([0, 0, 1, 2]);
    expect(findYearIndex(300, chart.area, 3)).toBeNull();
  });

  it('finds the nearest line in the plot, also over its gap, and the label beside it', () => {
    expect(findAt(140, 105)).toBe('AAA');
    expect(findAt(60, 15)).toBe('BBB');
    expect(findAt(100, 40)).toBe('BBB');
    expect(findAt(230, 10)).toBe('AAA');
    expect(findAt(290, 10)).toBe('BBB');
    expect(findAt(290, 60)).toBeNull();
  });
});
