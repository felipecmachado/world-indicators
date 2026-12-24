import type { IndicatorId } from '../indicators/types';

export type Direction = 'rise' | 'fall';

export type RankEnd = 'highest' | 'lowest';

export interface IndicatorWords {
  name: string;
  unit: string;
  low: string;
  high: string;
  keywords: string;
}

export interface UnitWords {
  currency: string;
  percent: string;
  thousand: string;
  years: string;
}

export interface PopulationScale {
  from: number;
  divisor: number;
  minDecimals: number;
  maxDecimals: number;
  unit: string;
}

export interface RankPhrase {
  position: number;
  tiedWith: number;
  total: number;
  isBehindMost: boolean;
  isSurveyOnly: boolean;
}

export interface LevelPhrase {
  indicatorId: IndicatorId;
  value: string;
  period: string;
  end: RankEnd;
  rank: RankPhrase;
}

export interface ChangeEndPhrase {
  value: string;
  period: string | null;
}

export interface ChangePhrase {
  indicatorId: IndicatorId;
  direction: Direction;
  amount: string | null;
  from: ChangeEndPhrase;
  to: ChangeEndPhrase;
  rank: RankPhrase;
}

export interface SteadyPhrase {
  indicatorId: IndicatorId;
  value: string;
  from: string;
  to: string;
}

export interface GrowthPhrase {
  indicatorId: IndicatorId;
  direction: Direction;
  value: string;
  period: string;
  rank: RankPhrase;
}

export interface EstimatedLevelPhrase {
  indicatorId: IndicatorId;
  value: string;
  period: string;
  estimatedPeriods: readonly string[];
}

export interface EstimatedChangePhrase {
  indicatorId: IndicatorId;
  direction: Direction;
  from: ChangeEndPhrase;
  to: ChangeEndPhrase;
  estimatedPeriods: readonly string[];
}

export interface EstimatedSteadyPhrase extends SteadyPhrase {
  estimatedPeriods: readonly string[];
}

export interface ChartPhrase {
  title: string;
  country: string;
  from: string;
  to: string;
}
