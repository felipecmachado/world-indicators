import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../data/types';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { findIndicator, POPULATION_SERIES_CODE, SERIES_CODES } from './catalogue';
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
    expect(report('inflation', 'americas').change?.value).toBeCloseTo(-0.2, 1);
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

  it('says why there is no verdict', () => {
    expect(report('inequality', 'g20').gap).toBe('not-averaged');
    expect(report('women-in-parliament', 'g20', 1).gap).toBe('window-not-offered');
    expect(report('big-mac-price', 'africa').gap).toBe('not-enough-data');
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
      const { improving, steady, worsening, rising, falling, noOutput, missing } = members;
      const judged = improving + steady + worsening + rising + falling + noOutput + missing;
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
        ...describeMemberCounts(messages, item.indicator.change, item.members),
      ];
      return text.some((part) => part.trim() === '' || /undefined|NaN|null|Infinity/.test(part));
    });
    expect(broken.map(({ indicator, placeId }) => `${indicator.id} ${placeId}`)).toEqual([]);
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

  it('counts the members in the year of the map', () => {
    const { members, rows } = report('investment', 'oceania');
    expect(rows.some(({ change }) => change !== null)).toBe(true);
    expect(members.improving + members.rising + members.steady + members.falling).toBeGreaterThan(0);
  });

  it('is tallied apart from missing data', () => {
    const { gaps, withoutVerdict } = tallyVerdicts(
      PLACE_INDICATORS.map(({ id }) => report(id, 'world')),
    );
    expect(gaps).toMatchObject({ 'no-recent-figure': 1, 'not-averaged': 1 });
    expect(gaps['no-recent-figure'] + gaps['not-enough-data'] + gaps['no-output']).toBe(withoutVerdict);
  });
});
