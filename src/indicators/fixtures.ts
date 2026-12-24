import type { Period } from './periods';
import type { DivergingScale, Indicator, Series, SeriesValue } from './types';

export type SeriesMarks = Pick<Series, 'estimates' | 'breaks' | 'surveys'>;

export function makeSeries(
  periods: (number | Period)[],
  values: Record<string, SeriesValue[]>,
  marks: Partial<SeriesMarks> = {},
): Series {
  return {
    code: 'TEST',
    name: 'Test',
    source: 'ilo-modelled',
    edition: null,
    updated: '2026-01-01',
    periods: periods.map(String),
    values,
    estimates: {},
    breaks: {},
    surveys: {},
    ...marks,
  };
}

export function makeIndicator(overrides: Partial<Indicator> = {}): Indicator {
  return {
    id: 'unemployment-rate',
    category: 'labour',
    kind: 'level',
    seriesCode: 'TEST',
    measure: { type: 'latest' },
    valueStyle: 'percent',
    scale: {
      type: 'sequential',
      thresholds: [3, 5, 8, 12, 20],
    },
    ...overrides,
  };
}

export const TREND_SCALE: DivergingScale = {
  type: 'diverging',
  thresholds: [-2, -1, -0.25, 0.25, 1, 2],
  goodDirection: 'down',
};

export function makeTrend(overrides: Partial<Indicator> = {}): Indicator {
  return makeIndicator({
    id: 'unemployment-trend',
    kind: 'trend',
    measure: { type: 'change', spanYears: 3 },
    scale: TREND_SCALE,
    ...overrides,
  });
}
