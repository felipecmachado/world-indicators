import type { PeerListId, PeerNote } from '../indicators/peers';
import type { GroupId, PlaceId, PowerId } from '../indicators/places';
import type { LineSet } from '../indicators/worldReport';
import type {
  BalanceId,
  GoodDirection,
  IndicatorId,
  NotAveragedId,
  OutputId,
  StatusId,
  StatusIndicatorId,
} from '../indicators/types';
import type { Verdict } from '../indicators/verdict';
import type { NoChangeReason } from '../indicators/whenOptions';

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
  degrees: string;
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
  isWithoutEstimates: boolean;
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

export type PeerRankKind = 'level' | 'amount' | 'change' | 'growth';

export interface PeerRankPhrase {
  indicatorId: IndicatorId;
  kind: PeerRankKind;
  end: RankEnd;
  direction: Direction;
  position: number;
  tiedWith: number;
  total: number;
  compared: number;
  isOnly: boolean;
  opposite: string | null;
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
  isMarked: boolean;
  estimatedPeriods: readonly string[];
}

export interface EstimatedChangePhrase {
  indicatorId: IndicatorId;
  direction: Direction;
  from: ChangeEndPhrase;
  to: ChangeEndPhrase;
  isMarked: boolean;
  estimatedPeriods: readonly string[];
}

