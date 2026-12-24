import type { Period } from './periods';

export type IndicatorId =
  | 'unemployment-rate'
  | 'unemployment-trend'
  | 'unemployment-latest-quarter'
  | 'unemployment-quarter-change'
  | 'gdp-per-capita'
  | 'gdp-per-capita-growth'
  | 'inflation'
  | 'inflation-trend'
  | 'life-expectancy'
  | 'life-expectancy-trend';

export type IndicatorCategory = 'labour' | 'economy' | 'health';

export type IndicatorKind = 'level' | 'trend';

export type ValueStyle = 'percent' | 'money' | 'years';

export type GoodDirection = 'up' | 'down';

export interface SequentialScale {
  type: 'sequential';
  thresholds: readonly number[];
}

export interface DivergingScale {
  type: 'diverging';
  thresholds: readonly number[];
  goodDirection: GoodDirection;
}

export type IndicatorScale = SequentialScale | DivergingScale;

export interface LatestMeasure {
  type: 'latest';
}

export interface ChangeMeasure {
  type: 'change';
  spanYears: number;
}

export interface LatestQuarterMeasure {
  type: 'latest-quarter';
}

export interface QuarterChangeMeasure {
  type: 'quarter-change';
}

export type QuarterlyMeasure = LatestQuarterMeasure | QuarterChangeMeasure;

export type IndicatorMeasure = LatestMeasure | ChangeMeasure | QuarterlyMeasure;

export interface Indicator {
  id: IndicatorId;
  category: IndicatorCategory;
  kind: IndicatorKind;
  seriesCode: string;
  measure: IndicatorMeasure;
  valueStyle: ValueStyle;
  scale: IndicatorScale;
}

export type SeriesValue = number | null;

export type SeriesSource = 'world-bank' | 'ilo-modelled' | 'ilostat-quarterly';

export interface Series {
  code: string;
  name: string;
  source: SeriesSource;
  edition: string | null;
  updated: string;
  periods: Period[];
  values: Record<string, SeriesValue[]>;
  estimates: Record<string, string>;
  breaks: Record<string, string>;
  surveys: Record<string, string>;
}

export type SeriesByCode = ReadonlyMap<string, Series>;

export interface PeriodValue {
  period: Period;
  value: SeriesValue;
  isEstimate: boolean;
}

export type NeighbourIndex = ReadonlyMap<string, readonly string[]>;
