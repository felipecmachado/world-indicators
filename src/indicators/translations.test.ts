import { describe, expect, it } from 'vitest';
import type { Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import {
  findIndicator,
  GINI_SERIES_CODE,
  MEDIAN_AGE_SERIES_CODE,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  UNEMPLOYMENT_SERIES_CODE,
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
  const country = buildCountryView(messages, view, iso3, new Map(), NO_SOURCE);
  return clean(describeCountry(messages, view, country));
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
