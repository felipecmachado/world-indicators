import type { ChangeThresholds, Indicator } from './types';

export interface HistoryCodes {
  annual: string;
  quarterly: string | null;
}

export const POPULATION_SERIES_CODE = 'SP.POP.TOTL';
export const POPULATION_GROWTH_SERIES_CODE = 'SP.POP.GROW';
export const UNEMPLOYMENT_SERIES_CODE = 'UNE_2EAP_SEX_AGE_RT_A';
export const QUARTERLY_UNEMPLOYMENT_SERIES_CODE = 'UNE_DEAP_SEX_AGE_RT_Q';
export const GINI_SERIES_CODE = 'SI.POV.GINI';
export const MEDIAN_AGE_SERIES_CODE = 'median-age';
export const YOUTH_UNEMPLOYMENT_SERIES_CODE = 'youth-unemployment';
export const WOMEN_IN_LABOUR_FORCE_SERIES_CODE = 'women-in-labour-force';
export const INFANT_MORTALITY_SERIES_CODE = 'SP.DYN.IMRT.IN';
export const HEALTH_SPENDING_SERIES_CODE = 'SH.XPD.CHEX.GD.ZS';
export const INTERNET_USERS_SERIES_CODE = 'IT.NET.USER.ZS';
export const CO2_SERIES_CODE = 'EN.GHG.CO2.PC.CE.AR5';
export const WOMEN_IN_PARLIAMENT_SERIES_CODE = 'SG.GEN.PARL.ZS';
export const AGED_65_SERIES_CODE = 'SP.POP.65UP.TO.ZS';
export const OIL_SERIES_CODE = 'oil-production';
export const GAS_SERIES_CODE = 'gas-production';
export const COAL_SERIES_CODE = 'coal-production';
export const ELECTRICITY_SERIES_CODE = 'electricity-per-person';
export const WHEAT_SERIES_CODE = 'wheat-production';
export const RICE_SERIES_CODE = 'rice-production';
export const SOYBEAN_SERIES_CODE = 'soybean-production';
export const COFFEE_SERIES_CODE = 'coffee-production';
export const BEEF_SERIES_CODE = 'beef-production';

