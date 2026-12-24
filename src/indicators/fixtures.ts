import type { Period } from './periods';
import type { DivergingScale, Indicator, Series, SeriesValue } from './types';

export function makeSeries(
  periods: (number | Period)[],
  values: Record<string, SeriesValue[]>,
  estimates: Record<string, string> = {},
): Series {
  return {
    code: 'TEST',
    name: 'Test',
    source: 'Test',
    updated: '2026-01-01',
    periods: periods.map(String),
    values,
    estimates,
  };
}

export function makeIndicator(overrides: Partial<Indicator> = {}): Indicator {
  return {
    id: 'test',
    name: 'Test',
    subject: 'Test',
    category: 'Labour',
    kind: 'level',
    seriesCode: 'TEST',
    measure: { type: 'latest' },
    unit: '%',
    valueStyle: 'percent',
    scale: {
      type: 'sequential',
      thresholds: [3, 5, 8, 12, 20],
      captions: { low: 'Lower', high: 'Higher' },
    },
    ...overrides,
  };
}

export const TREND_SCALE: DivergingScale = {
  type: 'diverging',
  thresholds: [-2, -1, -0.25, 0.25, 1, 2],
  captions: { low: 'Falling', high: 'Rising' },
  goodDirection: 'down',
  rise: { verb: 'rose', participle: 'risen', superlative: 'largest rise', lesser: 'a smaller rise' },
  fall: { verb: 'fell', participle: 'fallen', superlative: 'largest fall', lesser: 'a smaller fall' },
};

export function makeTrend(overrides: Partial<Indicator> = {}): Indicator {
  return makeIndicator({
    kind: 'trend',
    measure: { type: 'change', spanYears: 3 },
    scale: TREND_SCALE,
    ...overrides,
  });
}
