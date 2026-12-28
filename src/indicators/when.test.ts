import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildView, createDataBuilder } from '../app/atlasData';
import { resolveView } from '../app/viewChoice';
import { parseViewLink } from '../app/viewLink';
import type { WorldTopology } from '../data/types';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { INDICATORS, SERIES_CODES } from './catalogue';
import { hasChangeMap, hasLevelMap, isQuarterly } from './lens';
import { parseSeries } from './parseSeries';
import { PLACE_IDS, type PlaceId } from './places';
import type { ChangeWindow, IndicatorId, Series } from './types';
import { describeFigureOption, describeWhen } from './whenLabel';
import { getWhenOptions, type NoChangeReason, type WhenOptions } from './whenOptions';

const LANGUAGES = LANGUAGE_OPTIONS.map(({ language }) => language);

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const { byIndicator, countryCodes } = createDataBuilder(readData<WorldTopology>('world.topo.json'))(
  new Map(
    SERIES_CODES.map((code): [string, Series] => [
      code,
      parseSeries(readData(`indicators/${code}.json`))!,
    ]),
  ),
);

function show(link: string) {
  const choice = parseViewLink(link);
  const { coverage, series } = byIndicator.get(choice.indicator.id)!;
  return { coverage, view: buildView(resolveView(choice, coverage), series, countryCodes) };
}

function getOptions(link: string): WhenOptions {
  const { coverage, view } = show(link);
  return getWhenOptions(view, coverage.windows);
}

function readWhen(link: string, language: Language = 'en'): string {
  return describeWhen(getMessages(language), show(link).view).text;
}

function readOption(link: string, language: Language = 'en'): string {
  const { view } = show(link);
  const { facts } = byIndicator.get(view.lens.indicator.id)!;
  const { name, period } = describeFigureOption(getMessages(language), view, facts.span);
  return period === null ? name : `${name}, ${period}`;
}

function listOffered(link: string): ChangeWindow[] {
  return getOptions(link)
    .spans.filter(({ isOffered }) => isOffered)
    .map(({ windowYears }) => windowYears);
}

describe('getWhenOptions', () => {
  it('offers the figure of the year and four start years', () => {
    const { figure, hasFigure, change, noChange, spans } = getOptions('life-expectancy-change-3y-2015');
    expect([figure, hasFigure, change, noChange]).toEqual(['year', true, 'since-year', null]);
    expect(spans.map(({ startYear }) => startYear)).toEqual([2014, 2012, 2010, 2005]);
    expect(spans.every(({ isOffered }) => isOffered)).toBe(true);
  });

  it('keeps the years that are too close in the row, and does not offer them', () => {
    expect(getOptions('electricity-access-change-10y').spans).toHaveLength(4);
    expect(listOffered('electricity-access-change-10y')).toEqual([10]);
    expect(listOffered('women-in-parliament-change-3y')).toEqual([3, 5, 10]);
    expect(listOffered('immigrants-change-5y')).toEqual([5, 10]);
  });

  it('counts years instead of naming one where each country has its own', () => {
    const { figure, change, spans } = getOptions('poverty-change-3y');
    expect([figure, change]).toEqual(['latest', 'over-years']);
    expect(spans.map(({ startYear }) => startYear)).toEqual([null, null, null, null]);
  });

  it('has no figure for an index', () => {
    expect(getOptions('real-house-prices')).toMatchObject({ hasFigure: false, noChange: null });
  });

  it.each<[IndicatorId, NoChangeReason]>([
    ['older-people-with-pension', 'surveys'],
    ['public-employees', 'surveys'],
    ['jobs-exposed-to-ai', 'surveys'],
    ['health-coverage', 'surveys'],
    ['temperature-against-average', 'same-map'],
    ['same-sex-marriage', 'status'],
    ['cannabis', 'status'],
    ['medical-cannabis', 'status'],
  ])('says why %s has no change: %s', (id, reason) => {
    expect(getOptions(id)).toMatchObject({ noChange: reason, spans: [] });
  });

  it('offers the change on a year earlier for the quarters', () => {
    expect(getOptions('unemployment-quarterly')).toMatchObject({
      figure: 'quarter',
      change: 'on-year-earlier',
      noChange: null,
      spans: [],
    });
  });

  it('offers annual and quarterly for unemployment only', () => {
    const paired = INDICATORS.filter(({ id }) => getOptions(id).frequencies !== null);
    expect(paired.map(({ id }) => id)).toEqual(['unemployment', 'unemployment-quarterly']);
    const { frequencies } = getOptions('unemployment-quarterly');
    expect(frequencies?.annual.id).toBe('unemployment');
    expect(frequencies?.quarterly.id).toBe('unemployment-quarterly');
  });

  it('leaves out a span only because it is too short, for every indicator', () => {
    for (const indicator of INDICATORS) {
      const { spans, noChange, hasFigure } = getOptions(indicator.id);
      expect(hasFigure || noChange === null).toBe(true);
      expect(noChange === null).toBe(hasChangeMap(indicator));
      expect(hasFigure).toBe(hasLevelMap(indicator));
      if (isQuarterly(indicator)) continue;
      const offered = spans.map(({ isOffered }) => isOffered);
      expect(offered).toEqual([...offered].sort());
      for (const { windowYears, isOffered } of spans) {
        expect(isOffered).toBe(indicator.change.thresholds[windowYears] !== undefined);
      }
    }
  });
});

