import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../data/types';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { findIndicator, POPULATION_SERIES_CODE, SERIES_CODES } from './catalogue';
import { CHANGE_WINDOWS } from './lens';
import { hidesChange, isEstimate } from './measurements';
import { parseSeries } from './parseSeries';
import { makeCountries, makePopulation } from './placeFixtures';
import {
  createPlaceReader,
  getPlaceIndicator,
  PLACE_INDICATORS,
  type PlaceReport,
  type PlaceRequest,
} from './placeReport';
import {
  describeGap,
  describeMemberCounts,
  describePlaceBasis,
  describePlaceMove,
  describePlaceSpan,
  formatPlaceChange,
} from './placeWording';
import { PLACE_IDS, POWER_IDS, type PlaceId, type PowerId } from './places';
import type { ChangeWindow, Indicator, IndicatorId } from './types';
import { tallyVerdicts } from './verdictTally';

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const topology: WorldTopology = readData('world.topo.json');
const countries = topology.objects.countries.geometries.map(
  ({ properties }) => properties as Country,
);
const allSeries = new Map(
  SERIES_CODES.flatMap((code) => {
    const series = parseSeries(readData(`indicators/${code}.json`));
    return series ? [[code, series] as const] : [];
  }),
);
const LANGUAGES: Language[] = LANGUAGE_OPTIONS.map(({ language }) => language);
const readPlaces = createPlaceReader(countries);

function getIndicator(id: IndicatorId): Indicator {
  const indicator = findIndicator(id);
  if (!indicator) throw new Error(`No indicator ${id}`);
  return indicator;
}

function read(request: PlaceRequest): PlaceReport {
  const report = readPlaces(allSeries)?.getReport(request);
  if (!report) throw new Error(`No report for ${request.indicator.id}`);
  return report;
}

function report(id: IndicatorId, placeId: PlaceId, windowYears: ChangeWindow = 10): PlaceReport {
  return read({ indicator: getIndicator(id), placeId, windowYears, chosenYear: null });
}

describe('the published figures', () => {
  it.each<[PlaceId, number]>([
    ['world', 73.5],
    ['g20', 76],
    ['eu', 81.6],
    ['africa', 64.4],
  ])('gives %s a life expectancy of %d in 2024', (placeId, value) => {
    const { figure } = report('life-expectancy', placeId);
    expect(figure?.period).toBe('2024');
    expect(figure?.value).toBeCloseTo(value, 1);
  });

  it('counts the members of the G20', () => {
    const { change, verdict, members, rows } = report('life-expectancy', 'g20');
    expect(change?.basePeriod).toBe('2014');
    expect(change?.value).toBeCloseTo(1.7, 1);
    expect(verdict).toBe('improving');
    expect(members).toMatchObject({ of: 19, improving: 13, slowing: 7, steady: 6, worsening: 0 });
    expect(rows).toHaveLength(19);
  });

  it('compares inflation in the Americas between the same members', () => {
    const { change } = read({
      indicator: getIndicator('inflation'),
      placeId: 'americas',
      windowYears: 10,
      chosenYear: '2024',
    });
    expect(change?.value).toBeCloseTo(-0.2, 1);
  });
});

