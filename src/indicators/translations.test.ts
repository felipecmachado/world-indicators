import { describe, expect, it } from 'vitest';
import type { Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import {
  findIndicator,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  UNEMPLOYMENT_SERIES_CODE,
} from './catalogue';
import { buildCountryView, getHeadline } from './countryView';
import { makeSeries, makeTrend } from './fixtures';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import type { IndicatorId, Series } from './types';
import { describeCountry, describeHeadline } from './wording';

type Sentences = Record<Language, string | null>;

const NO_DATA: Sentences = { en: null, 'pt-BR': null, es: null };
const LANGUAGES: readonly Language[] = ['en', 'pt-BR', 'es'];

const COUNTRIES = ['BRA', 'CHN', 'USA', 'DEU', 'JPN', 'ARG'];
const QUARTERS = ['2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3'];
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
};

function viewIndicator(id: IndicatorId): IndicatorView {
  const indicator = findIndicator(id)!;
  return buildIndicatorView(indicator, SERIES[indicator.seriesCode], COUNTRIES);
}

function clean(text: string | null | undefined): string | null {
  return text?.replaceAll('\u2060', '').replaceAll('\u00a0', ' ') ?? null;
}

function describeIn(language: Language, view: IndicatorView, iso3: string): string | null {
  const messages = getMessages(language);
  const country = buildCountryView(messages, view, iso3, new Map(), new Map());
  return clean(describeCountry(messages, view, country));
}

function describeInAll(view: IndicatorView, iso3: string): Sentences {
  const [en, portuguese, es] = LANGUAGES.map((language) => describeIn(language, view, iso3));
  return { en, 'pt-BR': portuguese, es };
}

describe('sheet sentences', () => {
  it.each<[IndicatorId, string, Sentences]>([
    [
      'unemployment-rate',
      'BRA',
      {
        en: 'Unemployment was 5.8% in 2025, the highest among 5 countries with survey figures.',
        'pt-BR':
          'O desemprego foi de 5,8% em 2025, o mais alto entre 5 países com dados de pesquisas.',
        es: 'El desempleo fue del 5,8 % en 2025, el más alto entre 5 países con datos de encuestas.',
      },
    ],
    [
      'unemployment-rate',
      'CHN',
      {
        en: 'Unemployment is estimated at 4.7% in 2025. ILO estimate: there is no national survey figure for 2025.',
        'pt-BR':
          'O desemprego foi de 4,7% em 2025, segundo estimativa da OIT. Não há dados de pesquisas nacionais para 2025.',
        es: 'El desempleo fue del 4,7 % en 2025, según una estimación de la OIT. No hay datos de encuestas nacionales para 2025.',
      },
    ],
    [
      'unemployment-trend',
      'BRA',
      {
        en: 'Unemployment fell from 9.2% to 5.8%, the 2nd largest fall among 5 countries with survey figures.',
        'pt-BR':
          'O desemprego caiu de 9,2% para 5,8%, a 2ª maior queda entre 5 países com dados de pesquisas.',
        es: 'El desempleo bajó del 9,2 % al 5,8 %, la 2.ª mayor caída entre 5 países con datos de encuestas.',
      },
    ],
    [
      'unemployment-trend',
      'CHN',
      {
        en: 'Unemployment is estimated to have fallen from 5.0% to 4.7%. ILO estimate: there is no national survey figure for these years.',
        'pt-BR':
          'O desemprego caiu de 5,0% para 4,7%, segundo estimativas da OIT. Não há dados de pesquisas nacionais para esses anos.',
        es: 'El desempleo bajó del 5,0 % al 4,7 %, según estimaciones de la OIT. No hay datos de encuestas nacionales para esos años.',
      },
    ],
    [
      'unemployment-latest-quarter',
      'BRA',
      {
        en: 'Unemployment was 5.1% in 2026-Q3, the 2nd highest among 5 countries.',
        'pt-BR': 'O desemprego foi de 5,1% em 2026-T3, o 2º mais alto entre 5 países.',
        es: 'El desempleo fue del 5,1 % en 2026-T3, el 2.º más alto entre 5 países.',
      },
    ],
    ['unemployment-latest-quarter', 'CHN', NO_DATA],
    [
      'unemployment-quarter-change',
      'BRA',
      {
        en: 'Unemployment fell from 5.6% in 2025-Q3 to 5.1% in 2026-Q3, the 2nd largest fall among 5 countries.',
        'pt-BR':
          'O desemprego caiu de 5,6% em 2025-T3 para 5,1% em 2026-T3, a 2ª maior queda entre 5 países.',
        es: 'El desempleo bajó del 5,6 % en 2025-T3 al 5,1 % en 2026-T3, la 2.ª mayor caída entre 5 países.',
      },
    ],
    ['unemployment-quarter-change', 'CHN', NO_DATA],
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
      'inflation-trend',
      'BRA',
      {
        en: 'Inflation fell from 9.3% to 5.0%, a smaller fall than in 3 of 6 countries.',
        'pt-BR': 'A inflação caiu de 9,3% para 5,0%, queda menor que a de 3 dos 6 países.',
        es: 'La inflación bajó del 9,3 % al 5,0 %, una caída menor que la de 3 de los 6 países.',
      },
    ],
  ])('describes %s in %s', (id, iso3, sentences) => {
    expect(describeInAll(viewIndicator(id), iso3)).toEqual(sentences);
  });

  it('warns about a break in the series', () => {
    const { en, 'pt-BR': portuguese, es } = describeInAll(
      viewIndicator('unemployment-quarter-change'),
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
