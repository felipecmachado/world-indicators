import type { Period } from './periods';

export type OutputId =
  | 'oil-production'
  | 'gas-production'
  | 'coal-production'
  | 'wheat-production'
  | 'rice-production'
  | 'soybean-production'
  | 'coffee-production'
  | 'beef-production';

export type IndicatorId =
  | OutputId
  | 'unemployment'
  | 'unemployment-quarterly'
  | 'youth-unemployment'
  | 'women-in-labour-force'
  | 'gdp-per-capita'
  | 'gdp-per-capita-growth'
  | 'gdp-growth'
  | 'inflation'
  | 'life-expectancy'
  | 'infant-mortality'
  | 'health-spending'
  | 'poverty'
  | 'inequality'
  | 'homicide-rate'
  | 'women-in-parliament'
  | 'population-growth'
  | 'fertility'
  | 'median-age'
  | 'aged-65-and-over'
  | 'co2-per-person'
  | 'electricity-per-person'
  | 'internet-users';

export type IndicatorCategory =
  | 'labour'
  | 'economy'
  | 'health'
  | 'society'
  | 'population'
  | 'environment'
  | 'energy'
  | 'agriculture'
  | 'technology';

export type IndicatorMode = 'level' | 'change';

export type ChangeWindow = 1 | 3 | 5 | 10;

export type OutputStyle = 'barrels-a-day' | 'cubic-metres' | 'coal-tonnes' | 'farm-tonnes';

export type ValueStyle =
  | 'percent'
  | 'percent-change'
  | 'money'
  | 'years'
  | 'index'
  | 'per-100k'
  | 'per-1000-births'
  | 'births'
  | 'tonnes'
  | 'kwh'
  | OutputStyle;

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

export type SeriesSource =
  | 'world-bank'
  | 'ilo-modelled'
  | 'ilostat-quarterly'
  | 'un-population'
  | 'world-bank-child-mortality'
  | 'world-bank-who'
  | 'world-bank-itu'
  | 'world-bank-edgar'
  | 'world-bank-ipu'
  | 'world-bank-un-population'
  | 'eia'
  | 'eia-per-person'
  | 'fao';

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
