import type { Continent } from '../../data/types';
import type {
  IndicatorCategory,
  IndicatorId,
  IndicatorMode,
  SeriesSource,
  OutputId,
  OutputStyle,
  ValueStyle,
} from '../../indicators/types';
import type { Language } from '../languages';
import type {
  AmountScale,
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
  NoOutputPhrase,
  OutputLevelPhrase,
  OutputStateWord,
  OutputTurn,
  OutputTurnPhrase,
  RankEnd,
  RankPhrase,
  SharePhrase,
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

interface OutputWords {
  product: string;
  measure: string;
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
const POPULATION_MOVES: Record<Direction, MoveWords> = {
  rise: GROWTH.rise,
  fall: { ...GROWTH.fall, superlative: 'fastest decline', lesser: 'a slower decline' },
};
const UNEMPLOYMENT: Grammar = { subject: 'Unemployment', moves: RISE_AND_FALL };
const GDP_PER_CAPITA: Grammar = { subject: 'GDP per capita', moves: GROWTH };
const INFLATION: Grammar = { subject: 'Inflation', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = { subject: 'Life expectancy', moves: RISE_AND_FALL };
const GDP: Grammar = { subject: 'GDP', moves: GROWTH };
const POVERTY: Grammar = { subject: 'The poverty rate', moves: RISE_AND_FALL };
const INEQUALITY: Grammar = { subject: 'The Gini index', moves: RISE_AND_FALL };
const HOMICIDE_RATE: Grammar = { subject: 'The homicide rate', moves: RISE_AND_FALL };
const POPULATION: Grammar = { subject: 'The population', moves: POPULATION_MOVES };
const FERTILITY: Grammar = { subject: 'The fertility rate', moves: RISE_AND_FALL };
const MEDIAN_AGE: Grammar = { subject: 'The median age', moves: RISE_AND_FALL };
const YOUTH_UNEMPLOYMENT: Grammar = { subject: 'Youth unemployment', moves: RISE_AND_FALL };
const WOMEN_IN_LABOUR_FORCE: Grammar = {
  subject: "Women's participation in the labour force",
  moves: RISE_AND_FALL,
};
const INFANT_MORTALITY: Grammar = { subject: 'The infant mortality rate', moves: RISE_AND_FALL };
const HEALTH_SPENDING: Grammar = {
  subject: 'Health spending as a share of GDP',
  moves: RISE_AND_FALL,
};
const WOMEN_IN_PARLIAMENT: Grammar = {
  subject: "Women's share of seats in parliament",
  moves: RISE_AND_FALL,
};
const AGED_65: Grammar = { subject: 'The share of people aged 65 and over', moves: RISE_AND_FALL };
const CO2: Grammar = { subject: 'The amount of CO2 emitted per person', moves: RISE_AND_FALL };
const OIL: Grammar = { subject: 'Oil production', moves: RISE_AND_FALL };
const GAS: Grammar = { subject: 'Natural gas production', moves: RISE_AND_FALL };
const COAL: Grammar = { subject: 'Coal production', moves: RISE_AND_FALL };
const ELECTRICITY: Grammar = {
  subject: 'Electricity generation per person',
  moves: RISE_AND_FALL,
};
const WHEAT: Grammar = { subject: 'Wheat production', moves: RISE_AND_FALL };
const RICE: Grammar = { subject: 'Rice production', moves: RISE_AND_FALL };
const SOYBEAN: Grammar = { subject: 'Soybean production', moves: RISE_AND_FALL };
const COFFEE: Grammar = { subject: 'Green coffee bean production', moves: RISE_AND_FALL };
const BEEF: Grammar = { subject: 'Beef and buffalo meat production', moves: RISE_AND_FALL };
const INTERNET_USERS: Grammar = { subject: 'The share of internet users', moves: RISE_AND_FALL };

const GRAMMAR: Record<IndicatorId, Grammar> = {
  unemployment: UNEMPLOYMENT,
  'unemployment-quarterly': UNEMPLOYMENT,
  'youth-unemployment': YOUTH_UNEMPLOYMENT,
  'women-in-labour-force': WOMEN_IN_LABOUR_FORCE,
  'gdp-per-capita': GDP_PER_CAPITA,
  'gdp-per-capita-growth': GDP_PER_CAPITA,
  'gdp-growth': GDP,
  inflation: INFLATION,
  'life-expectancy': LIFE_EXPECTANCY,
  'infant-mortality': INFANT_MORTALITY,
  'health-spending': HEALTH_SPENDING,
  poverty: POVERTY,
  inequality: INEQUALITY,
  'homicide-rate': HOMICIDE_RATE,
  'women-in-parliament': WOMEN_IN_PARLIAMENT,
  'population-growth': POPULATION,
  fertility: FERTILITY,
  'median-age': MEDIAN_AGE,
  'aged-65-and-over': AGED_65,
  'co2-per-person': CO2,
  'oil-production': OIL,
  'gas-production': GAS,
  'coal-production': COAL,
  'electricity-per-person': ELECTRICITY,
  'wheat-production': WHEAT,
  'rice-production': RICE,
  'soybean-production': SOYBEAN,
  'coffee-production': COFFEE,
  'beef-production': BEEF,
  'internet-users': INTERNET_USERS,
};
const CHANGE_GRAMMAR: Record<IndicatorId, Grammar> = {
  ...GRAMMAR,
  'gdp-per-capita': { subject: 'GDP per capita', moves: RISE_AND_FALL },
  'gdp-per-capita-growth': { subject: 'GDP per capita growth', moves: RISE_AND_FALL },
  'gdp-growth': { subject: 'GDP growth', moves: RISE_AND_FALL },
  'population-growth': { subject: 'Population growth', moves: RISE_AND_FALL },
};

const OUTPUT_WORDS: Record<OutputId, OutputWords> = {
  'oil-production': { product: 'oil', measure: 'barrels of oil a day' },
  'gas-production': { product: 'natural gas', measure: 'm³ of natural gas' },
  'coal-production': { product: 'coal', measure: 'tonnes of coal' },
  'wheat-production': { product: 'wheat', measure: 'tonnes of wheat' },
  'rice-production': { product: 'rice', measure: 'tonnes of rice' },
  'soybean-production': { product: 'soybeans', measure: 'tonnes of soybeans' },
  'coffee-production': { product: 'coffee', measure: 'tonnes of green coffee beans' },
  'beef-production': {
    product: 'beef or buffalo meat',
    measure: 'tonnes of beef and buffalo meat',
  },
};
const TAKES_ARTICLE =
  /^(United|Isle|Dominican|Central African|Democratic|Republic|French Southern|Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros)\b| (Islands|Territory|States)$/;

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
  'per-1000-births': 'per 1,000 live births',
  births: 'births per woman',
  tonnes: 'tonnes',
  kwh: 'kWh',
  'barrels-a-day': 'barrels a day',
  'cubic-metres': 'm³',
  'coal-tonnes': 'tonnes',
  'farm-tonnes': 'tonnes',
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

function describeRivals({ total, isSurveyOnly, isProducersOnly }: RankPhrase): string {
  if (isProducersOnly) return `${total} producing countries`;
  return isSurveyOnly ? `${total} countries with survey figures` : `${total} countries`;
}

function placeRank({ position, tiedWith }: RankPhrase, superlative: string): string {
  const joint = tiedWith > 0 ? 'joint ' : '';
  const ordinal = position === 1 ? '' : `${formatOrdinal(position)} `;
  return `the ${joint}${ordinal}${superlative}`;
}

function describeRank(rank: RankPhrase, superlative: string): string {
  return `${placeRank(rank, superlative)} among ${describeRivals(rank)}`;
}

function describeMoveRank(rank: RankPhrase, { superlative, lesser }: MoveWords): string {
  return rank.isBehindMost
    ? `${lesser} than in ${rank.position - 1} of ${describeRivals(rank)}`
    : describeRank(rank, superlative);
}

function describeShare({ value, isBelow }: SharePhrase): string {
  return `${isBelow ? 'less than ' : ''}${value} of world output`;
}

function openWithCountry(country: string): string {
  return TAKES_ARTICLE.test(country) ? `The ${country}` : country;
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
  ] as readonly AmountScale[],
  outputScales: {
    'barrels-a-day': [
      { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
    ],
    'cubic-metres': [
      { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' billion' },
      { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' billion' },
      { from: 0.0009995, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 1e-6, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
    ],
    'coal-tonnes': [
      { from: 99950, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
    ],
    'farm-tonnes': [
      { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
      { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 1, unit: '' },
    ],
  } as Record<OutputStyle, readonly AmountScale[]>,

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
    'youth-unemployment': {
      name: 'Youth unemployment',
      unit: '% of labour force aged 15 to 24',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate young people jobless',
    },
    'women-in-labour-force': {
      name: 'Women in the labour force',
      unit: '% of women aged 15 and over',
      low: 'Lower',
      high: 'Higher',
      keywords: 'female participation work jobs gender',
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
    'infant-mortality': {
      name: 'Infant mortality',
      unit: 'deaths before age one per 1,000 live births',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate babies children child death',
    },
    'health-spending': {
      name: 'Health spending',
      unit: '% of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'expenditure healthcare medical',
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
    'women-in-parliament': {
      name: 'Women in parliament',
      unit: '% of seats in the single or lower chamber',
      low: 'Lower',
      high: 'Higher',
      keywords: 'female politics gender congress',
    },
    'population-growth': {
      name: 'Population growth',
      unit: 'annual % change',
      low: 'Shrinking',
      high: 'Growing',
      keywords: 'rate increase decline demography',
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
    'aged-65-and-over': {
      name: 'Population aged 65 and over',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'old elderly seniors ageing aging',
    },
    'co2-per-person': {
      name: 'CO2 emissions per person',
      unit: 'tonnes a year, excluding land use',
      low: 'Lower',
      high: 'Higher',
      keywords: 'carbon dioxide climate greenhouse capita',
    },
    'oil-production': {
      name: 'Oil production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'petroleum crude barrels energy fuel',
    },
    'gas-production': {
      name: 'Natural gas production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'energy fuel fossil',
    },
    'coal-production': {
      name: 'Coal production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'energy fuel fossil mining',
    },
    'electricity-per-person': {
      name: 'Electricity generation per person',
      unit: 'kWh per person a year',
      low: 'Lower',
      high: 'Higher',
      keywords: 'power energy capita',
    },
    'wheat-production': {
      name: 'Wheat production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop cereal grain food',
    },
    'rice-production': {
      name: 'Rice production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop cereal grain food',
    },
    'soybean-production': {
      name: 'Soybean production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop soya soy oilseed food',
    },
    'coffee-production': {
      name: 'Coffee production',
      unit: 'share of world output, green coffee beans',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop',
    },
    'beef-production': {
      name: 'Beef production',
      unit: 'share of world output, buffalo meat included',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming livestock cattle buffalo meat food',
    },
    'internet-users': {
      name: 'Internet users',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'online web access digital',
    },
  } as Record<IndicatorId, IndicatorWords>,
  categories: {
    labour: 'Labour',
    economy: 'Economy',
    health: 'Health',
    society: 'Society',
    population: 'Population',
    environment: 'Environment',
    energy: 'Energy',
    agriculture: 'Agriculture',
    technology: 'Technology',
  } as Record<IndicatorCategory, string>,
  changeUnits: {
    percent: 'percentage points',
    'percent-change': '% change',
    money: 'current US$',
    years: 'years',
    index: 'points',
    'per-100k': 'homicides per 100,000 people',
    'per-1000-births': 'deaths per 1,000 live births',
    births: 'births per woman',
    tonnes: 'tonnes per person',
    kwh: 'kWh per person',
    'barrels-a-day': 'barrels a day',
    'cubic-metres': 'm³',
    'coal-tonnes': 'tonnes',
    'farm-tonnes': 'tonnes',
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
  noOutput: 'None',
  outputStates: { none: 'None', started: 'Started', stopped: 'Stopped' } as Record<
    OutputStateWord,
    string
  >,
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
  inNeitherPeriod: (from: string, to: string) => `in ${from} or ${to}`,
  producingBetween: (_turn: OutputTurn, from: string, to: string) =>
    `producing between ${from} and ${to}`,
  estimatedCaption: (caption: string) => `${caption}, ILO estimate`,

  describeLevel: ({ indicatorId, value, period, end, rank }: LevelPhrase) =>
    `${GRAMMAR[indicatorId].subject} was ${value} in ${period}, ${describeRank(rank, end)}.`,
  describeChange: ({ indicatorId, direction, amount, from, to, rank }: ChangePhrase) => {
    const { subject, moves } = CHANGE_GRAMMAR[indicatorId];
    const { verb } = moves[direction];
    const move = amount === null ? verb : `${verb} ${amount},`;
    const start = from === null ? '' : `from ${describeEnd(from)} `;
    return `${subject} ${move} ${start}to ${describeEnd(to)}, ${describeMoveRank(rank, moves[direction])}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }: SteadyPhrase) =>
    `${CHANGE_GRAMMAR[indicatorId].subject} held steady at ${value} between ${from} and ${to}.`,
  describeOutputLevel: ({ indicatorId, country, amount, period, share, rank }: OutputLevelPhrase) => {
    const { measure } = OUTPUT_WORDS[indicatorId];
    const output = `${openWithCountry(country)} produced ${amount} ${measure} in ${period}`;
    return `${output}, ${describeShare(share)}, ${placeRank(rank, 'largest producer')}.`;
  },
  describeNoOutput: ({ indicatorId, country, from, to }: NoOutputPhrase) => {
    const { product } = OUTPUT_WORDS[indicatorId];
    const when = from === null ? to : `${from} or ${to}`;
    return `${openWithCountry(country)} produced no ${product} in ${when}.`;
  },
  describeStartedOutput: ({ indicatorId, country, value, from, to }: OutputTurnPhrase) =>
    `${openWithCountry(country)} produced no ${OUTPUT_WORDS[indicatorId].product} in ${from} and ${value} in ${to}.`,
  describeStoppedOutput: ({ indicatorId, country, amount, from, to }: OutputTurnPhrase) =>
    `${openWithCountry(country)} produced ${amount} ${OUTPUT_WORDS[indicatorId].measure} in ${from} and none in ${to}.`,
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
  describeProducers: (producerCount: number) =>
    `${producerCount} producing countries. Pick a bar to read its band.`,
  countNoOutput: (noOutputCount: number) => `None: ${noOutputCount} countries produce none`,
  describeWorldOutput: (value: string, period: string) => `World total: ${value} in ${period}`,
  countEstimates: (estimateCount: number, withData: number) =>
    `Estimate: ${estimateCount} of the ${withData} countries`,
  countNoData: (withoutData: number) => `No data: ${withoutData} countries and territories`,
  describeSource: (source: string) => `Source: ${source}`,
  sources: {
    'world-bank': 'World Bank',
    'ilo-modelled': 'ILO modelled estimates',
    'ilostat-quarterly': 'ILOSTAT, national quarterly figures',
    'un-population': 'UN World Population Prospects 2024, via Our World in Data',
    'world-bank-child-mortality':
      'UN Inter-agency Group for Child Mortality Estimation, via World Bank',
    'world-bank-who': 'WHO Global Health Expenditure Database, via World Bank',
    'world-bank-itu': 'ITU, via World Bank',
    'world-bank-edgar': 'EDGAR, European Commission JRC, via World Bank',
    'world-bank-ipu': 'Inter-Parliamentary Union, via World Bank',
    'world-bank-un-population': 'UN World Population Prospects, via World Bank',
    eia: 'U.S. Energy Information Administration',
    'eia-per-person':
      'World Bank (population); U.S. Energy Information Administration',
    fao: 'FAO, FAOSTAT (Crops and livestock products), via Our World in Data',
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

  openFullPage: 'Open full page',
  backToMap: 'Back to map',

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
  unrankedStarted: 'Started producing, not ranked',
  unrankedNoOutput: 'No production, not ranked',
  worldShare: 'World share',

  compare: 'Compare',
  compareCountries: 'Compare countries',
  showComparison: 'Side by side',
  closeComparison: 'Close the comparison',
  compareCountry: (country: string) => `Compare ${country} with other countries`,
  addCountry: 'Add country',
  removeCountry: (country: string) => `Remove ${country}`,
  countryLimit: 'Up to ten countries',
  comparisonHint: 'Click countries on the map, or add one here.',
  addComparedHint: 'Add countries to see them side by side.',
  seeAllCountries: (count: number) => `See all ${count} countries`,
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
  noFigure: 'no figure',
  noFigureThisYear: (name: string) => `${name}: no figure for this year`,
  bridgedYears: 'Dotted: no figure for those years',
  bridgedQuarters: 'Dotted: no figure for those quarters',
  withYearEarlier: (current: string, value: string | null) =>
    value === null ? `${current}, no figure a year earlier` : `${current}, ${value} a year earlier`,
  describeCountryChart: ({ title, country, from, to }: ChartPhrase) =>
    `${title}, ${country}, ${from} to ${to}.`,
  describeWorldChart: ({ title, country, from, to }: ChartPhrase) =>
    `${title}, ${country} and the world, ${from} to ${to}.`,
};

export type Messages = typeof en;