describe('the lists of powers', () => {
  const listMembers = (placeId: PlaceId) =>
    report('life-expectancy', placeId).rows.map(({ iso3 }) => iso3);
  const great = listMembers('greatpowers');
  const middle = listMembers('middlepowers');

  it.each<[PowerId, string]>([
    ['greatpowers', 'USA CHN RUS GBR FRA DEU JPN'],
    ['middlepowers', 'ARG AUS BRA CAN IND IDN ITA KOR MEX SAU ZAF TUR ESP'],
    ['emergingpowers', 'ARG BRA CHN IND IDN MEX RUS SAU ZAF TUR'],
  ])('has every country of %s on the map, with a population', (placeId, members) => {
    expect(listMembers(placeId)).toEqual(members.split(' '));
  });

  it('has no country both great and middle', () => {
    expect(middle.filter((iso3) => great.includes(iso3))).toEqual([]);
  });

  it('follows the rules the app gives', () => {
    const g20 = listMembers('g20');
    const others = g20.filter((iso3) => !great.includes(iso3));
    expect(middle.toSorted()).toEqual([...others, 'ESP'].toSorted());
    expect(listMembers('emergingpowers').filter((iso3) => !g20.includes(iso3))).toEqual([]);
  });

  it.each(LANGUAGES)('says in %s that the list is its own, and counts countries', (language) => {
    const messages = getMessages(language);
    const { countries, powerOrigins, todaysMembers } = messages.places;
    for (const placeId of POWER_IDS) {
      const basis = describePlaceBasis(messages, report('life-expectancy', placeId));
      expect(basis).toContain(powerOrigins[placeId]);
      expect(basis).toMatch(new RegExp(`(\\d+) (of|de) \\1 ${countries.toLowerCase()}`));
      expect(basis).not.toContain(todaysMembers);
      expect(describePlaceBasis(messages, report('inequality', placeId))).toContain(
        powerOrigins[placeId],
      );
    }
    expect(describePlaceBasis(messages, report('life-expectancy', 'g7'))).toContain(todaysMembers);
  });
});

describe('createPlaceReader', () => {
  it('waits for the population', () => {
    const reader = createPlaceReader(makeCountries({ AAA: 'Africa' }));
    expect(reader(new Map())).toBeNull();
    const reports = reader(new Map([[POPULATION_SERIES_CODE, makePopulation({ AAA: [1, 1, 1, 1] })]]));
    expect(reports?.places.africa.members).toEqual(['AAA']);
    const request: PlaceRequest = {
      indicator: getIndicator('life-expectancy'),
      placeId: 'africa',
      windowYears: 10,
      chosenYear: null,
    };
    expect(reports?.getReport(request)).toBeNull();
  });

  it('returns the same report until its series changes', () => {
    expect(report('gdp', 'g7')).toBe(report('gdp', 'g7'));
  });

  it('follows the chosen year', () => {
    const past = read({
      indicator: getIndicator('life-expectancy'),
      placeId: 'eu',
      windowYears: 5,
      chosenYear: '2015',
    });
    expect(past.figure?.period).toBe('2015');
    expect(past.change?.basePeriod).toBe('2010');
    expect(past.history.find(({ period }) => period === '2024')?.value).toBeCloseTo(81.6, 1);
  });

  it('adds up the debts in dollars, and gives no World without its members', () => {
    const g7 = report('central-government-debt', 'g7');
    expect(g7).toMatchObject({ method: 'sum', gap: null, figure: { period: '2025' } });
    expect(g7.figure?.value).toBeCloseTo(60.77e12, -10);
    expect(report('central-government-debt', 'world')).toMatchObject({
      figure: null,
      gap: 'not-enough-data',
    });
  });

  it('says why there is no verdict', () => {
    expect(report('inequality', 'g20').gap).toBe('not-averaged');
    expect(report('women-in-parliament', 'g20', 1).gap).toBe('window-not-offered');
    expect(report('big-mac-price', 'africa').gap).toBe('not-enough-data');
  });

  it.each<[IndicatorId, number]>([
    ['temperature', 14.96],
    ['temperature-against-average', 0.59],
    ['electric-car-sales', 25.24],
    ['real-house-prices', 120.35],
  ])('gives the World the figure of the source for %s, and the groups none', (id, figure) => {
    const world = report(id, 'world');
    expect(world).toMatchObject({ method: 'source', gap: null, figure: { period: '2025' } });
    expect(world.figure?.value).toBeCloseTo(figure, 2);
    const groups = PLACE_IDS.filter((placeId) => placeId !== 'world');
    for (const placeId of groups) {
      expect(report(id, placeId)).toMatchObject({ gap: 'not-averaged', figure: null });
    }
  });

  it('answers a quarterly indicator with its yearly one', () => {
    expect(getPlaceIndicator(getIndicator('unemployment-quarterly')).id).toBe('unemployment');
    expect(PLACE_INDICATORS.some(({ timing }) => timing.type === 'quarterly')).toBe(false);
  });
});

