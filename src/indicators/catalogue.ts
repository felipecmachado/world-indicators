import type { ChangeThresholds, Indicator } from './types';

export interface HistoryCodes {
  annual: string;
  quarterly: string | null;
}

export const POPULATION_SERIES_CODE = 'SP.POP.TOTL';
export const UNEMPLOYMENT_SERIES_CODE = 'UNE_2EAP_SEX_AGE_RT_A';
export const QUARTERLY_UNEMPLOYMENT_SERIES_CODE = 'UNE_DEAP_SEX_AGE_RT_Q';
export const GINI_SERIES_CODE = 'SI.POV.GINI';
export const MEDIAN_AGE_SERIES_CODE = 'median-age';

const UNEMPLOYMENT_THRESHOLDS: readonly number[] = [3, 5, 8, 12, 20];
const GROWTH_THRESHOLDS: readonly number[] = [-5, -3, -1, 1, 3, 5];
const GROWTH_CHANGE_THRESHOLDS: ChangeThresholds = {
  1: mirror(0.5, 1, 2.5),
  3: mirror(1, 2, 5),
  5: mirror(2, 5, 10),
  10: mirror(0.5, 2, 5),
};

function mirror(...steps: readonly number[]): readonly number[] {
  return [...steps.toReversed().map((step) => -step), ...steps];
}

export const INDICATORS: readonly Indicator[] = [
  {
    id: 'unemployment',
    category: 'labour',
    seriesCode: UNEMPLOYMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: UNEMPLOYMENT_THRESHOLDS },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.05, 0.25, 0.75),
        3: mirror(0.25, 1, 2),
        5: mirror(0.5, 1, 2.5),
        10: mirror(0.5, 1, 2.5),
      },
    },
  },
  {
    id: 'unemployment-quarterly',
    category: 'labour',
    seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
    timing: { type: 'quarterly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: UNEMPLOYMENT_THRESHOLDS },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: { 1: mirror(0.25, 0.5, 1) },
    },
  },
  {
    id: 'gdp-per-capita',
    category: 'economy',
    seriesCode: 'NY.GDP.PCAP.CD',
    timing: { type: 'yearly' },
    valueStyle: 'money',
    scale: { type: 'sequential', thresholds: [1500, 4000, 10000, 25000, 50000] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'up',
      thresholds: {
        1: mirror(2.5, 5, 10),
        3: mirror(5, 20, 40),
        5: mirror(10, 30, 50),
        10: mirror(20, 50, 100),
      },
    },
  },
  {
    id: 'gdp-per-capita-growth',
    category: 'economy',
    seriesCode: 'NY.GDP.PCAP.KD.ZG',
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'diverging', thresholds: GROWTH_THRESHOLDS, goodDirection: 'up' },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: GROWTH_CHANGE_THRESHOLDS,
    },
  },
  {
    id: 'gdp-growth',
    category: 'economy',
    seriesCode: 'NY.GDP.MKTP.KD.ZG',
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'diverging', thresholds: GROWTH_THRESHOLDS, goodDirection: 'up' },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: GROWTH_CHANGE_THRESHOLDS,
    },
  },
  {
    id: 'inflation',
    category: 'economy',
    seriesCode: 'FP.CPI.TOTL.ZG',
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [2, 4, 6, 10, 20] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.25, 1, 2.5),
        3: mirror(1, 5, 10),
        5: mirror(0.5, 2, 5),
        10: mirror(0.5, 2, 5),
      },
    },
  },
  {
    id: 'life-expectancy',
    category: 'health',
    seriesCode: 'SP.DYN.LE00.IN',
    timing: { type: 'yearly' },
    valueStyle: 'years',
    scale: { type: 'sequential', thresholds: [60, 65, 70, 75, 80] },
    change: {
      valueStyle: 'years',
      goodDirection: 'up',
      thresholds: {
        1: mirror(0.15, 0.2, 0.5),
        3: mirror(0.5, 1, 2.5),
        5: mirror(0.5, 1, 2),
        10: mirror(0.5, 1.5, 3),
      },
    },
  },
  {
    id: 'poverty',
    category: 'society',
    seriesCode: 'SI.POV.DDAY',
    timing: { type: 'sparse', spanYears: 6 },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [0.5, 2, 5, 15, 40] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.05, 0.25, 1),
        3: mirror(0.1, 0.5, 2.5),
        5: mirror(0.1, 0.5, 2.5),
        10: mirror(0.5, 2.5, 10),
      },
    },
  },
  {
    id: 'inequality',
    category: 'society',
    seriesCode: GINI_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 6 },
    valueStyle: 'index',
    scale: { type: 'sequential', thresholds: [28, 32, 36, 40, 45] },
    change: {
      valueStyle: 'index',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.25, 0.5, 1),
        3: mirror(0.25, 1, 2.5),
        5: mirror(0.5, 1, 2.5),
        10: mirror(1, 2.5, 5),
      },
    },
  },
  {
    id: 'homicide-rate',
    category: 'society',
    seriesCode: 'VC.IHR.PSRC.P5',
    timing: { type: 'sparse', spanYears: 4 },
    valueStyle: 'per-100k',
    scale: { type: 'sequential', thresholds: [1, 2, 5, 10, 20] },
    change: {
      valueStyle: 'per-100k',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.1, 0.5, 2),
        3: mirror(0.1, 0.5, 2.5),
        5: mirror(0.25, 1, 5),
        10: mirror(0.25, 1, 5),
      },
    },
  },
  {
    id: 'fertility',
    category: 'population',
    seriesCode: 'SP.DYN.TFRT.IN',
    timing: { type: 'yearly' },
    valueStyle: 'births',
    scale: { type: 'sequential', thresholds: [1.5, 1.8, 2.1, 3, 4] },
    change: {
      valueStyle: 'births',
      goodDirection: null,
      thresholds: {
        1: mirror(0.01, 0.02, 0.05),
        3: mirror(0.05, 0.1, 0.2),
        5: mirror(0.1, 0.25, 0.5),
        10: mirror(0.1, 0.25, 0.5),
      },
    },
  },
  {
    id: 'median-age',
    category: 'population',
    seriesCode: MEDIAN_AGE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'years',
    scale: { type: 'sequential', thresholds: [20, 25, 30, 35, 40] },
    change: {
      valueStyle: 'years',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.4),
        3: mirror(0.25, 0.75, 1.25),
        5: mirror(0.75, 1.5, 2.5),
        10: mirror(1, 2.5, 4),
      },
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