export interface EstimatedSteadyPhrase extends SteadyPhrase {
  isMarked: boolean;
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

export type CountedNoun = 'countries' | 'producers' | 'territories';

export interface CountriesPhrase {
  count: number;
  total: number;
  noun: CountedNoun;
  place: PlaceId;
  isWhole: boolean;
}

export interface SidesPhrase {
  direction: Direction;
  countries: CountriesPhrase;
  when: string;
  isTie: boolean;
}

export interface HeadlineMovePhrase extends SidesPhrase {
  indicatorId: IndicatorId;
}

export interface HeadlineBalancePhrase extends SidesPhrase {
  indicatorId: BalanceId;
}

export interface HeadlineLevelPhrase {
  indicatorId: IndicatorId;
  value: string;
  place: PlaceId;
  period: string;
}

export interface HeadlineRangePhrase {
  indicatorId: IndicatorId;
  low: string;
  high: string;
  countries: CountriesPhrase;
  when: string;
}

export interface BandMovePhrase {
  direction: Direction | null;
  from: string | null;
  to: string | null;
}

export interface HeadlineBandMovePhrase extends BandMovePhrase {
  indicatorId: IndicatorId;
  count: number;
  when: string;
}

export interface PlaceCountPhrase {
  count: number;
  noun: CountedNoun;
  place: PlaceId;
}

export interface HeadlineBandsPhrase extends PlaceCountPhrase {
  names: readonly string[];
}

export interface ColoursPhrase {
  countries: string;
  count: number;
  names: readonly string[];
}

export type RankOrder = 'lowest-level' | 'highest-level' | 'largest-fall' | 'largest-rise';

export interface VerdictCountsPhrase {
  better: number;
  steady: number;
  worse: number;
}

export interface MoveCountsPhrase {
  up: number;
  steady: number;
  down: number;
}

export interface GroupChangePhrase {
  value: string;
  direction: Direction;
  size: string | null;
  when: string;
}

export interface ExtremesPhrase {
  highest: string;
  lowest: string | null;
  isMeasuredOnly: boolean;
}

export interface HeadlineGrammar {
  openChange: (indicatorId: IndicatorId) => string;
  openLevel: (indicatorId: IndicatorId) => string;
  getMoveVerb: (indicatorId: IndicatorId, direction: Direction) => string;
  getGrowthVerb: (indicatorId: IndicatorId, direction: Direction) => string;
}

export interface PlacePhrase {
  preposition: string;
  name: string;
}

export interface ViewWords {
  map: string;
  ranking: string;
  time: string;
  summary: string;
}

export interface CountriesLabel extends PlacePhrase {
  shortName: string;
}

export interface BarWords {
  view: string;
  views: ViewWords;
  menu: string;
  inCountry: (name: string) => PlacePhrase;
  inCountries: (names: readonly string[]) => CountriesLabel;
  inPeers: (country: string, peerCount: number) => CountriesLabel;
  inColours: (phrase: ColoursPhrase) => CountriesLabel;
  whereTabs: string;
  places: string;
  colours: string;
  placesTitle: string;
  countriesTitle: string;
  coloursTitle: string;
  coloursNote: string;
  firstLines: (shown: number, total: number) => string;
  noColourCountries: string;
  standing: (name: string, order: RankOrder, hasPeers: boolean) => string;
  itsPlaces: (name: string) => string;
  pressCountry: string;
  countries: string;
  countPicked: (count: number) => string;
  clearPicked: string;
  pickedNote: string;
  notPicked: string;
  seeOverTime: string;
  worldAnd: (name: string) => string;
  pickForLine: string;
  quarterlyWorldNote: string;
  sentence: string;
  where: string;
  when: string;
  inPlace: (place: PlaceId) => PlacePhrase;
  latestFigure: (period: string) => string;
  latestFigures: (from: string, to: string) => string;
  shortLatestFigures: string;
  figureIn: (period: string) => string;
  figuresFrom: (from: string, to: string) => string;
  changeSince: (from: string) => string;
  pastChange: (from: string, to: string) => string;
  changeOver: (years: number) => string;
  pastChangeOver: (years: number, to: string) => string;
  latestQuarter: (period: string) => string;
  changeOnYear: string;
  statusOn: (year: string) => string;
  latestStatus: (year: string) => string;
  shortChange: (from: string) => string;
  shortPastChange: (from: string, to: string) => string;
  shortChangeOver: (years: number) => string;
  shortChangeOnYear: string;
  sinceHead: (period: string) => string;
  whichYear: string;
  whichQuarter: string;
  latestQuarters: (from: string, to: string) => string;
  quartersNote: string;
  play: string;
  whatToShow: string;
  latest: string;
  latestFigureOnly: string;
  latestQuarterOnly: string;
  latestStatusOnly: string;
  figureOfYear: (year: string) => string;
  figureUpTo: (year: string) => string;
  lawOnLastDay: (year: string) => string;
  span: (from: string, to: string) => string;
  lastDay: (year: string) => string;
  changeSinceYear: string;
  changeOverYears: string;
  changeOnYearEarlier: string;
  notHere: string;
  valueInPlace: (value: string, place: PlaceId) => string;
  countCountries: (count: number) => string;
  startYears: string;
  spans: string;
  countYears: (years: number) => string;
  startYearsNote: string;
  ownYearsNote: string;
  shortSpansNote: string;
  latestOfEach: (from: string, to: string) => string;
  yearlyPlacesNote: string;
  whyNoChange: string;
  noChangeReasons: Record<NoChangeReason, string>;
  whyNoFigure: string;
  indexReason: string;
  frequency: string;
  show: string;
  close: string;
  closeYears: string;
}

export interface HeadlineWords {
  sinceYearEarlier: string;
  overAboutYears: (years: number) => string;
  figuresBetween: (from: string, to: string) => string;
  describeMove: (phrase: HeadlineMovePhrase) => string;
  describeGrowth: (phrase: HeadlineMovePhrase) => string;
  describeBalance: (phrase: HeadlineBalancePhrase) => string;
  describeNoMove: (indicatorId: IndicatorId, when: string) => string;
  describeLevel: (phrase: HeadlineLevelPhrase) => string;
  describeRange: (phrase: HeadlineRangePhrase) => string;
  describeStatus: (
    id: StatusIndicatorId,
    countries: CountriesPhrase,
    pastYear: string | null,
  ) => string;
  describePeopleShare: (place: PlaceId, share: string) => string;
  describeNoShare: (place: PlaceId, share: string, needed: string) => string;
  describeBandMove: (phrase: HeadlineBandMovePhrase) => string;
  countPlaceCountries: (phrase: PlaceCountPhrase) => string;
  describeBands: (phrase: HeadlineBandsPhrase) => string;
  countVerdicts: (counts: VerdictCountsPhrase) => string;
  countMoves: (counts: MoveCountsPhrase) => string;
  countBelowFloor: (count: number, floor: string) => string;
  countEstimates: (count: number, total: number) => string;
  countCountries: (count: number) => string;
  describeGroupChange: (phrase: GroupChangePhrase) => string;
  describeCountry: (name: string, value: string) => string;
  describePlace: (place: PlaceId, value: string) => string;
  describeExtremes: (phrase: ExtremesPhrase) => string;
  listCountries: (names: readonly string[], others: number) => string;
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
  clearFilter: string;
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
  notAveraged: Record<NotAveragedId, string>;
  notEnoughData: (share: string, needed: string) => string;
  notEnoughForChange: (needed: string) => string;
  noRecentFigure: (period: string) => string;
  windowNotOffered: string;
  noChange: string;
  noOutput: string;
  average: (coverage: CoveragePhrase) => string;
  sum: (coverage: CoveragePhrase) => string;
  density: (coverage: CoveragePhrase) => string;
  worldFromSource: string;
  worldEstimates: (count: number, of: number) => string;
  worldComputed: (coverage: CoveragePhrase) => string;
  'status-share': (coverage: CoveragePhrase) => string;
  worldStatusShare: (coverage: CoveragePhrase) => string;
  todaysMembers: string;
  sameCountries: string;
  powerOrigins: Record<PowerId, string>;
  latestWithin: (years: number) => string;
  yearlyFigures: string;
  describeChart: (title: string, from: string, to: string) => string;
}

export type PeerRule = Exclude<PeerListId, GroupId> | 'group';

export type PeerBasis = 'economy' | 'similarity' | 'both';

export interface PeerRulePhrase {
  rule: PeerRule;
  name: string;
  neighbourCount: number;
  similarCount: number;
}

export interface PeerWords {
  title: string;
  itsPeers: string;
  mainFigures: (name: string) => string;
  notOnStrip: (names: readonly string[]) => string;
  similarEconomies: string;
  reasons: Record<PeerNote, string>;
  chooseList: string;
  chooseGroup: string;
  howChosen: string;
  describeRule: (phrase: PeerRulePhrase) => string;
  basis: Record<PeerBasis, string>;
  seeOverTime: string;
  pickPeers: (name: string) => string;
  yourList: string;
  backToChoice: string;
  countPeers: (count: number) => string;
}

export interface StatusWords {
  names: Record<StatusId, string>;
  status: string;
  sinceHead: string;
  since: (year: string) => string;
  sinceOrEarlier: (year: string) => string;
  orEarlier: (year: string) => string;
  startNotConfirmed: string;
  endNotConfirmed: string;
  notConfirmed: string;
  onLastDay: (year: string) => string;
  showSource: string;
  statusByYear: string;
  countriesByStatus: string;
  describeCountry: (count: number, year: string) => string;
  describeRun: (status: string, from: string, to: string) => string;
  countLegal: Record<StatusIndicatorId, (count: number) => string>;
  shareTitles: Record<StatusIndicatorId, string>;
  ofPeople: Record<StatusIndicatorId, string>;
  ofWorldPeople: string;
  recentChanges: string;
  year: string;
  describeChange: (from: string, to: string) => string;
  noChanges: string;
  rules: Record<StatusIndicatorId, string>;
  describeReading: (firstStatus: string) => string;
  describePace: (first: string, last: string, count: number) => string;
  updates: Record<StatusIndicatorId, (month: string) => string>;
}

export interface GapPhrase {
  missing: number;
  atZero: number;
  belowFloor: number;
  notOffered: number;
  notAveraged: number;
  years: number;
}

export interface YearPhrase {
  year: string | null;
  share: number;
  better: number;
  total: number;
  steady: number;
  worse: number;
}

export interface SharesPhrase {
  from: string | null;
  first: number;
  last: number;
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

export interface SquaresPhrase {
  estimates: number;
  belowFloor: number;
  floor: string;
  noOutput: number;
  missing: number;
}

export interface MoverWords {
  better: string;
  worse: string;
  rose: string;
  fell: string;
}

export interface ReportWords {
  title: string;
  allGroups: string;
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
  describeGaps: (phrase: GapPhrase) => string;
  describeSquare: (indicator: string, verdict: string) => string;
  shareByYear: (total: number) => string;
  now: string;
  describeYear: (phrase: YearPhrase) => string;
  tooFewToJudge: (year: string) => string;
  describeShares: (phrase: SharesPhrase) => string;
  noGoodDirection: (count: number) => string;
  noneJudged: (count: number) => string;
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
  place: string;
  nowIn: (period: string | null) => string;
  changeSince: (period: string) => string;
  countriesJudged: string;
  countriesMoved: string;
  countriesByLevel: string;
  describeSquares: (phrase: SquaresPhrase) => string;
  describeCountry: (country: string, change: string, verdict: string) => string;
  chooseLines: string;
  lineTitles: Record<LineSet, string>;
  noDataForLines: (places: string) => string;
  noStartForLines: (places: string) => string;
  noAverageLine: string;
  noChangeLine: string;
  movers: MoverWords;
  levelEnds: Record<RankEnd, string>;
  countTied: (count: number) => string;
  changeIn: (unit: string) => string;
  allInLedger: string;
}