describe('every indicator in every place', () => {
  const reports = PLACE_IDS.flatMap((placeId) =>
    PLACE_INDICATORS.map((indicator) =>
      read({ indicator, placeId, windowYears: 10, chosenYear: null }),
    ),
  );

  it('has a verdict or a reason for having none', () => {
    const unexplained = reports.filter(({ verdict, gap }) => (verdict === null) !== (gap !== null));
    expect(unexplained.map(({ indicator, placeId }) => `${indicator.id} ${placeId}`)).toEqual([]);
  });

  it('counts every member once', () => {
    for (const { members, rows } of reports) {
      const { improving, steady, worsening, rising, falling, belowFloor, noOutput, missing } = members;
      const judged =
        improving + steady + worsening + rising + falling + belowFloor + noOutput + missing;
      expect(judged, `${members.year}`).toBeLessThanOrEqual(rows.length);
    }
  });

  it('counts each report once in the tally', () => {
    const { judged, unjudged, withoutVerdict } = tallyVerdicts(reports);
    const counted = [...Object.values(judged), ...Object.values(unjudged), withoutVerdict];
    const averaged = reports.filter(({ method }) => method !== 'not-averaged');
    expect(counted.reduce((total, count) => total + count, 0)).toBe(averaged.length);
  });

  it.each(LANGUAGES)('has words for each of them in %s', (language) => {
    const messages = getMessages(language);
    const broken = reports.filter((item) => {
      const move = describePlaceMove(messages, item);
      const text = [
        move ?? describeGap(messages, item) ?? '',
        describePlaceBasis(messages, item),
        ...describeMemberCounts(messages, item.indicator, item.members).map(({ text: count }) => count),
      ];
      return text.some((part) => part.trim() === '' || /undefined|NaN|null|Infinity/.test(part));
    });
    expect(broken.map(({ indicator, placeId }) => `${indicator.id} ${placeId}`)).toEqual([]);
  });
});

describe('estimates in a place', () => {
  const describeCounts = (language: Language, { indicator, members }: PlaceReport) =>
    describeMemberCounts(getMessages(language), indicator, members).map(({ text }) => text);

  it('counts the members judged on an estimate', () => {
    expect(report('unemployment', 'world', 3).members.estimates).toBe(97);
    expect(report('unemployment', 'africa', 3).members.estimates).toBe(43);
    expect(report('life-expectancy', 'world', 3).members.estimates).toBe(0);
  });

  it.each<[Language, string, string]>([
    ['en', '43 of them estimates', '48 of 54 members (40 are estimates), 95%'],
    ['pt-BR', '43 deles com dados estimados', '48 de 54 membros (40 com dados estimados), 95%'],
    ['es', '43 de ellos con datos estimados', '48 de 54 miembros (40 con datos estimados), el 95'],
  ])('says so in %s', (language, count, basis) => {
    const africa = report('unemployment', 'africa', 3);
    expect(describeCounts(language, africa)).toContain(count);
    expect(describePlaceBasis(getMessages(language), africa)).toContain(basis);
    const { worldEstimates } = getMessages(language).places;
    const world = describePlaceBasis(getMessages(language), report('unemployment', 'world', 3));
    expect(world).toContain(worldEstimates(92, 175));
  });

  it.each<[Language, string]>([
    ['en', 'in 2025, mostly from estimates'],
    ['pt-BR', 'em 2025, com dados em sua maioria estimados'],
    ['es', 'en 2025, con datos en su mayoría estimados'],
  ])('does not credit the source with the figure of a group in %s', (language, caption) => {
    const { places, inPeriod } = getMessages(language);
    expect(places.estimatedCaption(inPeriod('2025'))).toBe(caption);
  });

  it('marks the figure and the history of a group that rests on them', () => {
    const africa = report('unemployment', 'africa', 3);
    expect(africa.figure?.isEstimate).toBe(true);
    expect(africa.change && isEstimate(africa.change)).toBe(true);
    expect(africa.history.find(({ period }) => period === '2025')?.isEstimate).toBe(true);
    expect(africa.history.find(({ period }) => period === '2011')?.isEstimate).toBe(false);
    expect(report('unemployment', 'world', 3).figure?.isEstimate).toBe(false);
    expect(report('unemployment', 'g7', 3).figure?.isEstimate).toBe(false);
  });
});