describe('describeWhen', () => {
  it.each([
    ['unemployment-change-3y', 'change since 2022'],
    ['unemployment', 'latest, 2025'],
    ['unemployment-change-3y-2020', 'in 2020, change since 2017'],
    ['unemployment-2020', 'in 2020'],
    ['medical-cannabis', 'latest, 31 December 2025'],
    ['medical-cannabis-2020', 'on 31 December 2020'],
    ['freshwater-withdrawals-change-10y', 'in 2022, change since 2012'],
    ['poverty-change-3y', 'change over about 3 years'],
    ['poverty-change-3y-2015', 'in 2015, change over about 3 years'],
    ['unemployment-quarterly-change', 'change on a year earlier'],
  ])('reads %s as "%s"', (link, text) => {
    expect(readWhen(link)).toBe(text);
  });

  it('gives the span of figures from different years', () => {
    expect(readWhen('older-people-with-pension')).toMatch(/^latest, 20\d\d to 20\d\d$/);
    expect(readWhen('unemployment-quarterly')).toMatch(/^latest quarter, 20\d\d-.?Q\d$/);
  });

  it.each<[Language, string, string]>([
    ['pt-BR', 'unemployment-change-3y', 'variação desde 2022'],
    ['pt-BR', 'unemployment-change-3y-2020', 'em 2020, variação desde 2017'],
    ['pt-BR', 'unemployment', 'mais recente, 2025'],
    ['pt-BR', 'cannabis', 'mais recente, 31 de dezembro de 2025'],
    ['pt-BR', 'cannabis-2020', 'em 31 de dezembro de 2020'],
    ['es', 'unemployment-change-3y', 'variación desde 2022'],
    ['es', 'unemployment-change-3y-2020', 'en 2020, variación desde 2017'],
    ['es', 'unemployment', 'más reciente, 2025'],
    ['es', 'cannabis', 'más reciente, 31 de diciembre de 2025'],
    ['es', 'cannabis-2020', 'el 31 de diciembre de 2020'],
  ])('reads in %s: %s', (language, link, text) => {
    expect(readWhen(link, language)).toBe(text);
  });

  it('is short on a phone', () => {
    const { view } = show('unemployment-change-3y');
    expect(LANGUAGES.map((language) => describeWhen(getMessages(language), view).short)).toEqual(
      LANGUAGES.map((language) => (language === 'en' ? 'since 2022' : 'desde 2022')),
    );
  });
});

describe('describeFigureOption', () => {
  it.each([
    ['unemployment', 'The latest figure, 2025'],
    ['unemployment-change-3y', 'The latest figure, 2025'],
    ['unemployment-change-3y-2015', 'The latest figure, 2025'],
    ['unemployment-2015', 'The figure of 2015'],
    ['poverty-2015', 'The latest figure up to 2015'],
    ['medical-cannabis', 'The latest status, 31 December 2025'],
    ['medical-cannabis-2015', 'The law on 31 December 2015'],
    ['real-house-prices', 'The latest figure'],
    ['real-house-prices-change-3y-2015', 'The latest figure'],
  ])('reads %s as "%s"', (link, text) => {
    expect(readOption(link)).toBe(text);
  });

  it('gives the span of figures from different years and quarters', () => {
    expect(readOption('poverty-change-3y')).toMatch(/^The latest figure, 20\d\d to 20\d\d$/);
    expect(readOption('poverty-change-3y')).toBe(readOption('poverty'));
    expect(readOption('unemployment-quarterly')).toMatch(/^The latest quarter, .*Q\d to .*Q\d$/);
  });

  it.each<[Language, string, string]>([
    ['pt-BR', 'unemployment', 'O valor mais recente, 2025'],
    ['pt-BR', 'unemployment-2015', 'O valor de 2015'],
    ['pt-BR', 'cannabis', 'A situação mais recente, 31 de dezembro de 2025'],
    ['es', 'unemployment', 'El valor más reciente, 2025'],
    ['es', 'unemployment-2015', 'El valor de 2015'],
    ['es', 'cannabis', 'La situación más reciente, 31 de diciembre de 2025'],
  ])('reads in %s: %s', (language, link, text) => {
    expect(readOption(link, language)).toBe(text);
  });
});

describe('the place in the sentence', () => {
  const read = (language: Language, place: PlaceId): string => {
    const { preposition, name } = getMessages(language).bar.inPlace(place);
    return `${preposition} ${name}`;
  };

  it.each<[PlaceId, string, string, string]>([
    ['world', 'in the World', 'no Mundo', 'en el Mundo'],
    ['eu', 'in the EU', 'na União Europeia', 'en la Unión Europea'],
    ['g20', 'in the G20', 'no G20', 'en el G20'],
    ['greatpowers', 'in the great powers', 'nas grandes potências', 'en las grandes potencias'],
    ['americas', 'in the Americas', 'nas Américas', 'en las Américas'],
    ['africa', 'in Africa', 'na África', 'en África'],
  ])('takes the right preposition: %s', (place, english, portuguese, spanish) => {
    expect([read('en', place), read('pt-BR', place), read('es', place)]).toEqual([
      english,
      portuguese,
      spanish,
    ]);
  });

  it('exists for every place', () => {
    for (const language of LANGUAGES) {
      for (const place of PLACE_IDS) expect(read(language, place)).toMatch(/^\S+ \S/);
    }
  });
});
