import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import {
  buildIndicatorView,
  createChangeLens,
  createLevelLens,
  findIndicator,
  type IndicatorId,
  type IndicatorView,
} from '../indicators';
import { getCountryCodes } from '../indicators/neighbours';
import { parseSeries } from '../indicators/parseSeries';
import {
  countHighlighted,
  createIsHighlighted,
  getScaleId,
  toggleBand,
  type BandChoice,
} from './bandSelection';

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const codes = getCountryCodes(readData<WorldTopology>('world.topo.json'));

function viewLevel(id: IndicatorId, year: string | null = null): IndicatorView {
  const indicator = findIndicator(id)!;
  const series = parseSeries(readData(`indicators/${indicator.seriesCode}.json`))!;
  return buildIndicatorView(createLevelLens(indicator), series, codes, year);
}

function listHighlighted(
  view: IndicatorView,
  indexes: readonly number[],
  members: readonly string[] = [],
): string[] {
  return codes.filter(createIsHighlighted(view, indexes, members) ?? (() => true)).toSorted();
}

const CANNABIS = viewLevel('cannabis');
const LIFE = viewLevel('life-expectancy');

describe('toggleBand', () => {
  it('adds a second band and releases a pressed one', () => {
    const one: BandChoice = { scaleId: 'cannabis level', indexes: [1] };
    const two = toggleBand(one, 3);
    expect(two.indexes).toEqual([1, 3]);
    expect(toggleBand(two, 1)).toEqual({ scaleId: 'cannabis level', indexes: [3] });
  });
});

describe('getScaleId', () => {
  it('differs by indicator, by view and by years, and not by the year of the map', () => {
    const { lens } = LIFE;
    const { indicator } = lens;
    const ids = [
      getScaleId(CANNABIS.lens),
      getScaleId(lens),
      getScaleId(createChangeLens(indicator, 5)),
      getScaleId(createChangeLens(indicator, 10)),
    ];
    expect(new Set(ids).size).toBe(4);
    expect(getScaleId(viewLevel('life-expectancy', '2010').lens)).toBe(getScaleId(lens));
  });
});

describe('createIsHighlighted', () => {
  it('leaves the map as it is with no band and no group', () => {
    expect(createIsHighlighted(CANNABIS, [], [])).toBeNull();
  });

  it('keeps the countries of the pressed bands', () => {
    expect(listHighlighted(CANNABIS, [1])).toEqual(['GEO', 'MEX', 'ZAF']);
    expect(listHighlighted(CANNABIS, [1, 3])).toEqual(['CHE', 'GEO', 'MEX', 'NLD', 'ZAF']);
  });

  it('follows the year', () => {
    expect(listHighlighted(viewLevel('cannabis', '2018'), [1])).toEqual(['GEO', 'ZAF']);
  });

  it('needs the group and the band when both are chosen', () => {
    const members = ['CHE', 'DEU', 'MEX'];
    expect(listHighlighted(CANNABIS, [], members)).toEqual(members);
    expect(listHighlighted(CANNABIS, [0, 1], members)).toEqual(['DEU', 'MEX']);
  });

  it('dims a country without data', () => {
    const everyBand = LIFE.bands.map((_, index) => index);
    expect(listHighlighted(LIFE, everyBand)).toHaveLength(LIFE.withData);
  });
});

describe('countHighlighted', () => {
  it('counts the pressed bands, inside the group when one is chosen', () => {
    expect(countHighlighted(CANNABIS, [1, 3], [])).toBe(5);
    expect(countHighlighted(CANNABIS, [0, 1], ['CHE', 'DEU', 'MEX'])).toBe(2);
  });
});
