import type { ChangeThresholds, Indicator, SequentialScale } from './types';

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
export const HOMICIDE_RATE_SERIES_CODE = 'VC.IHR.PSRC.P5';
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
export const GDP_SERIES_CODE = 'NY.GDP.MKTP.CD';
export const GDP_PER_CAPITA_SERIES_CODE = 'NY.GDP.PCAP.CD';
export const GDP_PER_CAPITA_PPP_SERIES_CODE = 'NY.GDP.PCAP.PP.CD';
export const INFLATION_SERIES_CODE = 'FP.CPI.TOTL.ZG';
export const HOUSEHOLD_CONSUMPTION_SERIES_CODE = 'NE.CON.PRVT.PC.KD';
export const INVESTMENT_SERIES_CODE = 'NE.GDI.TOTL.ZS';
export const GOVERNMENT_CONSUMPTION_SERIES_CODE = 'NE.CON.GOVT.ZS';
export const AGRICULTURE_SHARE_SERIES_CODE = 'NV.AGR.TOTL.ZS';
export const MANUFACTURING_SHARE_SERIES_CODE = 'NV.IND.MANF.ZS';
export const SERVICES_SHARE_SERIES_CODE = 'NV.SRV.TOTL.ZS';
export const AIR_PASSENGERS_SERIES_CODE = 'IS.AIR.PSGR';
export const TRADE_SERIES_CODE = 'NE.TRD.GNFS.ZS';
export const EXPORTS_SERIES_CODE = 'NE.EXP.GNFS.ZS';
export const FOREIGN_INVESTMENT_SERIES_CODE = 'BX.KLT.DINV.WD.GD.ZS';
export const CURRENT_ACCOUNT_SERIES_CODE = 'BN.CAB.XOKA.GD.ZS';
export const REMITTANCES_SERIES_CODE = 'BX.TRF.PWKR.DT.GD.ZS';
export const HIGH_TECH_EXPORTS_SERIES_CODE = 'TX.VAL.TECH.MF.ZS';
export const ICT_SERVICE_EXPORTS_SERIES_CODE = 'BX.GSR.CCIS.ZS';
export const PRIVATE_CREDIT_SERIES_CODE = 'FS.AST.PRVT.GD.ZS';
export const MARKET_CAPITALISATION_SERIES_CODE = 'CM.MKT.LCAP.GD.ZS';
export const BANK_BRANCHES_SERIES_CODE = 'FB.CBK.BRCH.P5';
export const ATMS_SERIES_CODE = 'FB.ATM.TOTL.P5';
export const POPULATION_DENSITY_SERIES_CODE = 'EN.POP.DNST';
export const URBAN_POPULATION_SERIES_CODE = 'SP.URB.TOTL.IN.ZS';
export const ADOLESCENT_FERTILITY_SERIES_CODE = 'SP.ADO.TFRT';
export const BIRTH_RATE_SERIES_CODE = 'SP.DYN.CBRT.IN';
export const DEATH_RATE_SERIES_CODE = 'SP.DYN.CDRT.IN';
export const NET_MIGRATION_SERIES_CODE = 'net-migration';
export const IMMIGRANTS_SERIES_CODE = 'SM.POP.TOTL.ZS';
export const AGED_0_TO_14_SERIES_CODE = 'SP.POP.0014.TO.ZS';
export const OLDER_PEOPLE_WITH_PENSION_SERIES_CODE = 'older-people-with-pension';
export const PUBLIC_EMPLOYEES_SERIES_CODE = 'public-employees';
export const JOBS_EXPOSED_TO_AI_SERIES_CODE = 'jobs-exposed-to-ai';
export const PENSION_SPENDING_SERIES_CODE = 'pension-spending';
export const HEALTH_COVERAGE_SERIES_CODE = 'health-coverage';
export const SAME_SEX_MARRIAGE_SERIES_CODE = 'same-sex-marriage';
export const CANNABIS_SERIES_CODE = 'cannabis';
export const MEDICAL_CANNABIS_SERIES_CODE = 'medical-cannabis';
export const GOVERNMENT_HEALTH_SPENDING_SERIES_CODE = 'SH.XPD.GHED.CH.ZS';
export const OUT_OF_POCKET_HEALTH_SPENDING_SERIES_CODE = 'SH.XPD.OOPC.CH.ZS';
export const DRINKING_WATER_SERIES_CODE = 'SH.H2O.BASW.ZS';
export const SANITATION_SERIES_CODE = 'SH.STA.BASS.ZS';
export const CANCER_DEATH_RATE_SERIES_CODE = 'cancer-death-rate';
export const SUICIDE_RATE_SERIES_CODE = 'SH.STA.SUIC.P5';
export const ALCOHOL_CONSUMPTION_SERIES_CODE = 'SH.ALC.PCAP.LI';
export const CHILD_MORTALITY_SERIES_CODE = 'SH.DYN.MORT';
export const MATERNAL_MORTALITY_SERIES_CODE = 'SH.STA.MMRT';
export const MEASLES_IMMUNISATION_SERIES_CODE = 'SH.IMM.MEAS';
export const TUBERCULOSIS_SERIES_CODE = 'SH.TBS.INCD';
export const UNDERNOURISHMENT_SERIES_CODE = 'SN.ITK.DEFC.ZS';
export const OVERWEIGHT_SERIES_CODE = 'SH.STA.OWAD.ZS';
export const ELECTRICITY_ACCESS_SERIES_CODE = 'EG.ELC.ACCS.ZS';
export const CO2_EMISSIONS_SERIES_CODE = 'EN.GHG.CO2.MT.CE.AR5';
export const GREENHOUSE_GASES_SERIES_CODE = 'EN.GHG.ALL.PC.CE.AR5';
export const TEMPERATURE_SERIES_CODE = 'temperature';
export const TEMPERATURE_AGAINST_AVERAGE_SERIES_CODE = 'temperature-against-average';
export const AIR_POLLUTION_SERIES_CODE = 'EN.ATM.PM25.MC.M3';
export const ELECTRIC_CAR_SALES_SERIES_CODE = 'electric-car-sales';
export const FRESHWATER_WITHDRAWALS_SERIES_CODE = 'ER.H2O.FWTL.ZS';
export const FOREST_AREA_SERIES_CODE = 'AG.LND.FRST.ZS';
export const PROTECTED_AREAS_SERIES_CODE = 'ER.PTD.TOTL.ZS';
export const AGRICULTURAL_LAND_SERIES_CODE = 'AG.LND.AGRI.ZS';
export const ARABLE_LAND_SERIES_CODE = 'AG.LND.ARBL.ZS';
export const CEREAL_YIELD_SERIES_CODE = 'AG.YLD.CREL.KG';
export const MOBILE_SUBSCRIPTIONS_SERIES_CODE = 'IT.CEL.SETS.P2';
export const BROADBAND_SUBSCRIPTIONS_SERIES_CODE = 'IT.NET.BBND.P2';
export const SECURE_SERVERS_SERIES_CODE = 'IT.NET.SECR.P6';
export const SCIENTIFIC_ARTICLES_SERIES_CODE = 'IP.JRN.ARTC.SC';
export const WORKING_AGE_POPULATION_SERIES_CODE = 'SP.POP.1564.TO.ZS';
export const OLD_AGE_DEPENDENCY_SERIES_CODE = 'SP.POP.DPND.OL';
export const REAL_HOUSE_PRICES_SERIES_CODE = 'real-house-prices';
export const HOUSE_PRICES_TO_INCOME_SERIES_CODE = 'house-prices-to-income';
export const CENTRAL_GOVERNMENT_DEBT_SERIES_CODE = 'DP.DOD.DECT.CR.CG.CD';
export const CENTRAL_GOVERNMENT_DEBT_TO_GDP_SERIES_CODE = 'DP.DOD.DECT.CR.CG.Z1';
export const BIG_MAC_PRICE_SERIES_CODE = 'big-mac-price';
export const BIG_MACS_PER_GDP_SERIES_CODE = 'big-macs-per-gdp-per-person';

