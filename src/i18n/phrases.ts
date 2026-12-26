import type { GroupId, PlaceId, PowerId } from '../indicators/places';
import type { BalanceId, GoodDirection, IndicatorId, OutputId } from '../indicators/types';
import type { Verdict } from '../indicators/verdict';
import type { JudgedTally, UnjudgedTally } from '../indicators/verdictTally';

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

export type PlacePace = 'slower' | 'similar' | 'faster';

export interface PlaceBefore {
  kind: PlacePace | 'steady' | 'turned';
  direction: Direction;
  size: string;
  years: number;
}

export interface PlaceMovePhrase {
  indicatorId: IndicatorId;
  direction: Direction;
  isSteady: boolean;
  size: string | null;
  turn: OutputTurn | null;
  years: number;
  before: PlaceBefore | null;
}

export interface CoveragePhrase {
  count: number;
  of: number;
  share: string;
  estimates: number;
  hasMembers: boolean;
}

export interface PlaceCountWords {
  improving: (count: number, slowing: number) => string;
  steady: (count: number) => string;
  worsening: (count: number) => string;
  rising: (count: number) => string;
  falling: (count: number) => string;
  estimates: (count: number) => string;
  belowFloor: (count: number, floor: string) => string;
  noOutput: (count: number) => string;
  missing: (count: number) => string;
}

export interface PlaceWords {
  names: Record<PlaceId, string>;
  filterCountries: string;
  choosePlace: string;
  everyone: string;
  blocs: string;
  powers: string;
  regions: string;
  verdict: string;
  verdicts: Record<Verdict, string>;
  noVerdict: string;
  group: string;
  groups: string;
  members: string;
  countries: string;
  latest: string;
  groupOf: (count: number) => string;
  countTerritories: (count: number) => string;
  insideLabels: Record<GroupId, string>;
  outsideBloc: string;
  outsidePowers: Record<PowerId, string>;
  outsideRegion: string;
  onlyLabels: Record<GroupId, string>;
  showAllCountries: string;
  openMembersInLedger: (count: number) => string;
  openAllInLedger: string;
  backTo: (name: string) => string;
  countBlocMembers: (count: number) => string;
  countPowers: (count: number) => string;
  countRegionMembers: (count: number) => string;
  counts: PlaceCountWords;
  estimatedCaption: (caption: string) => string;
  overYears: (years: number) => string;
  notAveraged: string;
  notEnoughData: (share: string, needed: string) => string;
  notEnoughForChange: (needed: string) => string;
  noRecentFigure: (period: string) => string;
  windowNotOffered: string;
  noOutput: string;
  average: (coverage: CoveragePhrase) => string;
  sum: (coverage: CoveragePhrase) => string;
  density: (coverage: CoveragePhrase) => string;
  worldFromSource: string;
  worldEstimates: (count: number, of: number) => string;
  worldComputed: (coverage: CoveragePhrase) => string;
  todaysMembers: string;
  sameCountries: string;
  powerOrigins: Record<PowerId, string>;
  latestWithin: (years: number) => string;
  yearlyFigures: string;
  describeChart: (title: string, from: string, to: string) => string;
}

export interface EmphasisedText {
  before: string;
  strong: string;
  after: string;
}

export interface JudgedPhrase {
  place: PlaceId;
  years: number;
  tally: JudgedTally;
}

export interface UnjudgedPhrase {
  tally: UnjudgedTally;
  hasJudged: boolean;
}

export interface GapPhrase {
  missing: number;
  atZero: number;
  belowFloor: number;
  notOffered: number;
  notAveraged: number;
  years: number;
}

export interface CellPhrase {
  indicator: string;
  place: string;
  figure: string;
  period: string;
  change: string;
  basePeriod: string;
  verdict: string;
}

export interface ReportViewWords {
  place: string;
  groups: string;
}

export interface ReportWords {
  title: string;
  menuHint: string;
  views: ReportViewWords;
  viewHints: ReportViewWords;
  chooseView: string;
  show: string;
  theme: string;
  indicator: string;
  map: string;
  openPlace: (place: PlaceId) => string;
  openOnMap: (indicator: string) => string;
  figureNow: (placeName: string) => string;
  changeOver: (years: number) => string;
  countries: string;
  loading: (ready: number, total: number) => string;
  describeJudged: (phrase: JudgedPhrase) => EmphasisedText | null;
  describeUnjudged: (phrase: UnjudgedPhrase) => string | null;
  describeGaps: (phrase: GapPhrase) => string | null;
  clickRow: string;
  clickCell: string;
  computedWorld: string;
  computedGroups: string;
  quarterlyLeftOut: string;
  better: string;
  worse: string;
  moved: string;
  notEnoughData: string;
  noChange: string;
  figuresNote: (years: number) => string;
  underNames: string;
  notAveraged: string;
  windowNotOffered: (years: number) => string;
  describeCell: (phrase: CellPhrase) => string;
}
