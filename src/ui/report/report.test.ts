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
import { listVerdictClusters } from './verdictClusters';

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
      description: expect.stringMatching(/better, but slower$/i),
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

describe('listVerdictClusters', () => {
  const listClusters = (placeId: PlaceId) =>
    listVerdictClusters(PLACE_INDICATORS.map(({ id }) => read(id, placeId)));

  it('puts the judged verdicts first, then the moves without a good direction', () => {
    const clusters = listClusters('world');
    expect(clusters.map((cluster) => [cluster.verdict, cluster.reports.length])).toEqual([
      ['improving', 23],
      ['slowing', 5],
      ['steady', 5],
      ['worsening', 3],
      ['rising', 33],
      ['steady', 14],
      ['falling', 7],
    ]);
    expect(clusters.map(({ isJudged }) => isJudged)).toEqual([true, true, true, true, false, false, false]);
  });

  it('has a square for every indicator with a verdict, in every place', () => {
    for (const placeId of PLACE_IDS) {
      const squares = listClusters(placeId).flatMap((cluster) => cluster.reports);
      const judged = PLACE_INDICATORS.filter(({ id }) => read(id, placeId).verdict !== null);
      expect(new Set(squares).size).toBe(judged.length);
      expect(squares).toHaveLength(judged.length);
    }
  });
});

describe('the words of the summary', () => {
  const gaps = { missing: 4, atZero: 0, belowFloor: 1, notOffered: 0, notAveraged: 1, years: 10 };

  it('names what has no square, and nothing when there is no gap', () => {
    const { describeGaps } = english.report;
    expect(describeGaps(gaps)).toBe(
      '4 not enough data · 1 below the level the source reports · 1 not averaged',
    );
    expect(describeGaps({ ...gaps, missing: 0, belowFloor: 0, notAveraged: 0 })).toBe('');
  });

  it('gives the same numbers in every language', () => {
    for (const { language } of LANGUAGE_OPTIONS) {
      const words = getMessages(language).report;
      const year = { year: '2019', share: 82, better: 27, total: 33, steady: 3, worse: 3 };
      const listNumbers = (text: string) => text.match(/\d+/g)?.map(Number);
      expect(listNumbers(words.describeGaps(gaps))).toEqual([4, 1, 1]);
      expect(listNumbers(words.describeYear(year))).toEqual([2019, 82, 27, 33, 3, 3]);
      expect(listNumbers(words.shareByYear(35))).toEqual([35]);
      expect(listNumbers(words.noGoodDirection(7))).toEqual([7]);
    }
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
