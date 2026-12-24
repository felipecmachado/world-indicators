import type { Period } from './periods';

export type IndicatorCategory = 'Labour' | 'Economy' | 'Health';

export type IndicatorKind = 'level' | 'trend';

export type ValueStyle = 'percent' | 'money' | 'years';

export type GoodDirection = 'up' | 'down';

export interface ScaleCaptions {
  low: string;
  high: string;
}

export interface DirectionWording {
  verb: string;
  participle: string;
  superlative: string;
  lesser: string;
}

export interface SequentialScale {
  type: 'sequential';
  thresholds: readonly number[];
  captions: ScaleCaptions;
}

export interface DivergingScale {
  type: 'diverging';
  thresholds: readonly number[];
  captions: ScaleCaptions;
  goodDirection: GoodDirection;
  rise: DirectionWording;
  fall: DirectionWording;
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
  id: string;
  name: string;
  subject: string;
  category: IndicatorCategory;
  keywords?: string;
  kind: IndicatorKind;
  seriesCode: string;
  measure: IndicatorMeasure;
  unit: string;
  valueStyle: ValueStyle;
  scale: IndicatorScale;
}

export type SeriesValue = number | null;

export interface Series {
  code: string;
  name: string;
  source: string;
  updated: string;
  periods: Period[];
  values: Record<string, SeriesValue[]>;
  estimates: Record<string, string>;
}

export type SeriesByCode = ReadonlyMap<string, Series>;

export interface PeriodValue {
  period: Period;
  value: SeriesValue;
  isEstimate: boolean;
}

export type NeighbourIndex = ReadonlyMap<string, readonly string[]>;
