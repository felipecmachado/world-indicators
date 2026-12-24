import type { DivergingScale, Indicator, ScaleCaptions } from './types';

export interface HistoryCodes {
  annual: string;
  quarterly: string | null;
}

export const POPULATION_SERIES_CODE = 'SP.POP.TOTL';
export const UNEMPLOYMENT_SERIES_CODE = 'UNE_2EAP_SEX_AGE_RT_A';
export const QUARTERLY_UNEMPLOYMENT_SERIES_CODE = 'UNE_DEAP_SEX_AGE_RT_Q';

const UNEMPLOYMENT_THRESHOLDS: readonly number[] = [3, 5, 8, 12, 20];
const LEVEL_CAPTIONS: ScaleCaptions = { low: 'Lower', high: 'Higher' };
const TREND_CAPTIONS: ScaleCaptions = { low: 'Falling', high: 'Rising' };
const RISE_AND_FALL: Pick<DivergingScale, 'rise' | 'fall'> = {
  rise: { verb: 'rose', participle: 'risen', superlative: 'largest rise', lesser: 'a smaller rise' },
  fall: { verb: 'fell', participle: 'fallen', superlative: 'largest fall', lesser: 'a smaller fall' },
};

export const INDICATORS: readonly Indicator[] = [
  {
    id: 'unemployment-rate',
    name: 'Unemployment rate',
    subject: 'Unemployment',
    category: 'Labour',
    kind: 'level',
    seriesCode: UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'latest' },
    unit: '% of labour force',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: UNEMPLOYMENT_THRESHOLDS, captions: LEVEL_CAPTIONS },
  },
  {
    id: 'unemployment-trend',
    name: 'Unemployment trend',
    subject: 'Unemployment',
    category: 'Labour',
    kind: 'trend',
    seriesCode: UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'change', spanYears: 3 },
    unit: 'percentage points',
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-2, -1, -0.25, 0.25, 1, 2],
      captions: TREND_CAPTIONS,
      goodDirection: 'down',
      ...RISE_AND_FALL,
    },
  },
  {
    id: 'unemployment-latest-quarter',
    name: 'Unemployment rate, latest quarter',
    subject: 'Unemployment',
    category: 'Labour',
    keywords: 'quarterly',
    kind: 'level',
    seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'latest-quarter' },
    unit: '% of labour force',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: UNEMPLOYMENT_THRESHOLDS, captions: LEVEL_CAPTIONS },
  },
  {
    id: 'unemployment-quarter-change',
    name: 'Unemployment, change on a year earlier',
    subject: 'Unemployment',
    category: 'Labour',
    keywords: 'quarterly trend',
    kind: 'trend',
    seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'quarter-change' },
    unit: 'percentage points',
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-1, -0.5, -0.25, 0.25, 0.5, 1],
      captions: TREND_CAPTIONS,
      goodDirection: 'down',
      ...RISE_AND_FALL,
    },
  },
  {
    id: 'gdp-per-capita',
    name: 'GDP per capita',
    subject: 'GDP per capita',
    category: 'Economy',
    kind: 'level',
    seriesCode: 'NY.GDP.PCAP.CD',
    measure: { type: 'latest' },
    unit: 'current US$',
    valueStyle: 'money',
    scale: {
      type: 'sequential',
      thresholds: [1500, 4000, 10000, 25000, 50000],
      captions: LEVEL_CAPTIONS,
    },
  },
  {
    id: 'gdp-per-capita-growth',
    name: 'GDP per capita growth',
    subject: 'GDP per capita',
    category: 'Economy',
    kind: 'trend',
    seriesCode: 'NY.GDP.PCAP.KD.ZG',
    measure: { type: 'latest' },
    unit: 'annual % change',
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-3, -1, 1, 3],
      captions: { low: 'Shrinking', high: 'Growing' },
      goodDirection: 'up',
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
    },
  },
  {
    id: 'inflation',
    name: 'Inflation',
    subject: 'Inflation',
    category: 'Economy',
    kind: 'level',
    seriesCode: 'FP.CPI.TOTL.ZG',
    measure: { type: 'latest' },
    unit: 'consumer prices, annual %',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [2, 4, 6, 10, 20], captions: LEVEL_CAPTIONS },
  },
  {
    id: 'inflation-trend',
    name: 'Inflation trend',
    subject: 'Inflation',
    category: 'Economy',
    kind: 'trend',
    seriesCode: 'FP.CPI.TOTL.ZG',
    measure: { type: 'change', spanYears: 3 },
    unit: 'percentage points',
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-5, -2, -0.5, 0.5, 2, 5],
      captions: TREND_CAPTIONS,
      goodDirection: 'down',
      ...RISE_AND_FALL,
    },
  },
  {
    id: 'life-expectancy',
    name: 'Life expectancy',
    subject: 'Life expectancy',
    category: 'Health',
    kind: 'level',
    seriesCode: 'SP.DYN.LE00.IN',
    measure: { type: 'latest' },
    unit: 'years at birth',
    valueStyle: 'years',
    scale: {
      type: 'sequential',
      thresholds: [60, 65, 70, 75, 80],
      captions: { low: 'Shorter', high: 'Longer' },
    },
  },
  {
    id: 'life-expectancy-trend',
    name: 'Life expectancy trend',
    subject: 'Life expectancy',
    category: 'Health',
    kind: 'trend',
    seriesCode: 'SP.DYN.LE00.IN',
    measure: { type: 'change', spanYears: 5 },
    unit: 'years',
    valueStyle: 'years',
    scale: {
      type: 'diverging',
      thresholds: [-1, -0.25, 0.25, 1],
      captions: TREND_CAPTIONS,
      goodDirection: 'up',
      ...RISE_AND_FALL,
    },
  },
];

export const SERIES_CODES: readonly string[] = [
  ...new Set([...INDICATORS.map((indicator) => indicator.seriesCode), POPULATION_SERIES_CODE]),
];

export function findIndicator(id: string): Indicator | undefined {
  return INDICATORS.find((indicator) => indicator.id === id);
}

export function getHistoryCodes({ seriesCode }: Indicator): HistoryCodes {
  const hasQuarters =
    seriesCode === UNEMPLOYMENT_SERIES_CODE || seriesCode === QUARTERLY_UNEMPLOYMENT_SERIES_CODE;
  return hasQuarters
    ? { annual: UNEMPLOYMENT_SERIES_CODE, quarterly: QUARTERLY_UNEMPLOYMENT_SERIES_CODE }
    : { annual: seriesCode, quarterly: null };
}

export function searchIndicators(
  query: string,
  indicators: readonly Indicator[] = INDICATORS,
): Indicator[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return indicators.filter((indicator) => {
    const text = `${indicator.name} ${indicator.category} ${indicator.keywords ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
