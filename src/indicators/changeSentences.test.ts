import { describe, expect, it } from 'vitest';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { findIndicator } from './catalogue';
import { buildCountryView } from './countryView';
import { makeSeries, NO_SOURCE } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import { createChangeLens } from './lens';
import type { IndicatorId, SeriesValue } from './types';
import { describeCountry } from './wording';

type Sentences = Record<Language, string>;

type YearlyValues = readonly SeriesValue[];

const YEARS = Array.from({ length: 8 }, (_, index) => 2018 + index);
const FILLERS = Array.from({ length: 25 }, (_, index) => `X${index}`);

function describeChangeOf(id: IndicatorId, values: YearlyValues, rival: YearlyValues): Sentences {
  const fillers = FILLERS.map((code) => [code, YEARS.map(() => 1)]);
  const rows = { AAA: [...values], BBB: [...rival], ...Object.fromEntries(fillers) };
  const lens = createChangeLens(findIndicator(id)!, 5);
  const view = buildIndicatorView(lens, makeSeries(YEARS, rows), Object.keys(rows));
  const sentences = LANGUAGE_OPTIONS.map(({ language }) => {
    const messages = getMessages(language);
    const country = buildCountryView(messages, view, 'AAA', new Map(), NO_SOURCE);
    return [language, describeCountry(messages, view, country, 'AAA')?.replaceAll('\u00a0', ' ')];
  });
  return Object.fromEntries(sentences);
}

const FALLING: YearlyValues = [9, 9, 9, 9, 9, 9, 9, 5];
const RISING: YearlyValues = [1, 1, 1, 1, 1, 1, 1, 9];