describe('the reporting floor in a place', () => {
  it('counts the members below it on their own', () => {
    const { members, rows } = report('undernourishment', 'world');
    expect(members).toMatchObject({ belowFloor: 51, steady: 13, improving: 57, worsening: 43 });
    expect(rows.find(({ iso3 }) => iso3 === 'MNG')?.verdict).toBe('improving');
  });

  it('never calls a member slowing on a bound, nor judges one below it in both years', () => {
    const wrong = CHANGE_WINDOWS.flatMap((years) =>
      report('undernourishment', 'world', years).rows.filter(
        ({ change, verdict }) =>
          change &&
          ((change.flooredPeriods.length > 0 && verdict === 'slowing') ||
            (hidesChange(change) && verdict !== null)),
      ),
    );
    expect(wrong.map(({ iso3 }) => iso3)).toEqual([]);
  });

  it.each<[Language, string, string, string]>([
    ['en', '<2.5%', '7 below 2.5% in both years', 'was below 2.5% in 2014 and 2024'],
    ['pt-BR', '<2,5%', '7 abaixo de 2,5% nos dois anos', 'ficou abaixo de 2,5% em 2014 e em 2024'],
    ['es', '<2,5 %', '7 por debajo del 2,5 % en los dos años', 'por debajo del 2,5 % en 2014 y en 2024'],
  ])('shows it in %s for a group below it in both years', (language, shown, count, sentence) => {
    const clean = (text: string | null | undefined) => text?.replaceAll('\u00a0', ' ');
    const messages = getMessages(language);
    const g7 = report('undernourishment', 'g7');
    const { indicator, change, members } = g7;
    expect(g7).toMatchObject({ verdict: null, gap: 'below-floor' });
    expect(clean(change && formatPlaceChange(messages, indicator, change))).toBe(shown);
    const counts = describeMemberCounts(messages, indicator, members).map(({ text }) => clean(text));
    expect(counts).toContain(count);
    expect(clean(describeGap(messages, g7))).toContain(sentence);
  });
});

describe('the year of the members', () => {
  it('is never later than the figure of the group', () => {
    const others = PLACE_IDS.flatMap((placeId) =>
      PLACE_INDICATORS.map((indicator) => report(indicator.id, placeId)),
    ).filter(({ figure, members }) => figure !== null && members.year !== null && members.year > figure.period);
    expect(others.map(({ indicator, placeId }) => `${indicator.id} ${placeId}`)).toEqual([]);
  });

  it('goes back to a year that enough members have', () => {
    const { figure, members } = report('internet-users', 'world');
    expect(figure?.period).toBe('2025');
    expect(members).toMatchObject({ year: '2024', missing: 61 });
    expect(report('internet-users', 'middlepowers').members).toMatchObject({ year: '2024', missing: 0 });
  });

  it('gives the USA its household consumption in the Americas', () => {
    const { members, rows } = report('household-consumption', 'americas');
    expect(members).toMatchObject({ year: '2024', missing: 22 });
    const usa = rows.find(({ iso3 }) => iso3 === 'USA');
    expect(usa).toMatchObject({ level: { period: '2024' }, verdict: 'improving' });
    expect(report('atms', 'oceania').members.year).toBe('2022');
  });
});

describe('the span of a change in a sparse series', () => {
  it('leaves poverty in the middle powers without a change over three years', () => {
    const middle = report('poverty', 'middlepowers', 3);
    expect(middle.figure).not.toBeNull();
    expect(middle).toMatchObject({ change: null, verdict: null, gap: 'not-enough-data' });
  });

  it.each<[Language, string]>([
    ['en', 'in 11 years'],
    ['pt-BR', 'em 11 anos'],
    ['es', 'en 11 años'],
  ])('names the same years in %s in the sentence and in the head of the column', (language, span) => {
    const messages = getMessages(language);
    const g20 = report('poverty', 'g20');
    expect(describePlaceMove(messages, g20)).toContain(span);
    expect(describePlaceSpan(messages, g20)).toBe(span);
  });

  it('names the same years everywhere', () => {
    const messages = getMessages('en');
    const sparse = PLACE_INDICATORS.filter(({ timing }) => timing.type === 'sparse');
    const apart = sparse
      .flatMap(({ id }) =>
        PLACE_IDS.flatMap((placeId) => CHANGE_WINDOWS.map((years) => report(id, placeId, years))),
      )
      .filter((item) => {
        const move = describePlaceMove(messages, item);
        return move !== null && !move.includes(describePlaceSpan(messages, item));
      });
    expect(apart.map(({ indicator, placeId }) => `${indicator.id} ${placeId}`)).toEqual([]);
  });
});

