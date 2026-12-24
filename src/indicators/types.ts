import type { Period } from './periods';

export type IndicatorId =
  | 'unemployment'
  | 'unemployment-quarterly'
  | 'gdp-per-capita'
  | 'gdp-per-capita-growth'
  | 'gdp-growth'
  | 'inflation'
  | 'life-expectancy'
  | 'poverty'
  | 'inequality'
  | 'homicide-rate'
  | 'fertility'
  | 'median-age';

export type IndicatorCategory = 'labour' | 'economy' | 'health' | 'society' | 'population';

export type IndicatorMode = 'level' | 'change';

export type ChangeWindow = 1 | 3 | 5 | 10;

export type ValueStyle =
  | 'percent'
  | 'percent-change'
  | 'money'
  | 'years'
  | 'index'
  | 'per-100k'
  | 'births';

export type GoodDirection = 'up' | 'down';

export interface SequentialScale {
  type: 'sequential';
  thresholds: readonly number[];
}

export interface DivergingScale {
  type: 'diverging';
  thresholds: readonly number[];
  goodDirection: GoodDirection | null;
}

export type IndicatorScale = SequentialScale | DivergingScale;

export interface YearlyTiming {
  type: 'yearly';
}

export interface QuarterlyTiming {
  type: 'quarterly';
}

export interface SparseTiming {
  type: 'sparse';
  spanYears: number;
}

export type IndicatorTiming = YearlyTiming | QuarterlyTiming | SparseTiming;

export type ChangeThresholds = Partial<Record<ChangeWindow, readonly number[]>>;

export interface IndicatorChange {
  valueStyle: ValueStyle;
  goodDirection: GoodDirection | null;
  thresholds: ChangeThresholds;
}

export interface Indicator {
  id: IndicatorId;
  category: IndicatorCategory;
  seriesCode: string;
  timing: IndicatorTiming;
  valueStyle: ValueStyle;
  scale: IndicatorScale;
  change: IndicatorChange;
}

export interface IndicatorLens {
  indicator: Indicator;
  windowYears: ChangeWindow | null;
  valueStyle: ValueStyle;
  scale: IndicatorScale;
}

export type SeriesValue = number | null;

export type SeriesSource = 'world-bank' | 'ilo-modelled' | 'ilostat-quarterly' | 'un-population';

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