const UNEMPLOYMENT_THRESHOLDS: readonly number[] = [3, 5, 8, 12, 20];
const WORLD_SHARE_THRESHOLDS: readonly number[] = [0.01, 0.1, 1, 5, 10];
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
    id: 'youth-unemployment',
    category: 'labour',
    seriesCode: YOUTH_UNEMPLOYMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 20, 30] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.1, 0.25, 1),
        3: mirror(0.5, 1.5, 3),
        5: mirror(1, 3, 6),
        10: mirror(1, 3, 6),
      },
    },
  },
  {
    id: 'women-in-labour-force',
    category: 'labour',
    seriesCode: WOMEN_IN_LABOUR_FORCE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [30, 40, 50, 55, 60] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.75),
        3: mirror(0.25, 1, 2.5),
        5: mirror(0.5, 2, 5),
        10: mirror(1, 3, 6),
      },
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
    id: 'infant-mortality',
    category: 'health',
    seriesCode: INFANT_MORTALITY_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-1000-births',
    scale: { type: 'sequential', thresholds: [3, 5, 10, 20, 40] },
    change: {
      valueStyle: 'per-1000-births',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.15, 0.5, 1),
        3: mirror(0.25, 1, 2.5),
        5: mirror(0.5, 2, 5),
        10: mirror(1, 4, 8),
      },
    },
  },
  {
    id: 'health-spending',
    category: 'health',
    seriesCode: HEALTH_SPENDING_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [3, 4, 6, 8, 10] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.75),
        3: mirror(0.25, 0.75, 1.5),
        5: mirror(0.25, 0.75, 1.5),
        10: mirror(0.25, 1, 2),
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
    id: 'women-in-parliament',
    category: 'society',
    seriesCode: WOMEN_IN_PARLIAMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [10, 20, 30, 40, 50] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        3: mirror(0.5, 2, 5),
        5: mirror(1, 3, 8),
        10: mirror(2, 5, 10),
      },
    },
  },
  {
    id: 'population-growth',
    category: 'population',
    seriesCode: POPULATION_GROWTH_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'diverging', thresholds: [-1, -0.5, -0.1, 0.1, 1, 2], goodDirection: null },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        3: mirror(0.1, 0.25, 0.5),
        5: mirror(0.1, 0.25, 0.5),
        10: mirror(0.25, 0.5, 1),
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
  {
    id: 'aged-65-and-over',
    category: 'population',
    seriesCode: AGED_65_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [3, 5, 10, 15, 20] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.5),
        3: mirror(0.25, 0.75, 1.25),
        5: mirror(0.5, 1, 2),
        10: mirror(0.5, 2, 4),
      },
    },
  },
  {
    id: 'co2-per-person',
    category: 'environment',
    seriesCode: CO2_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'tonnes',
    scale: { type: 'sequential', thresholds: [0.5, 1, 2, 5, 10] },
    change: {
      valueStyle: 'tonnes',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.01, 0.05, 0.2),
        3: mirror(0.05, 0.25, 1),
        5: mirror(0.05, 0.25, 1),
        10: mirror(0.1, 0.5, 2),
      },
    },
  },
  {
    id: 'oil-production',
    category: 'energy',
    seriesCode: OIL_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'barrels-a-day',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 5, 10),
        3: mirror(2.5, 10, 20),
        5: mirror(5, 20, 40),
        10: mirror(10, 30, 50),
      },
    },
  },
  {
    id: 'gas-production',
    category: 'energy',
    seriesCode: GAS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'cubic-metres',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 5, 10),
        3: mirror(2.5, 10, 25),
        5: mirror(5, 20, 40),
        10: mirror(10, 30, 75),
      },
    },
  },
  {
    id: 'coal-production',
    category: 'energy',
    seriesCode: COAL_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'coal-tonnes',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 5, 15),
        3: mirror(5, 20, 50),
        5: mirror(10, 30, 60),
        10: mirror(10, 30, 75),
      },
    },
  },
  {
    id: 'electricity-per-person',
    category: 'energy',
    seriesCode: ELECTRICITY_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'kwh',
    scale: { type: 'sequential', thresholds: [250, 1000, 2500, 5000, 10000] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 2, 5),
        3: mirror(2.5, 10, 20),
        5: mirror(2.5, 10, 25),
        10: mirror(5, 20, 50),
      },
    },
  },
  {
    id: 'wheat-production',
    category: 'agriculture',
    seriesCode: WHEAT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'farm-tonnes',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(2.5, 10, 25),
        3: mirror(5, 15, 30),
        5: mirror(5, 20, 40),
        10: mirror(10, 25, 50),
      },
    },
  },
  {
    id: 'rice-production',
    category: 'agriculture',
    seriesCode: RICE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'farm-tonnes',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 5, 15),
        3: mirror(2.5, 10, 25),
        5: mirror(5, 20, 40),
        10: mirror(5, 20, 50),
      },
    },
  },
  {
    id: 'soybean-production',
    category: 'agriculture',
    seriesCode: SOYBEAN_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'farm-tonnes',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(2.5, 10, 25),
        3: mirror(5, 20, 40),
        5: mirror(5, 20, 50),
        10: mirror(10, 50, 90),
      },
    },
  },
  {
    id: 'coffee-production',
    category: 'agriculture',
    seriesCode: COFFEE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'farm-tonnes',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 2.5, 10),
        3: mirror(0.5, 5, 15),
        5: mirror(1, 10, 25),
        10: mirror(5, 20, 50),
      },
    },
  },
  {
    id: 'beef-production',
    category: 'agriculture',
    seriesCode: BEEF_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'farm-tonnes',
    scale: { type: 'sequential', thresholds: WORLD_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 5, 10),
        3: mirror(2.5, 10, 20),
        5: mirror(2.5, 10, 25),
        10: mirror(5, 20, 40),
      },
    },
  },
  {
    id: 'internet-users',
    category: 'technology',
    seriesCode: INTERNET_USERS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [40, 60, 80, 90, 95] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        1: mirror(0.25, 1, 2),
        3: mirror(1, 3, 6),
        5: mirror(2, 8, 15),
        10: mirror(5, 20, 35),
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