describe('sentences of a change', () => {
  it.each<[IndicatorId, YearlyValues, YearlyValues, Sentences]>([
    [
      'gdp-per-capita',
      [1000, 1000, 1000, 1000, 1000, 1000, 1000, 1154],
      RISING,
      {
        en: 'GDP per capita rose 15.4%, from US$1,000 to US$1,154, the 2nd largest rise among 27 countries.',
        'pt-BR': 'O PIB per capita subiu 15,4%, de US$ 1.000 para US$ 1.154, a 2ª maior alta entre 27 países.',
        es: 'El PIB per cápita subió un 15,4 %, de US$ 1000 a US$ 1154, el 2.º mayor aumento entre 27 países.',
      },
    ],
    [
      'gdp-per-capita-growth',
      [0, 0, 2, 0, 0, 0, 0, -1.5],
      FALLING,
      {
        en: 'GDP per capita growth fell from 2.0% to −1.5%, the 2nd largest fall among 27 countries.',
        'pt-BR': 'O crescimento do PIB per capita caiu de 2,0% para −1,5%, a 2ª maior queda entre 27 países.',
        es: 'El crecimiento del PIB per cápita bajó del 2,0 % a −1,5 %, la 2.ª mayor caída entre 27 países.',
      },
    ],
    [
      'gdp-growth',
      [0, 0, -3.3, 0, 0, 0, 0, 2.3],
      RISING,
      {
        en: 'GDP growth rose from −3.3% to 2.3%, the 2nd largest rise among 27 countries.',
        'pt-BR': 'O crescimento do PIB subiu de −3,3% para 2,3%, a 2ª maior alta entre 27 países.',
        es: 'El crecimiento del PIB subió de −3,3 % al 2,3 %, el 2.º mayor aumento entre 27 países.',
      },
    ],
    [
      'life-expectancy',
      [70, 70, 71, 71, 71, 71, 71, 73],
      RISING,
      {
        en: 'Life expectancy rose from 71.0 to 73.0 years, the 2nd largest rise among 27 countries.',
        'pt-BR': 'A expectativa de vida aumentou de 71,0 para 73,0 anos, o 2º maior aumento entre 27 países.',
        es: 'La esperanza de vida subió de 71,0 a 73,0 años, el 2.º mayor aumento entre 27 países.',
      },
    ],
    [
      'poverty',
      [null, 7, null, 6, null, null, 3, null],
      FALLING,
      {
        en: 'The poverty rate fell from 7.0% in 2019 to 3.0% in 2024, the joint largest fall among 27 countries.',
        'pt-BR':
          'A taxa de pobreza caiu de 7,0% em 2019 para 3,0% em 2024, a maior queda entre 27 países, em empate com outro país.',
        es: 'La tasa de pobreza bajó del 7,0 % en 2019 al 3,0 % en 2024, la mayor caída entre 27 países, en empate con otro país.',
      },
    ],
    [
      'inequality',
      [53, null, null, null, 50, null, null, null],
      FALLING,
      {
        en: 'The Gini index fell from 53.0 in 2018 to 50.0 in 2022, the 2nd largest fall among 27 countries.',
        'pt-BR': 'O índice de Gini caiu de 53,0 em 2018 para 50,0 em 2022, a 2ª maior queda entre 27 países.',
        es: 'El índice de Gini bajó de 53,0 en 2018 a 50,0 en 2022, la 2.ª mayor caída entre 27 países.',
      },
    ],
    [
      'homicide-rate',
      [22, 22, 22, 22, 22, 22, 22, 19.3],
      FALLING,
      {
        en: 'The homicide rate fell from 22.0 in 2020 to 19.3 per 100,000 people in 2025, the 2nd largest fall among 27 countries.',
        'pt-BR':
          'A taxa de homicídios caiu de 22,0 em 2020 para 19,3 por 100 mil habitantes em 2025, a 2ª maior queda entre 27 países.',
        es: 'La tasa de homicidios bajó de 22,0 en 2020 a 19,3 por cada 100.000 habitantes en 2025, la 2.ª mayor caída entre 27 países.',
      },
    ],
    [
      'fertility',
      [2, 2, 1.8, 1.8, 1.8, 1.8, 1.8, 1.6],
      FALLING,
      {
        en: 'The fertility rate fell from 1.80 to 1.60 births per woman, the 2nd largest fall among 27 countries.',
        'pt-BR': 'A taxa de fecundidade caiu de 1,80 para 1,60 filho por mulher, a 2ª maior queda entre 27 países.',
        es: 'La tasa de fecundidad bajó de 1,80 a 1,60 hijos por mujer, la 2.ª mayor caída entre 27 países.',
      },
    ],
    [
      'median-age',
      [30, 30, 31, 32, 32, 33, 33, 34],
      RISING,
      {
        en: 'The median age rose from 31.0 to 34.0 years, the 2nd largest rise among 27 countries.',
        'pt-BR': 'A idade mediana subiu de 31,0 para 34,0 anos, a 2ª maior alta entre 27 países.',
        es: 'La edad mediana subió de 31,0 a 34,0 años, el 2.º mayor aumento entre 27 países.',
      },
    ],
    [
      'youth-unemployment',
      [20, 20, 20, 20, 20, 20, 20, 18],
      FALLING,
      {
        en: 'Youth unemployment fell from 20.0% to 18.0%, the 2nd largest fall among 27 countries.',
        'pt-BR':
          'O desemprego entre jovens caiu de 20,0% para 18,0%, a 2ª maior queda entre 27 países.',
        es: 'El desempleo juvenil bajó del 20,0 % al 18,0 %, la 2.ª mayor caída entre 27 países.',
      },
    ],
    [
      'infant-mortality',
      [15, 15, 15, 14, 14, 13, 13, 12.4],
      FALLING,
      {
        en: 'The infant mortality rate fell from 15.0 to 12.4 per 1,000 live births, the 2nd largest fall among 27 countries.',
        'pt-BR':
          'A taxa de mortalidade infantil caiu de 15,0 para 12,4 por mil nascidos vivos, a 2ª maior queda entre 27 países.',
        es: 'La tasa de mortalidad infantil bajó de 15,0 a 12,4 por cada 1000 nacidos vivos, la 2.ª mayor caída entre 27 países.',
      },
    ],
    [
      'aged-65-and-over',
      [9, 9, 9.4, 9.8, 10, 10.6, 11, 11.6],
      RISING,
      {
        en: 'The share of people aged 65 and over rose from 9.4% to 11.6%, the 2nd largest rise among 27 countries.',
        'pt-BR':
          'A proporção de pessoas com 65 anos ou mais subiu de 9,4% para 11,6%, a 2ª maior alta entre 27 países.',
        es: 'La proporción de personas de 65 años o más subió del 9,4 % al 11,6 %, el 2.º mayor aumento entre 27 países.',
      },
    ],
    [
      'internet-users',
      [70, 74, 81, 81, 81, 84, 84, 84.5],
      RISING,
      {
        en: 'The share of internet users rose from 81.0% to 84.5%, the 2nd largest rise among 27 countries.',
        'pt-BR':
          'A proporção de usuários de internet subiu de 81,0% para 84,5%, a 2ª maior alta entre 27 países.',
        es: 'La proporción de usuarios de internet subió del 81,0 % al 84,5 %, el 2.º mayor aumento entre 27 países.',
      },
    ],
  ])('describes the change of %s', (id, values, rival, sentences) => {
    expect(describeChangeOf(id, values, rival)).toEqual(sentences);
  });
});
