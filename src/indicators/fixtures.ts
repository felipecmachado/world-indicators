import type { FigureSource } from './figures';
import { createChangeLens, createLevelLens } from './lens';
import type { Period } from './periods';
import type {
  ChangeWindow,
  DivergingScale,
  Indicator,
  IndicatorLens,
  Series,
  SeriesValue,
} from './types';

export type SeriesMarks = Pick<
  Series,
  'estimates' | 'breaks' | 'surveys' | 'euroArea' | 'unconfirmedStarts'
>;

export const NO_SOURCE: FigureSource = { allSeries: new Map(), spans: new Map() };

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
    euroArea: {},
    unconfirmedStarts: {},
    ...marks,
  };
}

export const TREND_SCALE: DivergingScale = {
  type: 'diverging',
  thresholds: [-2, -1, -0.25, 0.25, 1, 2],
  goodDirection: 'down',
};

export function makeIndicator(overrides: Partial<Indicator> = {}): Indicator {
  const { thresholds, goodDirection } = TREND_SCALE;
  return {
    id: 'unemployment',
    category: 'labour',
    seriesCode: 'TEST',
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: {
      type: 'sequential',
      thresholds: [3, 5, 8, 12, 20],
    },
    change: {
      valueStyle: overrides.valueStyle ?? 'percent',
      goodDirection,
      thresholds: { 1: thresholds, 3: thresholds, 5: thresholds, 10: thresholds },
    },
    ...overrides,
  };
}

export function makeLevel(overrides: Partial<Indicator> = {}): IndicatorLens {
  return createLevelLens(makeIndicator(overrides));
}

export function makeTrend(
  overrides: Partial<Indicator> = {},
  windowYears: ChangeWindow = 3,
): IndicatorLens {
  return createChangeLens(makeIndicator(overrides), windowYears);
}
