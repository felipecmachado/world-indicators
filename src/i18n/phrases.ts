import type { BalanceId, GoodDirection, IndicatorId, OutputId } from '../indicators/types';

export type Direction = 'rise' | 'fall';

export type OutputTurn = 'started' | 'stopped';

export type OutputStateWord = OutputTurn | 'none';

export type RankEnd = 'highest' | 'lowest';

export interface IndicatorWords {
  name: string;
  unit: string;
  low: string;
  high: string;
  keywords: string;
}

export interface ExplanationTexts {
  line: string;
  measures: string;
  keepInMind: string;
}

export type Explanations = Record<IndicatorId, ExplanationTexts>;

export interface CollectionWords {
  name: string;
  description: string;
}

export interface ExplanationPartWords {
  measures: string;
  reading: string;
  origin: string;
  keepInMind: string;
}

export type BetterSide = GoodDirection | 'neither';

export interface TwoSidesPhrase {
  side: BetterSide;
  low: string;
  high: string;
}

export interface LatestMapPhrase {
  countryCount: number;
  from: string | null;
  to: string;
  isEuroAreaOnce: boolean;
}

export interface UnitWords {
  currency: string;
  internationalCurrency: string;
  percent: string;
  thousand: string;
  years: string;
}

export interface AmountScale {
  from: number;
  divisor: number;
  minDecimals: number;
  maxDecimals: number;
  unit: string;
}

export function findScale(scales: readonly AmountScale[], value: number): AmountScale | undefined {
  return scales.find(({ from }) => value >= from);
}

export interface RankPhrase {
  position: number;
  tiedWith: number;
  total: number;
  isBehindMost: boolean;
  isSurveyOnly: boolean;
  isProducersOnly: boolean;
  isEuroAreaOnce: boolean;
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
  from: ChangeEndPhrase | null;
  to: ChangeEndPhrase;
  rank: RankPhrase;
}

export interface SteadyPhrase {
  indicatorId: IndicatorId;
  value: string;
  from: string;
  to: string;
}

export interface SharePhrase {
  value: string;
  isBelow: boolean;
}

export interface OutputLevelPhrase {
  indicatorId: OutputId;
  country: string;
  amount: string;
  value: string;
  period: string;
  share: SharePhrase;
  rank: RankPhrase;
}

export interface NoOutputPhrase {
  indicatorId: OutputId;
  country: string;
  from: string | null;
  to: string;
}

export interface OutputTurnPhrase {
  indicatorId: OutputId;
  country: string;
  amount: string;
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

export interface BalancePhrase {
  indicatorId: BalanceId;
  direction: Direction;
  value: string;
  period: string;
  rank: RankPhrase;
}

export interface FlooredLevelPhrase {
  indicatorId: IndicatorId;
  floor: string;
  period: string;
  countryCount: number;
  total: number;
}

export interface FlooredChangePhrase {
  indicatorId: IndicatorId;
  direction: Direction;
  floor: string;
  from: ChangeEndPhrase;
  to: ChangeEndPhrase;
}

export interface HiddenChangePhrase {
  indicatorId: IndicatorId;
  floor: string;
  from: string;
  to: string;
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
