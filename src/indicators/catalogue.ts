import type { Indicator } from './types';

export interface HistoryCodes {
  annual: string;
  quarterly: string | null;
}

export const POPULATION_SERIES_CODE = 'SP.POP.TOTL';
export const UNEMPLOYMENT_SERIES_CODE = 'UNE_2EAP_SEX_AGE_RT_A';
export const QUARTERLY_UNEMPLOYMENT_SERIES_CODE = 'UNE_DEAP_SEX_AGE_RT_Q';

const UNEMPLOYMENT_THRESHOLDS: readonly number[] = [3, 5, 8, 12, 20];

export const INDICATORS: readonly Indicator[] = [
  {
    id: 'unemployment-rate',
    category: 'labour',
    kind: 'level',
    seriesCode: UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'latest' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: UNEMPLOYMENT_THRESHOLDS },
  },
  {
    id: 'unemployment-trend',
    category: 'labour',
    kind: 'trend',
    seriesCode: UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'change', spanYears: 3 },
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-2, -1, -0.25, 0.25, 1, 2],
      goodDirection: 'down',
    },
  },
  {
    id: 'unemployment-latest-quarter',
    category: 'labour',
    kind: 'level',
    seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'latest-quarter' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: UNEMPLOYMENT_THRESHOLDS },
  },
  {
    id: 'unemployment-quarter-change',
    category: 'labour',
    kind: 'trend',
    seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
    measure: { type: 'quarter-change' },
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-1, -0.5, -0.25, 0.25, 0.5, 1],
      goodDirection: 'down',
    },
  },
  {
    id: 'gdp-per-capita',
    category: 'economy',
    kind: 'level',
    seriesCode: 'NY.GDP.PCAP.CD',
    measure: { type: 'latest' },
    valueStyle: 'money',
    scale: {
      type: 'sequential',
      thresholds: [1500, 4000, 10000, 25000, 50000],
    },
  },
  {
    id: 'gdp-per-capita-growth',
    category: 'economy',
    kind: 'trend',
    seriesCode: 'NY.GDP.PCAP.KD.ZG',
    measure: { type: 'latest' },
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-3, -1, 1, 3],
      goodDirection: 'up',
    },
  },
  {
    id: 'inflation',
    category: 'economy',
    kind: 'level',
    seriesCode: 'FP.CPI.TOTL.ZG',
    measure: { type: 'latest' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [2, 4, 6, 10, 20] },
  },
  {
    id: 'inflation-trend',
    category: 'economy',
    kind: 'trend',
    seriesCode: 'FP.CPI.TOTL.ZG',
    measure: { type: 'change', spanYears: 3 },
    valueStyle: 'percent',
    scale: {
      type: 'diverging',
      thresholds: [-5, -2, -0.5, 0.5, 2, 5],
      goodDirection: 'down',
    },
  },
  {
    id: 'life-expectancy',
    category: 'health',
    kind: 'level',
    seriesCode: 'SP.DYN.LE00.IN',
    measure: { type: 'latest' },
    valueStyle: 'years',
    scale: {
      type: 'sequential',
      thresholds: [60, 65, 70, 75, 80],
    },
  },
  {
    id: 'life-expectancy-trend',
    category: 'health',
    kind: 'trend',
    seriesCode: 'SP.DYN.LE00.IN',
    measure: { type: 'change', spanYears: 5 },
    valueStyle: 'years',
    scale: {
      type: 'diverging',
      thresholds: [-1, -0.25, 0.25, 1],
      goodDirection: 'up',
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