describe('describePlaceMove', () => {
  it.each<[Language, string]>([
    [
      'en',
      'life expectancy rose 1.7 years in ten years, slower than in the ten years before (3.2 years).',
    ],
    [
      'pt-BR',
      'a expectativa de vida aumentou 1,7 ano em dez anos, mais devagar do que nos dez anos anteriores (3,2 anos).',
    ],
    [
      'es',
      'la esperanza de vida subió 1,7 años en diez años, más lento que en los diez años anteriores (3,2 años).',
    ],
  ])('tells the change and the one before in %s', (language, sentence) => {
    expect(describePlaceMove(getMessages(language), report('life-expectancy', 'g20'))).toBe(sentence);
  });
});

describe('a figure behind the map', () => {
  it.each<[IndicatorId, PlaceId, string]>([
    ['overweight', 'world', '2016'],
    ['atms', 'g7', '2009'],
    ['bank-branches', 'africa', '2019'],
    ['investment', 'oceania', '2004'],
  ])('leaves out %s for %s, last known in %s', (id, placeId, period) => {
    const old = report(id, placeId);
    expect(old).toMatchObject({ figure: null, change: null, verdict: null });
    expect(old).toMatchObject({ gap: 'no-recent-figure', outdated: { period } });
    expect(old.history.some(({ value }) => value !== null)).toBe(true);
    for (const language of LANGUAGES) {
      expect(describeGap(getMessages(language), old)).toContain(period);
    }
  });

  it('keeps a figure at most two years behind', () => {
    expect(report('co2-emissions', 'world')).toMatchObject({ outdated: null, gap: null });
  });

  it('compares with the chosen year, not with today', () => {
    const request = { indicator: getIndicator('overweight'), placeId: 'world', windowYears: 10 } as const;
    expect(read({ ...request, chosenYear: '2016' })).toMatchObject({
      outdated: null,
      figure: { period: '2016' },
    });
    expect(read({ ...request, chosenYear: '2022' }).gap).toBe('no-recent-figure');
  });

  it('measures a sparse group against the reference year, not the newest one of the map', () => {
    expect(report('older-people-with-pension', 'africa')).toMatchObject({
      figure: { period: '2022' },
      outdated: null,
      gap: 'window-not-offered',
    });
  });

  it('says that an indicator has no change at all, in every language', () => {
    const messages = LANGUAGES.map(getMessages);
    const pensions = report('older-people-with-pension', 'world');
    expect(messages.map((language) => describeGap(language, pensions))).toEqual(
      messages.map(({ places }) => places.noChange),
    );
  });

  it('counts the members in the year of the map', () => {
    const { members, rows } = report('investment', 'oceania');
    expect(rows.some(({ change }) => change !== null)).toBe(true);
    expect(members.improving + members.rising + members.steady + members.falling).toBeGreaterThan(0);
  });

  it('is tallied apart from missing data', () => {
    const { gaps, withoutVerdict } = tallyVerdicts(
      PLACE_INDICATORS.map(({ id }) => report(id, 'world')),
    );
    expect(gaps).toMatchObject({ 'no-recent-figure': 1, 'not-averaged': 2 });
    const { 'not-averaged': notAveraged, ...others } = gaps;
    const unjudged = Object.values(others).reduce((sum, count) => sum + count, 0);
    expect(notAveraged).toBe(2);
    expect(unjudged).toBe(withoutVerdict);
  });
});
