export * from './types';
export {
  findIndicator,
  getHistoryCodes,
  INDICATORS,
  POPULATION_SERIES_CODE,
  SERIES_CODES,
} from './catalogue';
export { describeBandName, describeColours, describeLegendHeadline } from './headline';
export type { ColoursRequest, GetCountryName, HeadlineText } from './headline';
export { NO_DATA_FILL, NO_OUTPUT_FILL } from './colors';
export {
  CHANGE_WINDOWS,
  createChangeLens,
  createLevelLens,
  getMode,
  getOutputKind,
  hasChange,
  hasChangeMap,
  hasLevelMap,
  hasModeSwitch,
  hasMarkedEstimates,
  hasStatuses,
  isAmount,
  isGrowth,
  isOutput,
  isQuarterly,
  isSparse,
  isStatusIndicatorId,
} from './lens';
export {
  countFirstStatus,
  countStatuses,
  findStatusSpan,
  getStatusColor,
  listPlaceCountries,
  listStatusChanges,
  listStatusRuns,
} from './statuses';
export type { StatusChange, StatusCount, StatusRun, StatusSpan } from './statuses';
export { describeSinceYear, getFigureTitle } from './statusWording';
export { getHistory, hasProduced } from './series';
export { getCoverage } from './coverage';
export type { Coverage, YearRange } from './coverage';
export { searchIndicators } from './searchIndicators';
export { isMainIndicator } from './collections';
export { KEY_MARKS, listKinds } from './kinds';
export { countThemes, listGroups, listSections, stepGroup } from './finder';
export type { FinderGroup, FinderGroupId, FinderSection } from './finder';
export { explainIndicator, getSeriesFacts } from './explanation';
export type { Explanation, SeriesFacts } from './explanation';
export { LATEST_PERIODS } from './latestPeriods';
export { comparePeriods, getYear } from './periods';
export type { Period, PeriodSpan } from './periods';
export { isEstimate } from './measurements';
export type { Measurement } from './measurements';
export type { FigureSource, SpansById } from './figures';
export { getBands, getBandIndex } from './bands';
export type { Band, ScaleTick } from './bands';
export {
  formatAxisValue,
  formatChange,
  formatFigure,
  formatFloor,
  formatLevel,
  formatPopulation,
  formatShownValue,
  formatSource,
  formatTick,
  formatValue,
  formatWithUnit,
  getAxisUnit,
  getPeriodLabel,
} from './format';
export type { AxisUnit } from './format';
export { loadSeries, SeriesError } from './loadSeries';
export type { SeriesErrorReason } from './loadSeries';
export { createSeriesLoader } from './seriesLoader';
export type { LoadedSeries, SeriesLoader } from './seriesLoader';
export { buildIndicatorView } from './indicatorView';
export type {
  CountedBand,
  Extreme,
  Extremes,
  IndicatorView,
  WorldMarker,
} from './indicatorView';
export {
  buildCountryView,
  getChangeSpan,
  getComparisonPeriod,
  getHeadline,
  getLastYear,
  LISTED_LEVELS,
  needsBothPeriods,
  readCountryValues,
} from './countryView';
export type {
  ChangeEnds,
  CountryHistories,
  CountryFact,
  CountryHistory,
  CountryRank,
  CountryValue,
  CountryView,
  DatedText,
  Headline,
  QuarterlyHistory,
} from './countryView';
export { buildComparison, COMPARED_LEVELS } from './comparison';
export type { ComparisonCell, ComparisonRequest, ComparisonRow } from './comparison';
export {
  buildLedger,
  describeLedgerPeriod,
  getFirstRank,
  hasChangeEnds,
  hasOwnPeriods,
  LEDGER_GROUPS,
} from './ledger';
export type { LedgerEntry, LedgerGroup } from './ledger';
export { isQuarter } from './periods';
export { WORLD_CODE } from './series';
export {
  capitalize,
  describeBandRange,
  describeCountry,
  describeHeadline,
  describeMissing,
  describeUnit,
  getSeriesTitle,
  markEstimate,
} from './wording';
export { describeFigureOption, describeWhen, getSpanEnds, isPastFigure } from './whenLabel';
export type { FigureOption, WhenLabel } from './whenLabel';
export { getWhenOptions } from './whenOptions';
export type {
  ChangeKind,
  FigureKind,
  FrequencyPair,
  NoChangeReason,
  SpanOption,
  WhenOptions,
} from './whenOptions';
export { getCountryCodes } from './neighbours';
export {
  isPeerGroupId,
  listPeerGroups,
  listPeers,
  listPlainLists,
  PEERS_LIST,
  pickPeerList,
} from './peers';
export type {
  CountryPeers,
  OtherPeerListId,
  Peer,
  PeerListId,
  PeerNote,
  PeerReason,
  PeersByCode,
} from './peers';
export { describePeerPlace } from './peerPlace';
export { describePeerChoice, getPeerListName, listPeerNotes } from './peerWording';
export type { PeerChoiceText, PeerNotes } from './peerWording';
export {
  BLOC_IDS,
  GROUP_IDS,
  isPlaceId,
  isPowerId,
  isRegionId,
  listPlacesOf,
  PLACE_IDS,
  POWER_IDS,
  REGION_IDS,
  WORLD_PLACE,
} from './places';
export type { BlocId, GroupId, ListedId, Place, PlaceId, PlacesById, PowerId, RegionId } from './places';
export type { ChangeSpan, JudgedSpan, JudgedVerdict, UnjudgedVerdict, Verdict } from './verdict';
export type { PlaceChange, PlaceCoverage, PlaceFigure, PlaceMethod } from './placeFigures';
export type { MemberCounts, MemberReport } from './placeMembers';
export {
  createPlaceReader,
  getJudgedSpan,
  getPlaceIndicator,
  isComputedWorld,
  readMembers,
  PLACE_INDICATORS,
} from './placeReport';
export type {
  MembersReport,
  PlaceReport,
  PlaceReports,
  PlaceRequest,
  PlaceVerdict,
  ReadPlaces,
  VerdictGap,
} from './placeReport';
export {
  describeGap,
  describeMemberCounts,
  describePlaceBasis,
  describePlaceMove,
  describePlaceSpan,
  describeReportBasis,
  formatMemberChange,
  formatPlaceChange,
  formatPlaceFigure,
  getPlaceName,
} from './placeWording';
export type { FigureText, MemberCountText, MemberPart } from './placeWording';
export { tallyVerdicts } from './verdictTally';
export type { GapTally, JudgedTally, UnjudgedTally, VerdictTally } from './verdictTally';
export { createYearCounter } from './yearTallies';
export type { CountYears, YearTally } from './yearTallies';
export {
  buildPlaceLines,
  hasGoodDirection,
  LINE_SETS,
  listCountryClusters,
  listLevelBands,
  listLevelEnds,
  listLinePlaces,
  listMovers,
  PLACE_SETS,
} from './worldReport';
export type {
  CountryCluster,
  CountryClusterId,
  LevelBand,
  LevelEnds,
  LevelEntry,
  LineSet,
  Movers,
  PlaceLine,
  PlaceLines,
  PlaceSet,
  PlaceSetId,
} from './worldReport';
export {
  isReportFilter,
  listReportIndicators,
  listReportThemes,
  REPORT_GROUPS,
} from './reportFilter';
export type { ReportFilter, ReportGroup, ReportTheme } from './reportFilter';
