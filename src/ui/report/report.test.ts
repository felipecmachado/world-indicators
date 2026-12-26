import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../../data/types';
import { LANGUAGE_OPTIONS } from '../../i18n/languages';
import { getMessages } from '../../i18n/messages';
import {
  createPlaceReader,
  findIndicator,
  listReportIndicators,
  PLACE_IDS,
  PLACE_INDICATORS,
  type ChangeWindow,
  type Indicator,
  type IndicatorId,
  type PlaceId,
  type PlaceReport,
  type PlaceReports,
  type SeriesByCode,
} from '../../indicators';
import { parseSeries } from '../../indicators/parseSeries';
import { buildMatrixCell, describeChangeUnit, MOVED_COLOR } from './matrixCell';
import { createRowBuilder } from './reportRows';
import { describeTally } from './reportTally';

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const topology: WorldTopology = readData('world.topo.json');
const countries = topology.objects.countries.geometries.map(
  ({ properties }) => properties as Country,
);
const allSeries: SeriesByCode = new Map(
  PLACE_INDICATORS.flatMap(({ seriesCode }) => {
    const series = parseSeries(readData(`indicators/${seriesCode}.json`));
    return series ? [[seriesCode, series] as const] : [];
  }),
);
const readPlaces = createPlaceReader(countries);
const reports = readPlaces(allSeries) as PlaceReports;
const english = getMessages('en');

function read(id: IndicatorId, placeId: PlaceId, windowYears: ChangeWindow = 10): PlaceReport {
  const indicator = findIndicator(id) as Indicator;
  return reports.getReport({ indicator, placeId, windowYears, chosenYear: null }) as PlaceReport;
}

function tally(placeId: PlaceId, language: 'en' | 'pt-BR' | 'es' = 'en') {
  const shown = PLACE_INDICATORS.map(({ id }) => read(id, placeId));
  const { judged, others, counts } = describeTally(getMessages(language), shown, placeId, 10);
  return { headline: judged && judged.before + judged.strong + judged.after, others, counts };
}

describe('buildMatrixCell', () => {
  it('paints a judged change with the colour of the map', () => {
    const cell = buildMatrixCell(english, read('life-expectancy', 'africa'));
    expect(cell).toMatchObject({ kind: 'judged', isSlowing: false });
    expect(cell.text).toMatch(/^\+/);
    expect(cell.color).not.toBe(MOVED_COLOR);
  });

  it('uses the light label colour on a dark fill only', () => {
    const cells = PLACE_INDICATORS.map(({ id }) => buildMatrixCell(english, read(id, 'world')));
    const inks = new Map(cells.map(({ color, ink }) => [color, ink]));
    expect(inks.get('#2e5a07')).not.toBe(inks.get('#96bf82'));
    expect(inks.get(MOVED_COLOR)).toBe(inks.get('#96bf82'));
  });

  it('marks a slowing change', () => {
    expect(buildMatrixCell(english, read('infant-mortality', 'world'))).toMatchObject({
      isSlowing: true,
      description: expect.stringMatching(/slowing$/),
    });
  });

  it('gives one colour to a move without a good direction', () => {
    expect(buildMatrixCell(english, read('gdp', 'g7'))).toMatchObject({
      kind: 'moved',
      color: MOVED_COLOR,
    });
  });

  it('says why a cell has no change', () => {
    expect(buildMatrixCell(english, read('overweight', 'world'))).toMatchObject({
      kind: 'missing',
      text: '',
      description: 'Overweight adults, World: Not enough data',
    });
    expect(buildMatrixCell(english, read('inequality', 'eu'))).toMatchObject({
      kind: 'no-change',
      color: null,
      text: '',
    });
  });

  it('shows the floor for a group below it in both years', () => {
    expect(buildMatrixCell(english, read('undernourishment', 'g7'))).toMatchObject({
      kind: 'below-floor',
      color: null,
      text: '<2.5%',
      description: 'Undernourishment, G7: Below 2.5% in both years',
    });
  });

  it('says when a group rests on estimates', () => {
    const { description } = buildMatrixCell(english, read('unemployment', 'africa', 3));
    expect(description).toMatch(/% est\. in 2025, .* est\. since 2022/);
  });

  it('has a unit for every indicator in every language', () => {
    for (const { language } of LANGUAGE_OPTIONS) {
      const units = PLACE_INDICATORS.map((item) => describeChangeUnit(getMessages(language), item, 10));
      expect(units.filter((unit) => unit === '')).toEqual([]);
    }
  });
});

