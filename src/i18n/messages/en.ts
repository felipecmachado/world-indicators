import type { Continent } from '../../data/types';
import type {
  IndicatorCategory,
  IndicatorId,
  IndicatorMode,
  SeriesSource,
  ValueStyle,
} from '../../indicators/types';
import type { Language } from '../languages';
import type {
  ChangeEndPhrase,
  ChangePhrase,
  ChartPhrase,
  Direction,
  EstimatedChangePhrase,
  EstimatedLevelPhrase,
  EstimatedSteadyPhrase,
  GrowthPhrase,
  IndicatorWords,
  LevelPhrase,
  PopulationScale,
  RankEnd,
  RankPhrase,
  SteadyPhrase,
  UnitWords,
} from '../phrases';

interface MoveWords {
  verb: string;
  participle: string;
  superlative: string;
  lesser: string;
}

interface Grammar {
  subject: string;
  moves: Record<Direction, MoveWords>;
}

const RISE_AND_FALL: Record<Direction, MoveWords> = {
  rise: { verb: 'rose', participle: 'risen', superlative: 'largest rise', lesser: 'a smaller rise' },
  fall: { verb: 'fell', participle: 'fallen', superlative: 'largest fall', lesser: 'a smaller fall' },
};
const GROWTH: Record<Direction, MoveWords> = {
  rise: {
    verb: 'grew',
    participle: 'grown',
    superlative: 'fastest growth',
    lesser: 'slower growth',
  },
  fall: {
    verb: 'shrank',
    participle: 'shrunk',
    superlative: 'sharpest contraction',
    lesser: 'a milder contraction',
  },
};
const UNEMPLOYMENT: Grammar = { subject: 'Unemployment', moves: RISE_AND_FALL };
const GDP_PER_CAPITA: Grammar = { subject: 'GDP per capita', moves: GROWTH };
const INFLATION: Grammar = { subject: 'Inflation', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = { subject: 'Life expectancy', moves: RISE_AND_FALL };
const GDP: Grammar = { subject: 'GDP', moves: GROWTH };
const POVERTY: Grammar = { subject: 'The poverty rate', moves: RISE_AND_FALL };
const INEQUALITY: Grammar = { subject: 'The Gini index', moves: RISE_AND_FALL };
const HOMICIDE_RATE: Grammar = { subject: 'The homicide rate', moves: RISE_AND_FALL };
const FERTILITY: Grammar = { subject: 'The fertility rate', moves: RISE_AND_FALL };
const MEDIAN_AGE: Grammar = { subject: 'The median age', moves: RISE_AND_FALL };

const GRAMMAR: Record<IndicatorId, Grammar> = {
  unemployment: UNEMPLOYMENT,
  'unemployment-quarterly': UNEMPLOYMENT,
  'gdp-per-capita': GDP_PER_CAPITA,
  'gdp-per-capita-growth': GDP_PER_CAPITA,
  'gdp-growth': GDP,
  inflation: INFLATION,
  'life-expectancy': LIFE_EXPECTANCY,
  poverty: POVERTY,
  inequality: INEQUALITY,
  'homicide-rate': HOMICIDE_RATE,
  fertility: FERTILITY,
  'median-age': MEDIAN_AGE,
};
const CHANGE_GRAMMAR: Record<IndicatorId, Grammar> = {
  ...GRAMMAR,
  'gdp-per-capita': { subject: 'GDP per capita', moves: RISE_AND_FALL },
  'gdp-per-capita-growth': { subject: 'GDP per capita growth', moves: RISE_AND_FALL },
  'gdp-growth': { subject: 'GDP growth', moves: RISE_AND_FALL },
};

const ORDINAL_RULES = new Intl.PluralRules('en-US', { type: 'ordinal' });
const ORDINAL_SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'st',
  two: 'nd',
  few: 'rd',
};
const VALUE_UNITS: Record<ValueStyle, string> = {
  percent: '',
  'percent-change': '',
  years: '',
  money: '',
  index: '',
  'per-100k': 'per 100,000 people',
  births: 'births per woman',
};
const CHANGE_UNITS: Record<ValueStyle, string> = {
  ...VALUE_UNITS,
  percent: 'points',
  years: 'years',
  index: 'points',
};
const LIST = new Intl.ListFormat('en-US');

function formatOrdinal(value: number): string {
  return `${value}${ORDINAL_SUFFIXES[ORDINAL_RULES.select(value)] ?? 'th'}`;
}

function describeRivals({ total, isSurveyOnly }: RankPhrase): string {
  return isSurveyOnly ? `${total} countries with survey figures` : `${total} countries`;
}

