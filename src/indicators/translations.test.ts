import { describe, expect, it } from 'vitest';
import type { Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import {
  CANCER_DEATH_RATE_SERIES_CODE,
  CO2_EMISSIONS_SERIES_CODE,
  CURRENT_ACCOUNT_SERIES_CODE,
  DRINKING_WATER_SERIES_CODE,
  ELECTRICITY_SERIES_CODE,
  findIndicator,
  FRESHWATER_WITHDRAWALS_SERIES_CODE,
  GINI_SERIES_CODE,
  GREENHOUSE_GASES_SERIES_CODE,
  MEDIAN_AGE_SERIES_CODE,
  MOBILE_SUBSCRIPTIONS_SERIES_CODE,
  NET_MIGRATION_SERIES_CODE,
  OLD_AGE_DEPENDENCY_SERIES_CODE,
  POPULATION_GROWTH_SERIES_CODE,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  SCIENTIFIC_ARTICLES_SERIES_CODE,
  SUICIDE_RATE_SERIES_CODE,
  UNEMPLOYMENT_SERIES_CODE,
  WOMEN_IN_LABOUR_FORCE_SERIES_CODE,
  YOUTH_UNEMPLOYMENT_SERIES_CODE,
} from './catalogue';
import { buildCountryView, getHeadline } from './countryView';
import { makeSeries, makeTrend, NO_SOURCE } from './fixtures';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { createChangeLens, createLevelLens } from './lens';
import type { ChangeWindow, IndicatorId, Series, SeriesValue } from './types';
import { describeCountry, describeHeadline } from './wording';

type Sentences = Record<Language, string | null>;

const NO_DATA: Sentences = { en: null, 'pt-BR': null, es: null };
const LANGUAGES: readonly Language[] = ['en', 'pt-BR', 'es'];

const COUNTRIES = ['BRA', 'CHN', 'USA', 'DEU', 'JPN', 'ARG'];
const OTHERS = Array.from({ length: 25 }, (_, index) => `X${index}`);
const QUARTERS = ['2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3'];

function makeSparseSeries(others: number, values: Record<string, SeriesValue[]>): Series {
  const rows = OTHERS.map((code) => [code, [null, null, others, others]]);
  return makeSeries([2017, 2022, 2023, 2024], { ...values, ...Object.fromEntries(rows) });
}

const SERIES: Readonly<Record<string, Series>> = {
  [UNEMPLOYMENT_SERIES_CODE]: makeSeries(
    [2022, 2025],
    { BRA: [9.231, 5.8], CHN: [4.98, 4.69], USA: [3.7, 4.3], DEU: [3.1, 3.8], JPN: [2.6, 2.5], ARG: [6.8, 1] },
    { estimates: { CHN: '11' } },
  ),
  [QUARTERLY_UNEMPLOYMENT_SERIES_CODE]: makeSeries(
    QUARTERS,
    {
      BRA: [5.58, 5.1, 6, 5.5, 5.14],
      USA: [4.46, 4.4, 4.3, 4.2, 4.245],
      DEU: [4, 3.9, 4, 4.1, 4.2],
      JPN: [2.5, 2.5, 2.6, 2.6, 2.5],
      ARG: [7, 7, 7, 7, 6],
    },
    { breaks: { USA: '01000' } },
  ),
  'NY.GDP.PCAP.CD': makeSeries([2025], {
    BRA: [10713.2],
    CHN: [13862],
    USA: [90027],
    DEU: [61283],
    JPN: [35951],
    ARG: [1500],
  }),
  'NY.GDP.PCAP.KD.ZG': makeSeries([2025], {
    BRA: [1.9],
    CHN: [5.1],
    USA: [1.6],
    DEU: [0.2],
    JPN: [-1.7],
    ARG: [6],
  }),
  'FP.CPI.TOTL.ZG': makeSeries([2022, 2025], {
    BRA: [9.28, 5],
    CHN: [2, 0.1],
    USA: [8, 2.7],
    DEU: [6.9, 2.2],
    JPN: [2.5, 3.2],
    ARG: [72, 30],
  }),
  'NY.GDP.MKTP.KD.ZG': makeSeries([2025], {
    BRA: [2.29],
    CHN: [4.96],
    USA: [2.16],
    DEU: [0.23],
    JPN: [1.19],
    ARG: [4.4],
  }),
  'SI.POV.DDAY': makeSparseSeries(2, {
    BRA: [5, 4, 3.8, 3],
    CHN: [1, 0.9, null, null],
    USA: [1, 1.2, 1.2, 1.1],
    DEU: [0.5, 0.7, null, null],
    JPN: [0.7, null, null, null],
    ARG: [1, 1, 1, 5],
  }),
  [GINI_SERIES_CODE]: makeSparseSeries(35, {
    BRA: [53, 52, 51, 50.3],
    CHN: [39, 36, null, null],
    USA: [41, 41.7, 41.8, 41.8],
    DEU: [31, 33.7, null, null],
    JPN: [32, null, null, null],
    ARG: [41, 41, 42, 42.4],
  }),
  'VC.IHR.PSRC.P5': makeSparseSeries(3, {
    BRA: [30, 21, 19.28, null],
    CHN: [0.6, 0.5, null, null],
    USA: [5, 6.4, 5.8, null],
    DEU: [1, 0.8, 0.9, null],
    JPN: [0.2, null, null, null],
    ARG: [5, 4.3, 4.5, null],
  }),
  'SP.DYN.TFRT.IN': makeSeries([2024], {
    BRA: [1.614],
    CHN: [1.013],
    USA: [1.627],
    DEU: [1.36],
    ARG: [1.5],
  }),
  [MEDIAN_AGE_SERIES_CODE]: makeSeries([2023], {
    BRA: [33.942],
    CHN: [39.066],
    USA: [38.023],
    DEU: [45.147],
    ARG: [32.3],
  }),
  [YOUTH_UNEMPLOYMENT_SERIES_CODE]: makeSeries(
    [2025],
    { BRA: [16.2], CHN: [15.1], USA: [9.8], DEU: [6.6], JPN: [4.1], ARG: [19] },
    { estimates: { CHN: '1' } },
  ),
  [WOMEN_IN_LABOUR_FORCE_SERIES_CODE]: makeSeries(
    [2022, 2025],
    { BRA: [52.6, 53.7], CHN: [59.9, 58.1], USA: [56, 56.2], DEU: [56.1, 56.8], JPN: [54.3, 56], ARG: [51.6, 52] },
    { estimates: { CHN: '11' } },
  ),
  'SP.DYN.IMRT.IN': makeSeries([2024], { BRA: [12.4], CHN: [4.3], USA: [5.4], DEU: [3], ARG: [8] }),
  'SH.XPD.CHEX.GD.ZS': makeSeries([2020, 2023], {
    BRA: [10.1, 9.7],
    CHN: [5.6, 5.9],
    USA: [18.6, 16.7],
    DEU: [12.7, 11.8],
    ARG: [10.4, 9.9],
  }),
  'SG.GEN.PARL.ZS': makeSeries([2022, 2025], {
    BRA: [14.8, 18.1],
    CHN: [24.9, 26.5],
    USA: [28.4, 28.7],
    DEU: [35.1, 32.4],
    ARG: [44.8, 42.4],
  }),
  'SP.POP.65UP.TO.ZS': makeSeries([2025], { BRA: [11.6], CHN: [14.9], USA: [18.4], DEU: [23.7], ARG: [12.6] }),
  'EN.GHG.CO2.PC.CE.AR5': makeSeries([2021, 2024], {
    BRA: [2.41, 2.25],
    CHN: [8.8, 9.29],
    USA: [14.6, 13.6],
    DEU: [7.9, 1.5],
    ARG: [4.2, 3.9],
  }),
  [POPULATION_GROWTH_SERIES_CODE]: makeSeries([2022, 2025], {
    BRA: [0.45, 0.38],
    CHN: [-0.01, -0.21],
    USA: [0.58, 0.5],
    DEU: [0.72, 0.02],
    JPN: [-0.44, -0.47],
    ARG: [0.2, 0.6],
  }),
  [ELECTRICITY_SERIES_CODE]: makeSeries([2022, 2025], {
    BRA: [3200, 3489.19],
    CHN: [6200, 7300],
    USA: [12800, 13100],
    DEU: [6700, 5900],
    ARG: [3400, 3500],
  }),
  [CURRENT_ACCOUNT_SERIES_CODE]: makeSeries([2022, 2025], {
    BRA: [-2, -3.04],
    CHN: [2.4, 3.7],
    USA: [-3.8, -3.6],
    DEU: [3.8, 0.02],
    ARG: [-0.6, 1.2],
  }),
  [NET_MIGRATION_SERIES_CODE]: makeSeries([2022, 2025], {
    BRA: [-0.4, -1.02],
    CHN: [-0.3, 0.02],
    USA: [6, 3.6],
    DEU: [2.4, -4],
    ARG: [0.1, 0.3],
  }),
  [CANCER_DEATH_RATE_SERIES_CODE]: makeSeries([2018, 2021, 2023], {
    BRA: [178.4, 166.1, 163.7],
    CHN: [181.2, 182.9, 187.2],
    USA: [179.8, 167.9, 164.3],
    DEU: [192.5, 184.6, 182.1],
    ARG: [186.3, 180.2, 178.8],
  }),
  [SUICIDE_RATE_SERIES_CODE]: makeSeries([2018, 2021, 2025], {
    BRA: [6.9, 7.6, null],
    CHN: [8.8, 8.6, null],
    USA: [15.7, 15.6, null],
    DEU: [12.7, 12.9, null],
    ARG: [9, 8.1, null],
  }),
  [CO2_EMISSIONS_SERIES_CODE]: makeSeries([2024], {
    BRA: [478.2],
    CHN: [13124.7],
    USA: [4633.1],
    DEU: [572.3],
    ARG: [179.4],
    WLD: [39632.6],
  }),
  [GREENHOUSE_GASES_SERIES_CODE]: makeSeries([2024], {
    BRA: [6.13],
    CHN: [11.02],
    USA: [17.3],
    DEU: [7.87],
    ARG: [8.12],
  }),
  [SCIENTIFIC_ARTICLES_SERIES_CODE]: makeSeries([2020, 2023], {
    BRA: [70292.9, 60000],
    CHN: [669744.3, 932711.93],
    USA: [455856, 430000],
    DEU: [109379, 109000],
    ARG: [0.2, 0.33],
    WLD: [2868000, 3271296],
  }),
  [FRESHWATER_WITHDRAWALS_SERIES_CODE]: makeSeries([2022], {
    BRA: [1.2],
    CHN: [20.2],
    USA: [15.8],
    DEU: [326],
    ARG: [12.9],
  }),
  [MOBILE_SUBSCRIPTIONS_SERIES_CODE]: makeSeries([2025], {
    BRA: [101.7],
    CHN: [132],
    USA: [114.3],
    DEU: [126.6],
    ARG: [131],
  }),
  [OLD_AGE_DEPENDENCY_SERIES_CODE]: makeSeries([2022, 2025], {
    BRA: [14.74, 16.61],
    CHN: [20, 21.5],
    USA: [26.6, 28.5],
    DEU: [35.1, 37.4],
    ARG: [18.6, 19.1],
  }),
  [DRINKING_WATER_SERIES_CODE]: makeSeries([2024], {
    BRA: [99.97],
    CHN: [97.6],
    USA: [99.99],
    DEU: [100],
    ARG: [99.9],
  }),
  'IT.NET.USER.ZS': makeSeries([2024], { BRA: [84.5], CHN: [91.6], USA: [94.7], DEU: [93.5], ARG: [89.7] }),
};

function viewIndicator(id: IndicatorId, windowYears: ChangeWindow | null = null): IndicatorView {
  const indicator = findIndicator(id)!;
  const lens =
    windowYears === null ? createLevelLens(indicator) : createChangeLens(indicator, windowYears);
  const codes = indicator.timing.type === 'yearly' ? COUNTRIES : [...COUNTRIES, ...OTHERS];
  return buildIndicatorView(lens, SERIES[indicator.seriesCode], codes);
}

function clean(text: string | null | undefined): string | null {
  return text?.replaceAll('\u2060', '').replaceAll('\u00a0', ' ') ?? null;
}

function describeIn(language: Language, view: IndicatorView, iso3: string): string | null {
  const messages = getMessages(language);
  const country = buildCountryView(messages, view, iso3, NO_SOURCE);
  return clean(describeCountry(messages, view, country, iso3));
}

function describeInAll(view: IndicatorView, iso3: string): Sentences {
  const [en, portuguese, es] = LANGUAGES.map((language) => describeIn(language, view, iso3));
  return { en, 'pt-BR': portuguese, es };
}

describe('sheet sentences', () => {
  it.each<[IndicatorId, string, Sentences]>([
    [
      'unemployment',
      'BRA',
      {
        en: 'Unemployment was 5.8% in 2025, the highest among 5 countries with survey figures.',
        'pt-BR':
          'O desemprego foi de 5,8% em 2025, o mais alto entre 5 países com dados de pesquisas.',
        es: 'El desempleo fue del 5,8 % en 2025, el más alto entre 5 países con datos de encuestas.',
      },
    ],
    [
      'unemployment',
      'CHN',
      {
        en: 'Unemployment is estimated at 4.7% in 2025. ILO estimate: there is no national survey figure for 2025.',
        'pt-BR':
          'O desemprego foi de 4,7% em 2025, segundo estimativa da OIT. Não há dados de pesquisas nacionais para 2025.',
        es: 'El desempleo fue del 4,7 % en 2025, según una estimación de la OIT. No hay datos de encuestas nacionales para 2025.',
      },
    ],
    [
      'unemployment-quarterly',
      'BRA',
      {
        en: 'Unemployment was 5.1% in 2026-Q3, the 2nd highest among 5 countries.',
        'pt-BR': 'O desemprego foi de 5,1% em 2026-T3, o 2º mais alto entre 5 países.',
        es: 'El desempleo fue del 5,1 % en 2026-T3, el 2.º más alto entre 5 países.',
      },
    ],
    ['unemployment-quarterly', 'CHN', NO_DATA],
    [
      'gdp-per-capita',
      'BRA',
      {
        en: 'GDP per capita was US$10,713 in 2025, the 2nd lowest among 6 countries.',
        'pt-BR': 'O PIB per capita foi de US$ 10.713 em 2025, o 2º mais baixo entre 6 países.',
        es: 'El PIB per cápita fue de US$ 10.713 en 2025, el 2.º más bajo entre 6 países.',
      },
    ],
    [
      'gdp-per-capita-growth',
      'CHN',
      {
        en: 'GDP per capita grew 5.1% in 2025, the 2nd fastest growth among 6 countries.',
        'pt-BR': 'O PIB per capita cresceu 5,1% em 2025, o 2º maior crescimento entre 6 países.',
        es: 'El PIB per cápita creció un 5,1 % en 2025, el 2.º mayor crecimiento entre 6 países.',
      },
    ],
    [
      'gdp-growth',
      'CHN',
      {
        en: 'GDP grew 5.0% in 2025, the fastest growth among 6 countries.',
        'pt-BR': 'O PIB cresceu 5,0% em 2025, o maior crescimento entre 6 países.',
        es: 'El PIB creció un 5,0 % en 2025, el mayor crecimiento entre 6 países.',
      },
    ],
    [
      'poverty',
      'BRA',
      {
        en: 'The poverty rate was 3.0% in 2024, the 2nd highest among 30 countries.',
        'pt-BR': 'A taxa de pobreza foi de 3,0% em 2024, a 2ª mais alta entre 30 países.',
        es: 'La tasa de pobreza fue del 3,0 % en 2024, la 2.ª más alta entre 30 países.',
      },
    ],
    [
      'poverty',
      'DEU',
      {
        en: 'The poverty rate was 0.7% in 2022, the lowest among 30 countries.',
        'pt-BR': 'A taxa de pobreza foi de 0,7% em 2022, a mais baixa entre 30 países.',
        es: 'La tasa de pobreza fue del 0,7 % en 2022, la más baja entre 30 países.',
      },
    ],
    ['poverty', 'JPN', NO_DATA],
    [
      'inequality',
      'BRA',
      {
        en: 'The Gini index was 50.3 in 2024, the highest among 30 countries.',
        'pt-BR': 'O índice de Gini foi de 50,3 em 2024, o mais alto entre 30 países.',
        es: 'El índice de Gini fue de 50,3 en 2024, el más alto entre 30 países.',
      },
    ],
    ['inequality', 'JPN', NO_DATA],
    [
      'homicide-rate',
      'BRA',
      {
        en: 'The homicide rate was 19.3 per 100,000 people in 2023, the highest among 30 countries.',
        'pt-BR': 'A taxa de homicídios foi de 19,3 por 100 mil habitantes em 2023, a mais alta entre 30 países.',
        es: 'La tasa de homicidios fue de 19,3 por cada 100.000 habitantes en 2023, la más alta entre 30 países.',
      },
    ],
    ['homicide-rate', 'JPN', NO_DATA],
    [
      'fertility',
      'BRA',
      {
        en: 'The fertility rate was 1.61 births per woman in 2024, the 2nd highest among 5 countries.',
        'pt-BR': 'A taxa de fecundidade foi de 1,61 filho por mulher em 2024, a 2ª mais alta entre 5 países.',
        es: 'La tasa de fecundidad fue de 1,61 hijos por mujer en 2024, la 2.ª más alta entre 5 países.',
      },
    ],
    ['fertility', 'JPN', NO_DATA],
    [
      'median-age',
      'DEU',
      {
        en: 'The median age was 45.1 years in 2023, the highest among 5 countries.',
        'pt-BR': 'A idade mediana foi de 45,1 anos em 2023, a mais alta entre 5 países.',
        es: 'La edad mediana fue de 45,1 años en 2023, la más alta entre 5 países.',
      },
    ],
    ['median-age', 'JPN', NO_DATA],
    [
      'youth-unemployment',
      'BRA',
      {
        en: 'Youth unemployment was 16.2% in 2025, the 2nd highest among 5 countries with survey figures.',
        'pt-BR':
          'O desemprego entre jovens foi de 16,2% em 2025, o 2º mais alto entre 5 países com dados de pesquisas.',
        es: 'El desempleo juvenil fue del 16,2 % en 2025, el 2.º más alto entre 5 países con datos de encuestas.',
      },
    ],
    [
      'women-in-labour-force',
      'CHN',
      {
        en: "Women's participation in the labour force is estimated at 58.1% in 2025. ILO estimate: there is no national survey figure for 2025.",
        'pt-BR':
          'A participação das mulheres na força de trabalho foi de 58,1% em 2025, segundo estimativa da OIT. Não há dados de pesquisas nacionais para 2025.',
        es: 'La participación de las mujeres en la fuerza de trabajo fue del 58,1 % en 2025, según una estimación de la OIT. No hay datos de encuestas nacionales para 2025.',
      },
    ],
    [
      'infant-mortality',
      'BRA',
      {
        en: 'The infant mortality rate was 12.4 per 1,000 live births in 2024, the highest among 5 countries.',
        'pt-BR':
          'A taxa de mortalidade infantil foi de 12,4 por mil nascidos vivos em 2024, a mais alta entre 5 países.',
        es: 'La tasa de mortalidad infantil fue de 12,4 por cada 1000 nacidos vivos en 2024, la más alta entre 5 países.',
      },
    ],
    [
      'health-spending',
      'BRA',
      {
        en: 'Health spending as a share of GDP was 9.7% in 2023, the 2nd lowest among 5 countries.',
        'pt-BR':
          'O gasto com saúde como proporção do PIB foi de 9,7% em 2023, o 2º mais baixo entre 5 países.',
        es: 'El gasto en salud como proporción del PIB fue del 9,7 % en 2023, el 2.º más bajo entre 5 países.',
      },
    ],
    [
      'women-in-parliament',
      'BRA',
      {
        en: "Women's share of seats in parliament was 18.1% in 2025, the lowest among 5 countries.",
        'pt-BR':
          'A participação das mulheres no parlamento foi de 18,1% em 2025, a mais baixa entre 5 países.',
        es: 'La proporción de mujeres en el parlamento fue del 18,1 % en 2025, la más baja entre 5 países.',
      },
    ],
    [
      'aged-65-and-over',
      'DEU',
      {
        en: 'The share of people aged 65 and over was 23.7% in 2025, the highest among 5 countries.',
        'pt-BR':
          'A proporção de pessoas com 65 anos ou mais foi de 23,7% em 2025, a mais alta entre 5 países.',
        es: 'La proporción de personas de 65 años o más fue del 23,7 % en 2025, la más alta entre 5 países.',
      },
    ],
    [
      'co2-per-person',
      'BRA',
      {
        en: 'The amount of CO2 emitted per person was 2.25 tonnes in 2024, the 2nd lowest among 5 countries.',
        'pt-BR':
          'A emissão de CO2 por pessoa foi de 2,25 toneladas em 2024, a 2ª mais baixa entre 5 países.',
        es: 'La emisión de CO2 por persona fue de 2,25 toneladas en 2024, la 2.ª más baja entre 5 países.',
      },
    ],
    [
      'internet-users',
      'USA',
      {
        en: 'The share of internet users was 94.7% in 2024, the highest among 5 countries.',
        'pt-BR':
          'A proporção de usuários de internet foi de 94,7% em 2024, a mais alta entre 5 países.',
        es: 'La proporción de usuarios de internet fue del 94,7 % en 2024, la más alta entre 5 países.',
      },
    ],
    ['internet-users', 'JPN', NO_DATA],
    [
      'population-growth',
      'BRA',
      {
        en: 'The population grew 0.4% in 2025, the 3rd fastest growth among 6 countries.',
        'pt-BR': 'A população cresceu 0,4% em 2025, o 3º maior crescimento entre 6 países.',
        es: 'La población creció un 0,4 % en 2025, el 3.º mayor crecimiento entre 6 países.',
      },
    ],
    [
      'population-growth',
      'JPN',
      {
        en: 'The population shrank 0.5% in 2025, the fastest decline among 6 countries.',
        'pt-BR': 'A população diminuiu 0,5% em 2025, a maior redução entre 6 países.',
        es: 'La población disminuyó un 0,5 % en 2025, la mayor disminución entre 6 países.',
      },
    ],
    [
      'population-growth',
      'DEU',
      {
        en: 'The population barely changed in 2025.',
        'pt-BR': 'A população ficou praticamente estável em 2025.',
        es: 'La población se mantuvo prácticamente estable en 2025.',
      },
    ],
    [
      'electricity-per-person',
      'BRA',
      {
        en: 'Electricity generation per person was 3,489 kWh in 2025, the lowest among 5 countries.',
        'pt-BR':
          'A geração de eletricidade por pessoa foi de 3.489 kWh em 2025, a mais baixa entre 5 países.',
        es: 'La generación de electricidad por persona fue de 3489 kWh en 2025, la más baja entre 5 países.',
      },
    ],
    [
      'current-account',
      'CHN',
      {
        en: 'The current account had a surplus of 3.7% of GDP in 2025, the largest surplus among 5 countries.',
        'pt-BR':
          'A conta corrente teve superávit de 3,7% do PIB em 2025, o maior superávit entre 5 países.',
        es: 'La cuenta corriente tuvo un superávit del 3,7 % del PIB en 2025, el mayor superávit entre 5 países.',
      },
    ],
    [
      'current-account',
      'BRA',
      {
        en: 'The current account had a deficit of 3.0% of GDP in 2025, the 2nd largest deficit among 5 countries.',
        'pt-BR':
          'A conta corrente teve déficit de 3,0% do PIB em 2025, o 2º maior déficit entre 5 países.',
        es: 'La cuenta corriente tuvo un déficit del 3,0 % del PIB en 2025, el 2.º mayor déficit entre 5 países.',
      },
    ],
    [
      'current-account',
      'DEU',
      {
        en: 'The current account was in balance in 2025.',
        'pt-BR': 'A conta corrente ficou equilibrada em 2025.',
        es: 'La cuenta corriente estuvo equilibrada en 2025.',
      },
    ],
    [
      'net-migration',
      'USA',
      {
        en: 'Migration added 3.6 people per 1,000 in 2025, the largest net gain among 5 countries.',
        'pt-BR':
          'O saldo migratório foi positivo em 3,6 por mil habitantes em 2025, o maior ganho entre 5 países.',
        es: 'La migración sumó 3,6 personas por cada 1000 habitantes en 2025, la mayor ganancia entre 5 países.',
      },
    ],
    [
      'net-migration',
      'BRA',
      {
        en: 'Migration took away 1.0 people per 1,000 in 2025, the 2nd largest net loss among 5 countries.',
        'pt-BR':
          'O saldo migratório foi negativo em 1,0 por mil habitantes em 2025, a 2ª maior perda entre 5 países.',
        es: 'La migración restó 1,0 personas por cada 1000 habitantes en 2025, la 2.ª mayor pérdida entre 5 países.',
      },
    ],
    [
      'net-migration',
      'CHN',
      {
        en: 'Arrivals and departures were about even in 2025.',
        'pt-BR': 'As chegadas e as saídas ficaram praticamente iguais em 2025.',
        es: 'Las llegadas y las salidas quedaron prácticamente igualadas en 2025.',
      },
    ],
    [
      'cancer-death-rate',
      'BRA',
      {
        en: 'The cancer death rate was 163.7 per 100,000 people in 2023, the lowest among 5 countries.',
        'pt-BR':
          'A taxa de mortalidade por câncer foi de 163,7 por 100 mil habitantes em 2023, a mais baixa entre 5 países.',
        es: 'La tasa de mortalidad por cáncer fue de 163,7 por cada 100.000 habitantes en 2023, la más baja entre 5 países.',
      },
    ],
    [
      'suicide-rate',
      'BRA',
      {
        en: 'The suicide rate was 7.6 per 100,000 people in 2021, the lowest among 5 countries.',
        'pt-BR':
          'A taxa de suicídio foi de 7,6 por 100 mil habitantes em 2021, a mais baixa entre 5 países.',
        es: 'La tasa de suicidio fue de 7,6 por cada 100.000 habitantes en 2021, la más baja entre 5 países.',
      },
    ],
    [
      'co2-emissions',
      'BRA',
      {
        en: 'The amount of CO2 emitted was 478 million tonnes in 2024, 1.2% of world emissions, the 4th largest among 5 countries.',
        'pt-BR':
          'A emissão de CO2 foi de 478 milhões de toneladas em 2024, 1,2% das emissões mundiais, a 4ª maior entre 5 países.',
        es: 'La emisión de CO2 fue de 478 millones de toneladas en 2024, el 1,2 % de las emisiones mundiales, la 4.ª mayor entre 5 países.',
      },
    ],
    [
      'greenhouse-gases-per-person',
      'BRA',
      {
        en: 'The amount of greenhouse gases emitted per person, in CO2 equivalent, was 6.13 tonnes in 2024, the lowest among 5 countries.',
        'pt-BR':
          'A emissão de gases de efeito estufa por pessoa, em CO2 equivalente, foi de 6,13 toneladas em 2024, a mais baixa entre 5 países.',
        es: 'La emisión de gases de efecto invernadero por persona, en CO2 equivalente, fue de 6,13 toneladas en 2024, la más baja entre 5 países.',
      },
    ],
    [
      'scientific-articles',
      'CHN',
      {
        en: 'The output of scientific articles was 933 thousand articles in 2023, 28.5% of the world total, the largest among 5 countries.',
        'pt-BR':
          'A produção de artigos científicos foi de 933 mil artigos em 2023, 28,5% do total mundial, a maior entre 5 países.',
        es: 'La producción de artículos científicos fue de 933 mil artículos en 2023, el 28,5 % del total mundial, la mayor entre 5 países.',
      },
    ],
    [
      'freshwater-withdrawals',
      'DEU',
      {
        en: "Freshwater withdrawal as a share of the country's own renewable water was 326.0% in 2022, the highest among 5 countries.",
        'pt-BR':
          'A retirada de água doce como proporção da água renovável do próprio país foi de 326,0% em 2022, a mais alta entre 5 países.',
        es: 'La extracción de agua dulce como proporción del agua renovable del propio país fue del 326,0 % en 2022, la más alta entre 5 países.',
      },
    ],
    [
      'mobile-subscriptions',
      'BRA',
      {
        en: 'The number of mobile phone subscriptions was 101.7 per 100 people in 2025, the lowest among 5 countries.',
        'pt-BR':
          'O número de linhas de celular foi de 101,7 por 100 habitantes em 2025, o mais baixo entre 5 países.',
        es: 'El número de líneas de telefonía móvil fue de 101,7 por cada 100 habitantes en 2025, el más bajo entre 5 países.',
      },
    ],
    [
      'old-age-dependency',
      'DEU',
      {
        en: 'The old-age dependency ratio was 37.4 per 100 people aged 15 to 64 in 2025, the highest among 5 countries.',
        'pt-BR':
          'A razão de dependência de idosos foi de 37,4 por 100 pessoas de 15 a 64 anos em 2025, a mais alta entre 5 países.',
        es: 'La tasa de dependencia de personas mayores fue de 37,4 por cada 100 personas de 15 a 64 años en 2025, la más alta entre 5 países.',
      },
    ],
    [
      'drinking-water',
      'BRA',
      {
        en: 'The share of people with basic drinking water was 100.0% in 2024, the joint highest among 5 countries.',
        'pt-BR':
          'A proporção de pessoas com água potável básica foi de 100,0% em 2024, a mais alta entre 5 países, em empate com outros 2.',
        es: 'La proporción de personas con agua potable básica fue del 100,0 % en 2024, la más alta entre 5 países, en empate con otros 2.',
      },
    ],
  ])('describes %s in %s', (id, iso3, sentences) => {
    expect(describeInAll(viewIndicator(id), iso3)).toEqual(sentences);
  });

  it.each<[IndicatorId, ChangeWindow, string, Sentences]>([
    [
      'unemployment',
      3,
      'BRA',
      {
        en: 'Unemployment fell from 9.2% to 5.8%, the 2nd largest fall among 5 countries with survey figures.',
        'pt-BR':
          'O desemprego caiu de 9,2% para 5,8%, a 2ª maior queda entre 5 países com dados de pesquisas.',
        es: 'El desempleo bajó del 9,2 % al 5,8 %, la 2.ª mayor caída entre 5 países con datos de encuestas.',
      },
    ],
    [
      'unemployment',
      3,
      'CHN',
      {
        en: 'Unemployment is estimated to have fallen from 5.0% to 4.7%. ILO estimate: there is no national survey figure for these years.',
        'pt-BR':
          'O desemprego caiu de 5,0% para 4,7%, segundo estimativas da OIT. Não há dados de pesquisas nacionais para esses anos.',
        es: 'El desempleo bajó del 5,0 % al 4,7 %, según estimaciones de la OIT. No hay datos de encuestas nacionales para esos años.',
      },
    ],
    [
      'unemployment-quarterly',
      1,
      'BRA',
      {
        en: 'Unemployment fell from 5.6% in 2025-Q3 to 5.1% in 2026-Q3, the 2nd largest fall among 5 countries.',
        'pt-BR':
          'O desemprego caiu de 5,6% em 2025-T3 para 5,1% em 2026-T3, a 2ª maior queda entre 5 países.',
        es: 'El desempleo bajó del 5,6 % en 2025-T3 al 5,1 % en 2026-T3, la 2.ª mayor caída entre 5 países.',
      },
    ],
    ['unemployment-quarterly', 1, 'CHN', NO_DATA],
    [
      'inflation',
      3,
      'BRA',
      {
        en: 'Inflation fell from 9.3% to 5.0%, a smaller fall than in 3 of 6 countries.',
        'pt-BR': 'A inflação caiu de 9,3% para 5,0%, queda menor que a de 3 dos 6 países.',
        es: 'La inflación bajó del 9,3 % al 5,0 %, una caída menor que la de 3 de los 6 países.',
      },
    ],
    [
      'women-in-labour-force',
      3,
      'BRA',
      {
        en: "Women's participation in the labour force rose from 52.6% to 53.7%, the 2nd largest rise among 5 countries with survey figures.",
        'pt-BR':
          'A participação das mulheres na força de trabalho subiu de 52,6% para 53,7%, a 2ª maior alta entre 5 países com dados de pesquisas.',
        es: 'La participación de las mujeres en la fuerza de trabajo subió del 52,6 % al 53,7 %, el 2.º mayor aumento entre 5 países con datos de encuestas.',
      },
    ],
    [
      'co2-per-person',
      3,
      'DEU',
      {
        en: 'The amount of CO2 emitted per person fell from 7.90 to 1.50 tonnes, the largest fall among 5 countries.',
        'pt-BR':
          'A emissão de CO2 por pessoa caiu de 7,90 para 1,50 tonelada, a maior queda entre 5 países.',
        es: 'La emisión de CO2 por persona bajó de 7,90 a 1,50 toneladas, la mayor caída entre 5 países.',
      },
    ],
    [
      'health-spending',
      3,
      'USA',
      {
        en: 'Health spending as a share of GDP fell from 18.6% to 16.7%, the largest fall among 5 countries.',
        'pt-BR':
          'O gasto com saúde como proporção do PIB caiu de 18,6% para 16,7%, a maior queda entre 5 países.',
        es: 'El gasto en salud como proporción del PIB bajó del 18,6 % al 16,7 %, la mayor caída entre 5 países.',
      },
    ],
    [
      'women-in-parliament',
      3,
      'BRA',
      {
        en: "Women's share of seats in parliament rose from 14.8% to 18.1%, the largest rise among 5 countries.",
        'pt-BR':
          'A participação das mulheres no parlamento subiu de 14,8% para 18,1%, a maior alta entre 5 países.',
        es: 'La proporción de mujeres en el parlamento subió del 14,8 % al 18,1 %, el mayor aumento entre 5 países.',
      },
    ],
    [
      'population-growth',
      3,
      'ARG',
      {
        en: 'Population growth rose from 0.2% to 0.6%, the largest rise among 6 countries.',
        'pt-BR': 'O crescimento populacional subiu de 0,2% para 0,6%, a maior alta entre 6 países.',
        es: 'El crecimiento de la población subió del 0,2 % al 0,6 %, el mayor aumento entre 6 países.',
      },
    ],
    [
      'electricity-per-person',
      3,
      'DEU',
      {
        en: 'Electricity generation per person fell 11.9%, from 6,700 to 5,900 kWh, the largest fall among 5 countries.',
        'pt-BR':
          'A geração de eletricidade por pessoa caiu 11,9%, de 6.700 para 5.900 kWh, a maior queda entre 5 países.',
        es: 'La generación de electricidad por persona bajó un 11,9 %, de 6700 a 5900 kWh, la mayor caída entre 5 países.',
      },
    ],
    [
      'current-account',
      3,
      'ARG',
      {
        en: 'The current account balance as a share of GDP rose from −0.6% to 1.2%, the largest rise among 5 countries.',
        'pt-BR':
          'O saldo em conta corrente como proporção do PIB subiu de −0,6% para 1,2%, a maior alta entre 5 países.',
        es: 'El saldo por cuenta corriente como proporción del PIB subió de −0,6 % al 1,2 %, el mayor aumento entre 5 países.',
      },
    ],
    [
      'suicide-rate',
      3,
      'BRA',
      {
        en: 'The suicide rate rose from 6.9 in 2018 to 7.6 per 100,000 people in 2021, the largest rise among 5 countries.',
        'pt-BR':
          'A taxa de suicídio subiu de 6,9 em 2018 para 7,6 por 100 mil habitantes em 2021, a maior alta entre 5 países.',
        es: 'La tasa de suicidio subió de 6,9 en 2018 a 7,6 por cada 100.000 habitantes en 2021, el mayor aumento entre 5 países.',
      },
    ],
    [
      'scientific-articles',
      3,
      'ARG',
      {
        en: 'The output of scientific articles rose 65.0%, from 0.2 to 0.3 articles, the largest rise among 5 countries.',
        'pt-BR':
          'A produção de artigos científicos subiu 65,0%, de 0,2 para 0,3 artigos, a maior alta entre 5 países.',
        es: 'La producción de artículos científicos subió un 65,0 %, de 0,2 a 0,3 artículos, el mayor aumento entre 5 países.',
      },
    ],
    [
      'old-age-dependency',
      3,
      'BRA',
      {
        en: 'The old-age dependency ratio rose from 14.7 to 16.6 per 100 people aged 15 to 64, a smaller rise than in 2 of 5 countries.',
        'pt-BR':
          'A razão de dependência de idosos subiu de 14,7 para 16,6 por 100 pessoas de 15 a 64 anos, alta menor que a de 2 dos 5 países.',
        es: 'La tasa de dependencia de personas mayores subió de 14,7 a 16,6 por cada 100 personas de 15 a 64 años, un aumento menor que el de 2 de los 5 países.',
      },
    ],
  ])('describes the change of %s over %i years in %s', (id, windowYears, iso3, sentences) => {
    expect(describeInAll(viewIndicator(id, windowYears), iso3)).toEqual(sentences);
  });

  it('warns about a break in the series', () => {
    const { en, 'pt-BR': portuguese, es } = describeInAll(
      viewIndicator('unemployment-quarterly', 1),
      'USA',
    );
    expect(en).toContain(
      '. ILOSTAT marks a break in this series in 2025-Q4, so the change may not be comparable.',
    );
    expect(portuguese).toContain(
      '. O ILOSTAT registra uma quebra nesta série em 2025-T4; por isso, a variação pode não ser comparável.',
    );
    expect(es).toContain(
      '. ILOSTAT señala una ruptura en esta serie en 2025-T4, por lo que la variación podría no ser comparable.',
    );
  });
});

describe('sheet sentences of rare cases', () => {
  const series = makeSeries(
    [2022, 2023, 2024, 2025],
    { AAA: [5, 5, 5, 4], BBB: [5, 5, 5, 4], CCC: [3, 3, 3, 3], DDD: [6, 6, 6, 8] },
    { breaks: { DDD: '0101' } },
  );
  const view = buildIndicatorView(makeTrend(), series, ['AAA', 'BBB', 'CCC', 'DDD']);

  it('shares a rank', () => {
    expect(describeInAll(view, 'AAA')).toEqual({
      en: 'Unemployment fell from 5.0% to 4.0%, the joint largest fall among 4 countries.',
      'pt-BR':
        'O desemprego caiu de 5,0% para 4,0%, a maior queda entre 4 países, em empate com outro país.',
      es: 'El desempleo bajó del 5,0 % al 4,0 %, la mayor caída entre 4 países, en empate con otro país.',
    });
  });

  it('holds steady', () => {
    expect(describeInAll(view, 'CCC')).toEqual({
      en: 'Unemployment held steady at 3.0% between 2022 and 2025.',
      'pt-BR': 'O desemprego ficou estável em 3,0% entre 2022 e 2025.',
      es: 'El desempleo se mantuvo estable en el 3,0 % entre 2022 y 2025.',
    });
  });

  it('lists several breaks', () => {
    expect(describeIn('en', view, 'DDD')).toContain('marks breaks in this series in 2023 and 2025,');
    expect(describeIn('pt-BR', view, 'DDD')).toContain('quebras nesta série em 2023 e 2025;');
    expect(describeIn('es', view, 'DDD')).toContain('rupturas en esta serie en 2023 y 2025,');
  });

  it('agrees the unit of a change with its size', () => {
    const headlines = (iso3: string) =>
      LANGUAGES.map((language) =>
        describeHeadline(getHeadline(getMessages(language), view, iso3)!),
      );
    expect(headlines('AAA')).toEqual([
      '−1.0 points since 2022',
      '−1,0 ponto desde 2022',
      '−1,0 puntos desde 2022',
    ]);
    expect(headlines('DDD')[1]).toBe('+2,0 pontos desde 2022');
  });
});