describe('describeTally', () => {
  it('counts the World over ten years', () => {
    expect(tally('world').headline).toBe(
      'Of the 35 indicators with a good direction, 22 are improving, 5 are slowing, 3 are worsening and 5 are steady in the world over ten years.',
    );
    expect(tally('world').others).toBe(
      'The other 47 have no good direction and are not counted: 27 are rising, 7 falling and 13 steady. 4 have not enough data and 1 is not averaged.',
    );
  });

  it.each(['pt-BR', 'es'] as const)('says the same counts in %s', (language) => {
    const { headline, others } = tally('world', language);
    expect(headline?.match(/\d+/g)).toEqual(['35', '22', '5', '3', '5']);
    expect(others.match(/\d+/g)).toEqual(['47', '27', '7', '13', '4', '1']);
  });

  it('accounts for every indicator of every place', () => {
    for (const placeId of PLACE_IDS) {
      const numbers = tally(placeId).others.match(/\d+/g)?.map(Number) ?? [];
      const judged = Object.values(tally(placeId).counts).reduce((sum, count) => sum + count, 0);
      const gaps = tally(placeId).others.split('. ')[1].match(/\d+/g)?.map(Number) ?? [];
      const missing = gaps.reduce((sum, count) => sum + count, 0);
      expect(judged + numbers[0] + missing).toBe(PLACE_INDICATORS.length);
    }
  });
});

describe('the words of the tally', () => {
  const NONE = { improving: 0, slowing: 0, worsening: 0, steady: 0 };
  const describe1 = (language: 'en' | 'pt-BR' | 'es', counts: Partial<typeof NONE>) => {
    const text = getMessages(language).report.describeJudged({
      place: 'africa',
      years: 1,
      tally: { ...NONE, ...counts },
    });
    return text && text.before + text.strong + text.after;
  };

  it('says nothing when no indicator has a good direction', () => {
    expect(describe1('en', {})).toBeNull();
  });

  it('speaks of one, of all and of none', () => {
    expect(describe1('en', { slowing: 1 })).toBe(
      'The one indicator with a good direction is slowing in Africa over one year.',
    );
    expect(describe1('en', { improving: 3 })).toContain('all are improving in Africa');
    expect(describe1('en', { worsening: 1, steady: 2 })).toContain(
      'none is improving, 1 is worsening and 2 are steady in Africa',
    );
  });

  it.each(['pt-BR', 'es'] as const)('has no gap or double space in %s', (language) => {
    const texts = [{ slowing: 1 }, { improving: 3 }, { worsening: 1, steady: 2 }, { improving: 1, slowing: 1 }]
      .map((counts) => describe1(language, counts));
    expect(texts.filter((text) => !text || /undefined| {2}|NaN/.test(text))).toEqual([]);
  });
});

describe('createRowBuilder', () => {
  const indicators = listReportIndicators('labour');
  const request = { reports, indicators, placeIds: PLACE_IDS, windowYears: 5 } as const;

  it('builds one row in each step when time is short', () => {
    const step = createRowBuilder(request, new Map());
    expect(step(() => false)).toMatchObject({ isDone: false, rows: { size: 1 } });
    const done = step(() => true);
    expect(done.isDone).toBe(true);
    expect(done.rows.get('unemployment')?.map(({ placeId }) => placeId)).toEqual(PLACE_IDS);
  });

  it('keeps a row that did not change', () => {
    const first = createRowBuilder(request, new Map())(() => true).rows;
    const again = createRowBuilder(request, first)(() => true).rows;
    expect(indicators.every(({ id }) => first.get(id) === again.get(id))).toBe(true);
  });

  it('leaves out an indicator still on its way', () => {
    const partial = new Map([...allSeries].filter(([code]) => code !== 'youth-unemployment'));
    const early = createPlaceReader(countries)(partial);
    const { rows, isDone } = createRowBuilder({ ...request, reports: early }, new Map())(() => true);
    expect([rows.has('unemployment'), rows.has('youth-unemployment'), isDone]).toEqual([true, false, true]);
    expect(createRowBuilder({ ...request, reports: null }, new Map())(() => true).rows.size).toBe(0);
  });
});