function describeRank(rank: RankPhrase, superlative: string): string {
  const joint = rank.tiedWith > 0 ? 'joint ' : '';
  const ordinal = rank.position === 1 ? '' : `${formatOrdinal(rank.position)} `;
  return `the ${joint}${ordinal}${superlative} among ${describeRivals(rank)}`;
}

function describeMoveRank(rank: RankPhrase, { superlative, lesser }: MoveWords): string {
  return rank.isBehindMost
    ? `${lesser} than in ${rank.position - 1} of ${describeRivals(rank)}`
    : describeRank(rank, superlative);
}

function describeEnd({ value, period }: ChangeEndPhrase): string {
  return period === null ? value : `${value} in ${period}`;
}

function describeGap(estimatedPeriods: readonly string[]): string {
  return estimatedPeriods.length > 1
    ? 'ILO estimate: there is no national survey figure for these years.'
    : `ILO estimate: there is no national survey figure for ${estimatedPeriods[0]}.`;
}

export const en = {
  language: 'en' as Language,
  locale: 'en-US',
  brand: 'World Indicators',
  quarterLetter: 'Q',
  units: { currency: 'US$', percent: '%', thousand: 'k', years: ' years' } as UnitWords,
  getValueUnit: (style: ValueStyle, _value: number) => VALUE_UNITS[style],
  getChangeUnit: (style: ValueStyle, _value: number | null) => CHANGE_UNITS[style],
  populationScales: [
    { from: 1e9, divisor: 1e9, minDecimals: 1, maxDecimals: 2, unit: ' billion' },
    { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' million' },
  ] as readonly PopulationScale[],

  indicators: {
    unemployment: {
      name: 'Unemployment',
      unit: '% of labour force',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate',
    },
    'unemployment-quarterly': {
      name: 'Unemployment, quarterly',
      unit: '% of labour force',
      low: 'Lower',
      high: 'Higher',
      keywords: 'latest quarter rate quarterly',
    },
    'gdp-per-capita': {
      name: 'GDP per capita',
      unit: 'current US$',
      low: 'Lower',
      high: 'Higher',
      keywords: '',
    },
    'gdp-per-capita-growth': {
      name: 'GDP per capita growth',
      unit: 'annual % change',
      low: 'Shrinking',
      high: 'Growing',
      keywords: '',
    },
    'gdp-growth': {
      name: 'GDP growth',
      unit: 'annual % change',
      low: 'Shrinking',
      high: 'Growing',
      keywords: 'gross domestic product',
    },
    inflation: {
      name: 'Inflation',
      unit: 'consumer prices, annual %',
      low: 'Lower',
      high: 'Higher',
      keywords: '',
    },
    'life-expectancy': {
      name: 'Life expectancy',
      unit: 'years at birth',
      low: 'Shorter',
      high: 'Longer',
      keywords: '',
    },
    poverty: {
      name: 'Poverty',
      unit: '% of people below $3.00 a day (2021 PPP)',
      low: 'Lower',
      high: 'Higher',
      keywords: 'poor extreme',
    },
    inequality: {
      name: 'Inequality (Gini index)',
      unit: 'from 0, everyone equal, to 100',
      low: 'More equal',
      high: 'Less equal',
      keywords: 'income',
    },
    'homicide-rate': {
      name: 'Homicide rate',
      unit: 'homicides per 100,000 people',
      low: 'Lower',
      high: 'Higher',
      keywords: 'murder crime violence',
    },
    fertility: {
      name: 'Fertility',
      unit: 'births per woman',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate children',
    },
    'median-age': {
      name: 'Median age',
      unit: 'years',
      low: 'Younger',
      high: 'Older',
      keywords: 'old young ageing aging',
    },
  } as Record<IndicatorId, IndicatorWords>,
  categories: {
    labour: 'Labour',
    economy: 'Economy',
    health: 'Health',
    society: 'Society',
    population: 'Population',
  } as Record<IndicatorCategory, string>,
  changeUnits: {
    percent: 'percentage points',
    'percent-change': '% change',
    money: 'current US$',
    years: 'years',
    index: 'points',
    'per-100k': 'homicides per 100,000 people',
    births: 'births per woman',
  } as Record<ValueStyle, string>,
  population: 'Population',
  continents: {
    Africa: 'Africa',
    Asia: 'Asia',
    Europe: 'Europe',
    'North America': 'North America',
    'South America': 'South America',
    Oceania: 'Oceania',
    'Seven seas (open ocean)': 'Seven seas',
  } as Record<Continent, string>,

  noData: 'No data',
  world: 'World',
  estimate: 'Estimate',
  markEstimate: (value: string) => `${value} est.`,

  describeRange: (from: string | null, to: string | null) => {
    if (from !== null && to !== null) return `${from} to ${to}`;
    if (to !== null) return `below ${to}`;
    return from === null ? 'any value' : `${from} or more`;
  },
  describeChangeUnit: (from: string, to: string, unit: string) => `${from} → ${to}, ${unit}`,
  describeQuarterUnit: (from: string, to: string, unit: string) =>
    `Latest quarter, ${from} to ${to}, ${unit}`,
  describeLatestFigure: (from: string, to: string) => `latest figure, ${from}–${to}`,

  inPeriod: (period: string) => `in ${period}`,
  sincePeriod: (period: string) => `since ${period}`,
  betweenPeriods: (from: string, to: string) => `from ${from} to ${to}`,
  againstYearsEarlier: (years: number) =>
    `against ${years} ${years === 1 ? 'year' : 'years'} earlier`,
  estimatedCaption: (caption: string) => `${caption}, ILO estimate`,

  describeLevel: ({ indicatorId, value, period, end, rank }: LevelPhrase) =>
    `${GRAMMAR[indicatorId].subject} was ${value} in ${period}, ${describeRank(rank, end)}.`,
  describeChange: ({ indicatorId, direction, amount, from, to, rank }: ChangePhrase) => {
    const { subject, moves } = CHANGE_GRAMMAR[indicatorId];
    const { verb } = moves[direction];
    const move = amount === null ? verb : `${verb} ${amount},`;
    const ends = `from ${describeEnd(from)} to ${describeEnd(to)}`;
    return `${subject} ${move} ${ends}, ${describeMoveRank(rank, moves[direction])}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }: SteadyPhrase) =>
    `${CHANGE_GRAMMAR[indicatorId].subject} held steady at ${value} between ${from} and ${to}.`,
  describeGrowth: ({ indicatorId, direction, value, period, rank }: GrowthPhrase) => {
    const { subject, moves } = GRAMMAR[indicatorId];
    const ranking = describeMoveRank(rank, moves[direction]);
    return `${subject} ${moves[direction].verb} ${value} in ${period}, ${ranking}.`;
  },
  describeStandstill: (indicatorId: IndicatorId, period: string) =>
    `${GRAMMAR[indicatorId].subject} barely changed in ${period}.`,
  describeEstimatedLevel: (phrase: EstimatedLevelPhrase) => {
    const { indicatorId, value, period, estimatedPeriods } = phrase;
    const { subject } = GRAMMAR[indicatorId];
    return `${subject} is estimated at ${value} in ${period}. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedChange: (phrase: EstimatedChangePhrase) => {
    const { indicatorId, direction, from, to, estimatedPeriods } = phrase;
    const { subject, moves } = CHANGE_GRAMMAR[indicatorId];
    const ends = `from ${describeEnd(from)} to ${describeEnd(to)}`;
    const change = `${subject} is estimated to have ${moves[direction].participle} ${ends}.`;
    return `${change} ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: (phrase: EstimatedSteadyPhrase) => {
    const { indicatorId, value, from, to, estimatedPeriods } = phrase;
    const { subject } = CHANGE_GRAMMAR[indicatorId];
    const steady = `${subject} is estimated to have held steady at ${value} between ${from} and ${to}.`;
    return `${steady} ${describeGap(estimatedPeriods)}`;
  },
  describeBreaks: (periods: readonly string[]) => {
    const breaks = periods.length > 1 ? 'breaks' : 'a break';
    return `ILOSTAT marks ${breaks} in this series in ${LIST.format(periods)}, so the change may not be comparable.`;
  },

  timeline: 'Timeline',
  showTimeline: 'Move through the years',
  noTimeline: 'Not for quarterly figures',
  yearShown: 'Year shown on the map',
  playYears: 'Play the years',
  pauseYears: 'Pause',
  latestYear: 'Latest',

  legend: 'Legend',
  collapseLegend: 'Collapse legend',
  showLegend: 'Show legend',
  chooseMode: 'What the map shows',
  modes: { level: 'Level', change: 'Change' } as Record<IndicatorMode, string>,
  chooseWindow: 'Change over how many years',
  windowBefore: 'Over',
  windowAfter: 'years',
  falling: 'Falling',
  rising: 'Rising',
  showDetails: 'Show distribution and details',
  hideDetails: 'Hide details',
  loadingData: 'Loading the indicator data…',
  dataFailed: 'The indicator data could not be loaded.',
  mapFailed: 'The map could not be loaded. Reload the page to try again.',
  tryAgain: 'Try again',
  describeBand: (countryCount: number, range: string) =>
    `${countryCount} ${countryCount === 1 ? 'country' : 'countries'}: ${range}`,
  describeCoverage: (withData: number) =>
    `${withData} countries with data. Pick a bar to read its band.`,
  countEstimates: (estimateCount: number, withData: number) =>
    `Estimate: ${estimateCount} of the ${withData} countries`,
  countNoData: (withoutData: number) => `No data: ${withoutData} countries and territories`,
  describeSource: (source: string) => `Source: ${source}`,
  sources: {
    'world-bank': 'World Bank',
    'ilo-modelled': 'ILO modelled estimates',
    'ilostat-quarterly': 'ILOSTAT, national quarterly figures',
    'un-population': 'UN World Population Prospects 2024, via Our World in Data',
  } as Record<SeriesSource, string>,

  findIndicator: 'Find an indicator',
  searchPlaceholder: 'Find an indicator: unemployment, inflation, life…',
  searchResults: 'Indicators',
  searchEmpty: 'No indicator has that name.',
  searchEnterHint: 'Enter picks the highlighted indicator',
  searchEscapeHint: 'Esc closes',
  changeIndicator: 'Change indicator',
  chooseLanguage: 'Language',
  copyLink: 'Copy link',
  toThisView: 'To this view',
  copyLinkTo: (names: string) => `Copy link: ${names}`,
  linkCopied: (names: string) => `Link copied: ${names}`,
  copyByHand: 'Copy this link',
  closeLink: 'Close the link',

  tools: 'Tools',

  ledger: 'Ledger',
  showLedger: 'Rank the countries',
  closeLedger: 'Close the ledger',
  chooseRegion: 'Region',
  allRegions: 'All regions',
  findCountry: 'Find a country',
  noCountryFound: 'No country here has that name.',
  rankFrom: {
    lowest: 'Rank, from the lowest',
    highest: 'Rank, from the highest',
  } as Record<RankEnd, string>,
  country: 'Country',
  region: 'Region',
  year: 'Year',
  quarter: 'Quarter',
  from: 'From',
  to: 'To',
  changeIn: (unit: string) => (unit === '' ? 'Change' : `Change, ${unit}`),
  sinceYear: (year: string) => `Since ${year}`,
  figures: 'Figures',
  survey: 'Survey',
  unrankedEstimates: 'ILO estimates, not ranked',

  compare: 'Compare',
  compareCountries: 'Compare countries',
  showComparison: 'Side by side',
  closeComparison: 'Close the comparison',
  compareCountry: (country: string) => `Compare ${country} with other countries`,
  addCountry: 'Add country',
  removeCountry: (country: string) => `Remove ${country}`,
  countryLimit: 'Up to four countries',
  comparisonHint: 'Click countries on the map, or add one here.',
  comparedFigures: 'Figures side by side',
  changeBetween: (periods: string, unit: string) =>
    unit === '' ? `Change, ${periods}` : `Change, ${periods}, ${unit}`,
  changeOverYears: (years: number, unit: string) =>
    `Change over ${years} ${years === 1 ? 'year' : 'years'}${unit === '' ? '' : `, ${unit}`}`,
  changeOnYearEarlier: (unit: string) =>
    `Change on a year earlier${unit === '' ? '' : `, ${unit}`}`,

  describeMap: (indicatorName: string) => `World map coloured by ${indicatorName}`,
  mapZoom: 'Map zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  showWorld: 'Show the whole world',

  closeSheet: (country: string) => `Close the ${country} sheet`,
  noIndicatorData: 'No data for this indicator',
  noPeriodData: 'No data for this period',
  noChangeData: 'Not enough data to show the change',
  neighbours: 'Neighbours',
  otherIndicators: 'Other indicators',
  latestQuarter: 'latest quarter',
  onYearEarlier: (unit: string) => `${unit} on a year earlier`.trim(),

  chartFrequency: 'Chart frequency',
  annual: 'Annual',
  quarterly: 'Quarterly',
  quarterlyNote:
    'National quarterly figures, not seasonally adjusted. Compare a quarter with the same quarter a year earlier.',
  yearShownFor: (title: string) => `Year shown for ${title}`,
  quarterShownFor: (title: string) => `Quarter shown for ${title}`,
  valueInPeriod: (value: string, period: string) => `${value} in ${period}`,
  peakInPeriod: (value: string, period: string) => `a peak of ${value} in ${period}`,
  noDataFor: (name: string) => `${name}: no data`,
  noDataIn: (name: string, period: string) => `${name}: no data in ${period}`,
  withYearEarlier: (current: string, value: string | null) =>
    value === null ? `${current}, no figure a year earlier` : `${current}, ${value} a year earlier`,
  describeCountryChart: ({ title, country, from, to }: ChartPhrase) =>
    `${title}, ${country}, ${from} to ${to}.`,
  describeWorldChart: ({ title, country, from, to }: ChartPhrase) =>
    `${title}, ${country} and the world, ${from} to ${to}.`,
};

export type Messages = typeof en;