const UNEMPLOYMENT_THRESHOLDS: readonly number[] = [3, 5, 8, 12, 20];
const WORLD_SHARE_THRESHOLDS: readonly number[] = [0.01, 0.1, 1, 5, 10];
const COMMON_SHARE_THRESHOLDS: readonly number[] = [0.01, 0.05, 0.2, 1, 3];
const GROWTH_THRESHOLDS: readonly number[] = [-5, -3, -1, 1, 3, 5];
const GROWTH_CHANGE_THRESHOLDS: ChangeThresholds = {
  1: mirror(0.5, 1, 2.5),
  3: mirror(1, 2, 5),
  5: mirror(2, 5, 10),
  10: mirror(0.5, 2, 5),
};
const TEMPERATURE_CHANGE_THRESHOLDS: ChangeThresholds = {
  1: mirror(0.25, 0.5, 1),
  3: mirror(0.2, 0.5, 0.8),
  5: mirror(0.15, 0.5, 1),
  10: mirror(0.2, 0.5, 1),
};

const INDEX_SCALE: SequentialScale = { type: 'sequential', thresholds: [80, 100, 120, 150, 200] };

function mirror(...steps: readonly number[]): readonly number[] {
  return [...steps.toReversed().map((step) => -step), ...steps];
}

export const INDICATORS: readonly Indicator[] = [
  {
    id: 'unemployment',
    category: 'labour',
    seriesCode: UNEMPLOYMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'some',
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
    estimates: 'some',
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
    estimates: 'some',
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
    id: 'public-employees',
    category: 'labour',
    seriesCode: PUBLIC_EMPLOYEES_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 8 },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 20, 30] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {},
    },
  },
  {
    id: 'jobs-exposed-to-ai',
    category: 'labour',
    seriesCode: JOBS_EXPOSED_TO_AI_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 8 },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [15, 20, 25, 30, 35] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {},
    },
  },
  {
    id: 'gdp',
    category: 'economy',
    seriesCode: GDP_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'us-dollars',
    scale: { type: 'sequential', thresholds: COMMON_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(2.5, 7.5, 12.5),
        3: mirror(5, 20, 30),
        5: mirror(10, 40, 60),
        10: mirror(20, 50, 100),
      },
    },
  },
  {
    id: 'gdp-per-capita',
    category: 'economy',
    seriesCode: GDP_PER_CAPITA_SERIES_CODE,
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
    id: 'gdp-per-capita-ppp',
    category: 'economy',
    seriesCode: GDP_PER_CAPITA_PPP_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'international-dollars',
    scale: { type: 'sequential', thresholds: [5000, 10000, 20000, 40000, 60000] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'up',
      thresholds: {
        1: mirror(1, 4, 6),
        3: mirror(5, 15, 20),
        5: mirror(10, 35, 50),
        10: mirror(20, 50, 75),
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
    seriesCode: INFLATION_SERIES_CODE,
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
    id: 'big-mac-price',
    category: 'economy',
    seriesCode: BIG_MAC_PRICE_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 2 },
    valueStyle: 'price',
    scale: { type: 'sequential', thresholds: [3, 4, 5, 6, 7] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(2.5, 5, 10),
        3: mirror(5, 15, 30),
        5: mirror(5, 20, 40),
        10: mirror(10, 30, 50),
      },
    },
  },
  {
    id: 'big-macs-per-gdp-per-person',
    category: 'economy',
    seriesCode: BIG_MACS_PER_GDP_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 2 },
    valueStyle: 'burgers',
    scale: { type: 'sequential', thresholds: [1000, 2000, 4000, 8000, 12000] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'up',
      thresholds: {
        1: mirror(2.5, 5, 10),
        3: mirror(5, 15, 30),
        5: mirror(5, 15, 30),
        10: mirror(5, 15, 30),
      },
    },
  },
  {
    id: 'real-house-prices',
    category: 'economy',
    seriesCode: REAL_HOUSE_PRICES_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 1 },
    valueStyle: 'index-2010',
    scale: INDEX_SCALE,
    isChangeOnly: true,
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 4, 8),
        3: mirror(3, 10, 20),
        5: mirror(5, 15, 30),
        10: mirror(10, 25, 50),
      },
    },
  },
  {
    id: 'house-prices-to-income',
    category: 'economy',
    seriesCode: HOUSE_PRICES_TO_INCOME_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 2 },
    valueStyle: 'index-2015',
    scale: INDEX_SCALE,
    isChangeOnly: true,
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'down',
      thresholds: {
        1: mirror(1.5, 3, 6),
        3: mirror(3, 10, 15),
        5: mirror(5, 10, 20),
        10: mirror(10, 20, 30),
      },
    },
  },
  {
    id: 'household-consumption',
    category: 'economy',
    seriesCode: HOUSEHOLD_CONSUMPTION_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'money',
    scale: { type: 'sequential', thresholds: [1000, 2500, 5000, 10000, 20000] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'up',
      thresholds: {
        1: mirror(0.5, 2, 4),
        3: mirror(2.5, 7.5, 15),
        5: mirror(5, 15, 25),
        10: mirror(5, 20, 40),
      },
    },
  },
  {
    id: 'investment',
    category: 'economy',
    seriesCode: INVESTMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [15, 20, 25, 30, 35] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 1.5, 3),
        3: mirror(1, 3, 6),
        5: mirror(1, 3, 6),
        10: mirror(1, 4, 8),
      },
    },
  },
  {
    id: 'savings',
    category: 'economy',
    seriesCode: 'NY.GNS.ICTR.ZS',
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [10, 15, 20, 25, 30] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 1.5, 3),
        3: mirror(1, 3, 6),
        5: mirror(1, 4, 8),
        10: mirror(1, 5, 10),
      },
    },
  },
  {
    id: 'government-consumption',
    category: 'economy',
    seriesCode: GOVERNMENT_CONSUMPTION_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [10, 15, 20, 25, 30] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.2, 0.5, 1),
        3: mirror(0.5, 1.5, 3),
        5: mirror(0.5, 2, 4),
        10: mirror(0.5, 2, 4),
      },
    },
  },
  {
    id: 'pension-spending',
    category: 'economy',
    seriesCode: PENSION_SPENDING_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 1 },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [3, 5, 7, 9, 11] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.2, 0.4, 0.7),
        3: mirror(0.2, 0.5, 0.8),
        5: mirror(0.2, 0.5, 1),
        10: mirror(0.4, 0.8, 1.5),
      },
    },
  },
  {
    id: 'central-government-debt',
    category: 'economy',
    seriesCode: CENTRAL_GOVERNMENT_DEBT_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 2 },
    valueStyle: 'dollar-amount',
    scale: { type: 'sequential', thresholds: [10e9, 30e9, 100e9, 300e9, 1e12] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(5, 15, 20),
        3: mirror(10, 30, 45),
        5: mirror(10, 40, 70),
        10: mirror(20, 100, 175),
      },
    },
  },
  {
    id: 'central-government-debt-to-gdp',
    category: 'economy',
    seriesCode: CENTRAL_GOVERNMENT_DEBT_TO_GDP_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 2 },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [30, 45, 60, 75, 100] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 2.5, 5),
        3: mirror(2.5, 5, 10),
        5: mirror(5, 10, 20),
        10: mirror(5, 15, 25),
      },
    },
  },
  {
    id: 'agriculture-share',
    category: 'economy',
    seriesCode: AGRICULTURE_SHARE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 2, 5, 10, 20] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.05, 0.25, 0.75),
        3: mirror(0.25, 1, 2),
        5: mirror(0.25, 1, 2.5),
        10: mirror(0.25, 1, 3),
      },
    },
  },
  {
    id: 'manufacturing-share',
    category: 'economy',
    seriesCode: MANUFACTURING_SHARE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 20, 25] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.5),
        3: mirror(0.25, 1, 2),
        5: mirror(0.25, 1, 2),
        10: mirror(0.5, 1.5, 3),
      },
    },
  },
  {
    id: 'services-share',
    category: 'economy',
    seriesCode: SERVICES_SHARE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [40, 50, 55, 60, 70] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 0.75, 1.5),
        3: mirror(0.5, 2, 4),
        5: mirror(0.5, 2, 4),
        10: mirror(0.5, 2.5, 5),
      },
    },
  },
  {
    id: 'air-passengers',
    category: 'economy',
    seriesCode: AIR_PASSENGERS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'passengers',
    scale: { type: 'sequential', thresholds: COMMON_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(5, 20, 40),
        3: mirror(25, 150, 250),
        5: mirror(5, 20, 40),
        10: mirror(10, 40, 80),
      },
    },
  },
  {
    id: 'trade',
    category: 'trade',
    seriesCode: TRADE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [40, 60, 80, 100, 150] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 3, 6),
        3: mirror(2.5, 7.5, 15),
        5: mirror(2.5, 10, 20),
        10: mirror(2.5, 10, 20),
      },
    },
  },
  {
    id: 'exports',
    category: 'trade',
    seriesCode: EXPORTS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [15, 25, 35, 50, 75] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 2, 4),
        3: mirror(1, 4, 8),
        5: mirror(1, 5, 10),
        10: mirror(1, 5, 10),
      },
    },
  },
  {
    id: 'foreign-investment',
    category: 'trade',
    seriesCode: FOREIGN_INVESTMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [0, 1, 2, 4, 8] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 1, 3),
        3: mirror(0.5, 2, 5),
        5: mirror(0.5, 2, 4),
        10: mirror(0.5, 2, 5),
      },
    },
  },
  {
    id: 'current-account',
    category: 'trade',
    seriesCode: CURRENT_ACCOUNT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'diverging', thresholds: mirror(1, 5, 10), goodDirection: null },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 1.5, 4),
        3: mirror(1, 4, 8),
        5: mirror(1, 4, 8),
        10: mirror(1, 4, 8),
      },
    },
  },
  {
    id: 'remittances',
    category: 'trade',
    seriesCode: REMITTANCES_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [0.25, 1, 2.5, 5, 10] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.05, 0.25, 1),
        3: mirror(0.1, 0.5, 2),
        5: mirror(0.1, 0.5, 2),
        10: mirror(0.1, 1, 3),
      },
    },
  },
  {
    id: 'high-tech-exports',
    category: 'trade',
    seriesCode: HIGH_TECH_EXPORTS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 5, 10, 20, 30] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 1, 2.5),
        3: mirror(0.5, 2, 5),
        5: mirror(0.5, 2, 5),
        10: mirror(0.5, 2.5, 6),
      },
    },
  },
  {
    id: 'ict-service-exports',
    category: 'trade',
    seriesCode: ICT_SERVICE_EXPORTS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 3, 6, 10, 20] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.5, 1),
        3: mirror(0.5, 1.5, 3),
        5: mirror(0.5, 2, 5),
        10: mirror(0.5, 2.5, 8),
      },
    },
  },
  {
    id: 'private-credit',
    category: 'finance',
    seriesCode: PRIVATE_CREDIT_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [15, 30, 50, 75, 100] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 1.5, 3),
        3: mirror(1, 4, 10),
        5: mirror(1, 4, 10),
        10: mirror(2, 8, 20),
      },
    },
  },
  {
    id: 'market-capitalisation',
    category: 'finance',
    seriesCode: MARKET_CAPITALISATION_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 4 },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [15, 30, 50, 75, 150] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(2.5, 7.5, 15),
        3: mirror(5, 10, 25),
        5: mirror(5, 15, 30),
        10: mirror(5, 15, 50),
      },
    },
  },
  {
    id: 'bank-branches',
    category: 'finance',
    seriesCode: BANK_BRANCHES_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-100k-adults',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 20, 30] },
    change: {
      valueStyle: 'per-100k-adults',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.75),
        3: mirror(0.25, 1, 2.5),
        5: mirror(0.5, 2, 5),
        10: mirror(1, 4, 10),
      },
    },
  },
  {
    id: 'atms',
    category: 'finance',
    seriesCode: ATMS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-100k-adults',
    scale: { type: 'sequential', thresholds: [10, 25, 50, 75, 100] },
    change: {
      valueStyle: 'per-100k-adults',
      goodDirection: null,
      thresholds: {
        1: mirror(0.5, 1.5, 3),
        3: mirror(1, 4, 10),
        5: mirror(2, 8, 15),
        10: mirror(2, 10, 20),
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
    estimates: 'all',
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
    id: 'child-mortality',
    category: 'health',
    seriesCode: CHILD_MORTALITY_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'per-1000-births',
    scale: { type: 'sequential', thresholds: [5, 10, 20, 40, 80] },
    change: {
      valueStyle: 'per-1000-births',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.1, 0.5, 1.5),
        3: mirror(0.3, 1, 3),
        5: mirror(0.5, 2, 5),
        10: mirror(1, 5, 12),
      },
    },
  },
  {
    id: 'maternal-mortality',
    category: 'health',
    seriesCode: MATERNAL_MORTALITY_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'per-100k-births',
    scale: { type: 'sequential', thresholds: [5, 15, 50, 150, 400] },
    change: {
      valueStyle: 'per-100k-births',
      goodDirection: 'down',
      thresholds: {
        1: mirror(1, 5, 15),
        3: mirror(2, 10, 30),
        5: mirror(1, 5, 25),
        10: mirror(2, 10, 50),
      },
    },
  },
  {
    id: 'measles-immunisation',
    category: 'health',
    seriesCode: MEASLES_IMMUNISATION_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [60, 75, 85, 92, 97] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        3: mirror(0.5, 2.5, 8),
        5: mirror(1, 4, 10),
        10: mirror(1, 5, 12),
      },
    },
  },
  {
    id: 'tuberculosis',
    category: 'health',
    seriesCode: TUBERCULOSIS_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'per-100k',
    scale: { type: 'sequential', thresholds: [5, 15, 50, 100, 250] },
    change: {
      valueStyle: 'per-100k',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.5, 2, 8),
        3: mirror(1, 5, 20),
        5: mirror(2, 10, 30),
        10: mirror(3, 20, 60),
      },
    },
  },
  {
    id: 'undernourishment',
    category: 'health',
    seriesCode: UNDERNOURISHMENT_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [2.5, 5, 10, 20, 30] },
    reportingFloor: 2.5,
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.15, 0.5, 1),
        3: mirror(0.25, 1, 3),
        5: mirror(0.5, 2, 4),
        10: mirror(0.5, 2.5, 6),
      },
    },
  },
  {
    id: 'overweight',
    category: 'health',
    seriesCode: OVERWEIGHT_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [30, 40, 50, 60, 70] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.1, 0.4, 0.7),
        3: mirror(0.25, 1.5, 2.5),
        5: mirror(0.5, 2.5, 4),
        10: mirror(1, 5, 8),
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
    id: 'government-health-spending',
    category: 'health',
    seriesCode: GOVERNMENT_HEALTH_SPENDING_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [25, 40, 55, 65, 75] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 2.5, 5),
        3: mirror(2, 5, 8),
        5: mirror(2, 5, 10),
        10: mirror(3, 7, 15),
      },
    },
  },
  {
    id: 'out-of-pocket-health-spending',
    category: 'health',
    seriesCode: OUT_OF_POCKET_HEALTH_SPENDING_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [10, 20, 30, 45, 60] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.5, 1.5, 3),
        3: mirror(0.5, 2, 5),
        5: mirror(1, 4, 8),
        10: mirror(1, 5, 10),
      },
    },
  },
  {
    id: 'health-coverage',
    category: 'health',
    seriesCode: HEALTH_COVERAGE_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 3 },
    estimates: 'marked',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [80, 90, 95, 99, 99.9] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {},
    },
  },
  {
    id: 'drinking-water',
    category: 'health',
    seriesCode: DRINKING_WATER_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [50, 75, 90, 95, 99] },
    fullFrom: 99.95,
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        3: mirror(0.05, 1, 3),
        5: mirror(0.1, 1, 4),
        10: mirror(0.25, 2.5, 8),
      },
    },
  },
  {
    id: 'sanitation',
    category: 'health',
    seriesCode: SANITATION_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [25, 50, 75, 90, 98] },
    fullFrom: 99.95,
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        3: mirror(0.05, 1, 3),
        5: mirror(0.1, 1.5, 5),
        10: mirror(0.25, 3, 10),
      },
    },
  },
  {
    id: 'cancer-death-rate',
    category: 'health',
    seriesCode: CANCER_DEATH_RATE_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'per-100k',
    scale: { type: 'sequential', thresholds: [120, 140, 160, 180, 210] },
    change: {
      valueStyle: 'per-100k',
      goodDirection: 'down',
      thresholds: {
        1: mirror(1.5, 4, 9),
        3: mirror(5, 10, 20),
        5: mirror(7, 13, 20),
        10: mirror(10, 20, 35),
      },
    },
  },
  {
    id: 'suicide-rate',
    category: 'health',
    seriesCode: SUICIDE_RATE_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'per-100k',
    scale: { type: 'sequential', thresholds: [2, 5, 8, 12, 18] },
    change: {
      valueStyle: 'per-100k',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.15, 0.5, 1),
        3: mirror(0.2, 0.75, 1.5),
        5: mirror(0.2, 0.75, 2),
        10: mirror(0.3, 1.5, 3),
      },
    },
  },
  {
    id: 'alcohol-consumption',
    category: 'health',
    seriesCode: ALCOHOL_CONSUMPTION_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'litres',
    scale: { type: 'sequential', thresholds: [0.5, 2, 5, 8, 11] },
    change: {
      valueStyle: 'litres',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.05, 0.25, 0.75),
        3: mirror(0.05, 0.25, 0.75),
        5: mirror(0.1, 0.5, 1),
        10: mirror(0.1, 0.5, 1.5),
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
    seriesCode: HOMICIDE_RATE_SERIES_CODE,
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
    id: 'older-people-with-pension',
    category: 'society',
    seriesCode: OLDER_PEOPLE_WITH_PENSION_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 5 },
    estimates: 'marked',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [10, 25, 50, 75, 95] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {},
    },
  },
  {
    id: 'population',
    category: 'population',
    seriesCode: POPULATION_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'people',
    scale: { type: 'sequential', thresholds: COMMON_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 1, 2),
        3: mirror(1, 3, 6),
        5: mirror(1, 5, 10),
        10: mirror(2.5, 10, 25),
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
    id: 'population-density',
    category: 'population',
    seriesCode: POPULATION_DENSITY_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-km2',
    scale: { type: 'sequential', thresholds: [10, 30, 75, 150, 400] },
    change: {
      valueStyle: 'per-km2',
      goodDirection: null,
      thresholds: {
        1: mirror(0.2, 1, 4),
        3: mirror(0.5, 2.5, 10),
        5: mirror(1, 5, 20),
        10: mirror(2, 10, 40),
      },
    },
  },
  {
    id: 'urban-population',
    category: 'population',
    seriesCode: URBAN_POPULATION_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [30, 45, 60, 75, 90] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.3, 0.6),
        3: mirror(0.25, 1, 2),
        5: mirror(0.25, 1.5, 3),
        10: mirror(0.5, 3, 6),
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
    id: 'adolescent-fertility',
    category: 'population',
    seriesCode: ADOLESCENT_FERTILITY_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-1000-women',
    scale: { type: 'sequential', thresholds: [5, 15, 30, 50, 90] },
    change: {
      valueStyle: 'per-1000-women',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.15, 0.5, 1.25),
        3: mirror(0.5, 1.5, 3.5),
        5: mirror(1, 3, 7),
        10: mirror(2, 8, 18),
      },
    },
  },
  {
    id: 'birth-rate',
    category: 'population',
    seriesCode: BIRTH_RATE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-1000',
    scale: { type: 'sequential', thresholds: [8, 10, 15, 20, 30] },
    change: {
      valueStyle: 'per-1000',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.25, 0.5),
        3: mirror(0.25, 0.75, 1.5),
        5: mirror(0.5, 1.5, 2.5),
        10: mirror(1, 3, 5),
      },
    },
  },
  {
    id: 'death-rate',
    category: 'population',
    seriesCode: DEATH_RATE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-1000',
    scale: { type: 'sequential', thresholds: [5, 6, 7, 9, 12] },
    change: {
      valueStyle: 'per-1000',
      goodDirection: null,
      thresholds: {
        1: mirror(0.05, 0.1, 0.2),
        3: mirror(0.25, 1, 2.5),
        5: mirror(0.2, 0.5, 1),
        10: mirror(0.25, 1, 2),
      },
    },
  },
  {
    id: 'net-migration',
    category: 'population',
    seriesCode: NET_MIGRATION_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'per-1000',
    scale: { type: 'diverging', thresholds: mirror(1, 3, 10), goodDirection: null },
    change: {
      valueStyle: 'per-1000',
      goodDirection: null,
      thresholds: {
        1: mirror(0.05, 0.25, 1),
        3: mirror(0.25, 1, 5),
        5: mirror(0.5, 2, 5),
        10: mirror(0.5, 2.5, 8),
      },
    },
  },
  {
    id: 'immigrants',
    category: 'population',
    seriesCode: IMMIGRANTS_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 5 },
    estimates: 'all',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 2, 5, 10, 25] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        5: mirror(0.15, 0.75, 2.5),
        10: mirror(0.25, 1.25, 3.5),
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
    id: 'aged-0-to-14',
    category: 'population',
    seriesCode: AGED_0_TO_14_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [15, 20, 25, 30, 40] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.3, 0.45),
        3: mirror(0.25, 0.8, 1.2),
        5: mirror(0.5, 1.25, 2),
        10: mirror(0.5, 2.5, 4),
      },
    },
  },
  {
    id: 'working-age-population',
    category: 'population',
    seriesCode: WORKING_AGE_POPULATION_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [55, 60, 63, 66, 70] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.05, 0.2, 0.4),
        3: mirror(0.25, 0.75, 1.25),
        5: mirror(0.25, 1, 2),
        10: mirror(0.5, 2, 4),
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
    id: 'old-age-dependency',
    category: 'population',
    seriesCode: OLD_AGE_DEPENDENCY_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-100-working-age',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 25, 35] },
    change: {
      valueStyle: 'per-100-working-age',
      goodDirection: null,
      thresholds: {
        1: mirror(0.1, 0.5, 0.9),
        3: mirror(0.25, 1.25, 2.5),
        5: mirror(0.5, 2, 4),
        10: mirror(1, 4, 8),
      },
    },
  },
  {
    id: 'co2-emissions',
    category: 'environment',
    seriesCode: CO2_EMISSIONS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'co2-tonnes',
    scale: { type: 'sequential', thresholds: COMMON_SHARE_THRESHOLDS },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(1, 3, 5),
        3: mirror(2.5, 10, 20),
        5: mirror(5, 15, 30),
        10: mirror(5, 25, 60),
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
    id: 'greenhouse-gases-per-person',
    category: 'environment',
    seriesCode: GREENHOUSE_GASES_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'tonnes',
    scale: { type: 'sequential', thresholds: [1, 2, 4, 7, 12] },
    change: {
      valueStyle: 'tonnes',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.02, 0.1, 0.25),
        3: mirror(0.05, 0.25, 1),
        5: mirror(0.1, 0.5, 1.5),
        10: mirror(0.1, 0.5, 2),
      },
    },
  },
  {
    id: 'temperature',
    category: 'environment',
    seriesCode: TEMPERATURE_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'degrees',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 22, 26] },
    change: {
      valueStyle: 'degrees',
      goodDirection: null,
      thresholds: TEMPERATURE_CHANGE_THRESHOLDS,
    },
  },
  {
    id: 'temperature-against-average',
    category: 'environment',
    seriesCode: TEMPERATURE_AGAINST_AVERAGE_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'degrees',
    scale: { type: 'diverging', thresholds: mirror(0.25, 0.6, 1), goodDirection: null },
    isLevelOnly: true,
    change: {
      valueStyle: 'degrees',
      goodDirection: null,
      thresholds: TEMPERATURE_CHANGE_THRESHOLDS,
    },
  },
  {
    id: 'air-pollution',
    category: 'environment',
    seriesCode: AIR_POLLUTION_SERIES_CODE,
    timing: { type: 'yearly' },
    estimates: 'all',
    valueStyle: 'micrograms',
    scale: { type: 'sequential', thresholds: [5, 10, 15, 25, 35] },
    change: {
      valueStyle: 'micrograms',
      goodDirection: 'down',
      thresholds: {
        1: mirror(0.25, 1, 2),
        3: mirror(0.25, 1, 2.5),
        5: mirror(0.5, 1.5, 3),
        10: mirror(0.5, 2, 5),
      },
    },
  },
  {
    id: 'electric-car-sales',
    category: 'environment',
    seriesCode: ELECTRIC_CAR_SALES_SERIES_CODE,
    timing: { type: 'sparse', spanYears: 1 },
    estimates: 'marked',
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [5, 10, 20, 30, 45] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        1: mirror(1, 5, 10),
        3: mirror(1, 5, 15),
        5: mirror(1, 10, 25),
        10: mirror(2, 15, 40),
      },
    },
  },
  {
    id: 'freshwater-withdrawals',
    category: 'environment',
    seriesCode: FRESHWATER_WITHDRAWALS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 5, 20, 50, 100] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'down',
      thresholds: {
        10: mirror(0.05, 1, 5),
      },
    },
  },
  {
    id: 'forest-area',
    category: 'environment',
    seriesCode: FOREST_AREA_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [5, 15, 30, 45, 60] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        3: mirror(0.05, 0.25, 0.75),
        5: mirror(0.05, 0.5, 1.5),
        10: mirror(0.1, 1, 2.5),
      },
    },
  },
  {
    id: 'protected-areas',
    category: 'environment',
    seriesCode: PROTECTED_AREAS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 5, 10, 20, 30] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        3: mirror(0.05, 0.5, 3),
        5: mirror(0.1, 1, 5),
        10: mirror(0.25, 2.5, 10),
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
    id: 'electricity-access',
    category: 'energy',
    seriesCode: ELECTRICITY_ACCESS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [50, 75, 90, 99, 100] },
    change: {
      valueStyle: 'percent',
      goodDirection: 'up',
      thresholds: {
        10: mirror(0.05, 5, 15),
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
    id: 'agricultural-land',
    category: 'agriculture',
    seriesCode: AGRICULTURAL_LAND_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [10, 20, 35, 50, 70] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        3: mirror(0.05, 0.5, 1.5),
        5: mirror(0.05, 0.5, 2),
        10: mirror(0.25, 1.5, 4),
      },
    },
  },
  {
    id: 'arable-land',
    category: 'agriculture',
    seriesCode: ARABLE_LAND_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'sequential', thresholds: [1, 5, 10, 20, 35] },
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        10: mirror(0.05, 0.5, 2),
      },
    },
  },
  {
    id: 'cereal-yield',
    category: 'agriculture',
    seriesCode: CEREAL_YIELD_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'kg-per-hectare',
    scale: { type: 'sequential', thresholds: [1000, 2000, 3000, 4500, 6500] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'up',
      thresholds: {
        1: mirror(2, 10, 20),
        3: mirror(4, 15, 30),
        5: mirror(5, 15, 30),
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
  {
    id: 'mobile-subscriptions',
    category: 'technology',
    seriesCode: MOBILE_SUBSCRIPTIONS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-100',
    scale: { type: 'sequential', thresholds: [75, 100, 115, 130, 150] },
    change: {
      valueStyle: 'per-100',
      goodDirection: 'up',
      thresholds: {
        1: mirror(1, 3, 8),
        3: mirror(2.5, 10, 20),
        5: mirror(5, 15, 30),
        10: mirror(5, 20, 40),
      },
    },
  },
  {
    id: 'broadband-subscriptions',
    category: 'technology',
    seriesCode: BROADBAND_SUBSCRIPTIONS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-100',
    scale: { type: 'sequential', thresholds: [1, 5, 15, 30, 40] },
    change: {
      valueStyle: 'per-100',
      goodDirection: 'up',
      thresholds: {
        1: mirror(0.1, 0.5, 1.5),
        3: mirror(0.5, 2, 4),
        5: mirror(1, 4, 8),
        10: mirror(1, 6, 12),
      },
    },
  },
  {
    id: 'secure-servers',
    category: 'technology',
    seriesCode: SECURE_SERVERS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'per-million',
    scale: { type: 'sequential', thresholds: [10, 100, 1000, 10000, 100000] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: 'up',
      thresholds: {
        1: mirror(5, 20, 50),
        3: mirror(10, 40, 100),
        5: mirror(25, 100, 250),
        10: mirror(500, 1500, 5000),
      },
    },
  },
  {
    id: 'scientific-articles',
    category: 'technology',
    seriesCode: SCIENTIFIC_ARTICLES_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'articles',
    scale: { type: 'sequential', thresholds: [0.001, 0.01, 0.1, 1, 3] },
    change: {
      valueStyle: 'percent-change',
      goodDirection: null,
      thresholds: {
        1: mirror(2.5, 7.5, 20),
        3: mirror(5, 20, 50),
        5: mirror(10, 50, 125),
        10: mirror(25, 100, 250),
      },
    },
  },
  {
    id: 'same-sex-marriage',
    category: 'laws',
    seriesCode: SAME_SEX_MARRIAGE_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'status', ramp: 'brown', thresholds: [1, 2, 3] },
    statuses: ['legal', 'parts', 'unions', 'not-legal'],
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 1, 3),
        3: mirror(0.5, 2, 5),
        5: mirror(1, 3, 8),
        10: mirror(1, 5, 15),
      },
    },
  },
  {
    id: 'cannabis',
    category: 'laws',
    seriesCode: CANNABIS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'status', ramp: 'green', thresholds: [1, 2, 3, 4] },
    statuses: ['legal', 'court-ruling', 'parts', 'tolerated', 'not-legal'],
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 1, 3),
        3: mirror(0.5, 2, 5),
        5: mirror(1, 3, 8),
        10: mirror(1, 5, 15),
      },
    },
  },
  {
    id: 'medical-cannabis',
    category: 'laws',
    seriesCode: MEDICAL_CANNABIS_SERIES_CODE,
    timing: { type: 'yearly' },
    valueStyle: 'percent',
    scale: { type: 'status', ramp: 'green', thresholds: [1, 2, 3] },
    statuses: ['prescription', 'parts', 'products', 'no-programme'],
    change: {
      valueStyle: 'percent',
      goodDirection: null,
      thresholds: {
        1: mirror(0.25, 1, 3),
        3: mirror(0.5, 2, 5),
        5: mirror(1, 3, 8),
        10: mirror(1, 5, 15),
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
