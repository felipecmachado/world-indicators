import { describe, expect, it } from 'vitest';
import type { Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import {
  BIG_MAC_PRICE_SERIES_CODE,
  BIG_MACS_PER_GDP_SERIES_CODE,
  findIndicator,
} from './catalogue';
import { buildCountryView } from './countryView';
import { makeSeries, NO_SOURCE } from './fixtures';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { buildLedger } from './ledger';
import { createChangeLens, createLevelLens } from './lens';
import type { ChangeWindow, IndicatorId, Series, SeriesValue } from './types';
import { describeCountry } from './wording';

type Sentences = Record<Language, string | null>;

const EN = getMessages('en');
const YEARS = [2022, 2023, 2024, 2025];
const EURO_AREA = { DEU: '1111', FRA: '1111', HRV: '0111' };
const OTHERS = Array.from({ length: 25 }, (_, index) => `X${index}`);
const COUNTRIES = ['BRA', 'CHE', 'DEU', 'FRA', 'HRV', 'USA', ...OTHERS];

function makeSharedSeries(other: number, values: Record<string, SeriesValue[]>): Series {
  const rows = OTHERS.map((iso3) => [iso3, YEARS.map(() => other)]);
  return makeSeries(YEARS, { ...values, ...Object.fromEntries(rows) }, { euroArea: EURO_AREA });
}

const SERIES: Readonly<Record<string, Series>> = {
  [BIG_MAC_PRICE_SERIES_CODE]: makeSharedSeries(3, {
    BRA: [4, 4.1, 4.2, 4.3],
    CHE: [6.71, 7.7, 8.07, 8.99],
    DEU: [4.77, 5.82, 6.06, 6.92],
    FRA: [4.77, 5.82, 6.06, 6.92],
    HRV: [null, 5.82, 6.06, 6.92],
    USA: [5.15, 5.58, 5.69, 6.01],
  }),
  [BIG_MACS_PER_GDP_SERIES_CODE]: makeSharedSeries(1000, {
    BRA: [2300, 2400, 2438, 2489],
    DEU: [10_600, 9500, 9385, 8850],
    FRA: [8600, 7900, 7600, 7074],
    HRV: [null, 3841, 4030, 3960],
    USA: [15_100, 15_000, 15_146, 14_979],
  }),
};

function view(id: IndicatorId, windowYears: ChangeWindow | null = null): IndicatorView {
  const indicator = findIndicator(id)!;
  const lens =
    windowYears === null ? createLevelLens(indicator) : createChangeLens(indicator, windowYears);
  return buildIndicatorView(lens, SERIES[indicator.seriesCode], COUNTRIES);
}

function describeIn(language: Language, shown: IndicatorView, iso3: string): string | null {
  const messages = getMessages(language);
  const country = buildCountryView(messages, shown, iso3, new Map(), NO_SOURCE);
  return describeCountry(messages, shown, country, iso3)?.replaceAll('\u00a0', ' ') ?? null;
}

function describeInAll(shown: IndicatorView, iso3: string): Sentences {
  return {
    en: describeIn('en', shown, iso3),
    'pt-BR': describeIn('pt-BR', shown, iso3),
    es: describeIn('es', shown, iso3),
  };
}

describe('a price the euro area shares', () => {
  it('counts the euro area once in the bands', () => {
    const { bands, repeatedCount, withData } = view('big-mac-price');
    expect(bands.map(({ countryCount }) => countryCount)).toEqual([0, 25, 1, 0, 2, 1]);
    expect([withData, repeatedCount]).toEqual([31, 2]);
  });

  it('gives its members one rank and moves the next country by one', () => {
    const entries = buildLedger(EN, view('big-mac-price')).slice(0, 6);
    expect(entries.map(({ iso3, rank, isEuroAreaFigure }) => [iso3, rank, isEuroAreaFigure])).toEqual([
      ['CHE', 1, false],
      ['DEU', 2, true],
      ['FRA', 2, true],
      ['HRV', 2, true],
      ['USA', 3, false],
      ['BRA', 4, false],
    ]);
  });

  it('says whose price it is and how the euro area is counted', () => {
    expect(describeInAll(view('big-mac-price'), 'DEU')).toEqual({
      en: "The price of a Big Mac was US$6.92 in 2025, the 2nd highest among 29 countries, counting the euro area as one. The Big Mac price used is the one The Economist gives for the whole euro area, not the country's own.",
      'pt-BR':
        'O preço do Big Mac foi de US$ 6,92 em 2025, o 2º mais alto entre 29 países, contando a zona do euro como um só. O preço do Big Mac usado é o que a The Economist publica para toda a zona do euro, não o do próprio país.',
      es: 'El precio del Big Mac fue de US$ 6,92 en 2025, el 2.º más alto entre 29 países, contando la zona del euro como uno solo. El precio del Big Mac usado es el que The Economist publica para toda la zona del euro, no el del propio país.',
    });
    expect(describeInAll(view('big-mac-price', 1), 'BRA')).toEqual({
      en: 'The price of a Big Mac rose 2.4%, from US$4.20 in 2024 to US$4.30 in 2025, the 4th largest rise among 29 countries, counting the euro area as one.',
      'pt-BR':
        'O preço do Big Mac subiu 2,4%, de US$ 4,20 em 2024 para US$ 4,30 em 2025, a 4ª maior alta entre 29 países, contando a zona do euro como um só.',
      es: 'El precio del Big Mac subió un 2,4 %, de US$ 4,20 en 2024 a US$ 4,30 en 2025, el 4.º mayor aumento entre 29 países, contando la zona del euro como uno solo.',
    });
  });

  it('compares a member only with a year in which it was one', () => {
    const { measurements } = view('big-mac-price', 3);
    expect(measurements.get('DEU')?.basePeriod).toBe('2022');
    expect(measurements.has('HRV')).toBe(false);
  });
});

describe('Big Macs per GDP per person', () => {
  it('ranks every member on its own', () => {
    const shown = view('big-macs-per-gdp-per-person');
    const entries = buildLedger(EN, shown).slice(0, 4);
    expect(shown.repeatedCount).toBe(0);
    expect(entries.map(({ iso3, rank, isEuroAreaFigure }) => [iso3, rank, isEuroAreaFigure])).toEqual([
      ['USA', 1, false],
      ['DEU', 2, false],
      ['FRA', 3, false],
      ['HRV', 4, false],
    ]);
  });

  it('says that the figure is not a salary, and whose price it uses', () => {
    expect(describeInAll(view('big-macs-per-gdp-per-person'), 'BRA')).toEqual({
      en: 'GDP per person, measured in Big Macs, was 2,489 burgers in 2025, the 5th highest among 30 countries. GDP per person is the economy divided by the number of people, not a salary: this shows roughly how far an average share of the economy goes, not what a worker earns.',
      'pt-BR':
        'O PIB per capita medido em Big Macs foi de 2.489 hambúrgueres em 2025, o 5º mais alto entre 30 países. O PIB per capita é a economia dividida pelo número de habitantes, não um salário: isto mostra, de forma aproximada, até onde vai uma parcela média da economia, não o que um trabalhador ganha.',
      es: 'El PIB per cápita medido en Big Macs fue de 2489 hamburguesas en 2025, el 5.º más alto entre 30 países. El PIB per cápita es la economía dividida entre el número de habitantes, no un salario: esto muestra, de forma aproximada, hasta dónde llega una parte media de la economía, no lo que gana un trabajador.',
    });
    const germany = describeInAll(view('big-macs-per-gdp-per-person', 1), 'DEU');
    expect(germany.en).toContain('not what a worker earns. The Big Mac price used is the one');
    expect(germany['pt-BR']).toContain('para toda a zona do euro, não o do próprio país.');
    expect(germany.es).toContain('para toda la zona del euro, no el del propio país.');
  });
});
