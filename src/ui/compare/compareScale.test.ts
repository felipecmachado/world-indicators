import { describe, expect, it } from 'vitest';
import type { SeriesValue } from '../../indicators';
import {
  buildCompareChart,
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
    expect(chart?.lines.map(({ chosen }) => chosen?.y)).toEqual([60, 10]);
    expect([chart?.first, chart?.last]).toEqual(['2000', '2002']);
  });

  it('leaves out a country without data and ends at the last known year', () => {
    const chart = buildCompareChart(
      [makeCompared('AAA', [1, 2, null]), makeCompared('BBB', [null, null, null])],
      '2002',
      AREA,
    );
    expect(chart?.lines.map(({ iso3 }) => iso3)).toEqual(['AAA']);
    expect(chart?.last).toBe('2001');
    expect(chart?.chosenX).toBeNull();
  });

  it('has nothing to draw without data', () => {
    expect(buildCompareChart([makeCompared('AAA', [null])], null, AREA)).toBeNull();
    expect(buildCompareChart([], null, AREA)).toBeNull();
  });
});

describe('spreadLabels', () => {
  it('moves labels apart and keeps them inside the chart', () => {
    expect(spreadLabels([20, 60], 10, 110)).toEqual([20, 60]);
    expect(spreadLabels([110, 108], 10, 110)).toEqual([110, 110 - LABEL_GAP]);
    expect(spreadLabels([10, 10, 12], 10, 110)).toEqual([10, 10 + LABEL_GAP, 10 + 2 * LABEL_GAP]);
  });
});
