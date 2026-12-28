import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { LANGUAGE_OPTIONS } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { buildLedger, describeColours, INDICATORS, type GroupId } from '../indicators';
import { parseSeries } from '../indicators/parseSeries';
import type { Series } from '../indicators/types';
import { buildView, createDataBuilder, indexCountries } from './atlasData';
import { readColourScope } from './colourScope';
import { resolveView } from './viewChoice';
import { parseViewLink } from './viewLink';

const EN = getMessages('en');
const G20 = ['ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'DEU', 'FRA', 'GBR', 'IDN', 'IND', 'ITA', 'JPN', 'KOR', 'MEX', 'RUS', 'SAU', 'TUR', 'USA', 'ZAF'];

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const topology = readData<WorldTopology>('world.topo.json');
const countries = indexCountries(topology);
const { byIndicator, countryCodes } = createDataBuilder(topology)(
  new Map(
    INDICATORS.map(({ seriesCode }): [string, Series] => [
      seriesCode,
      parseSeries(readData(`indicators/${seriesCode}.json`))!,
    ]),
  ),
);

function show(link: string) {
  const choice = parseViewLink(link);
  const { coverage, series } = byIndicator.get(choice.indicator.id)!;
  return buildView(resolveView(choice, coverage), series, countryCodes);
}

function read(link: string, indexes: readonly number[], members: readonly string[] = []) {
  return readColourScope(EN, show(link), indexes, members, countries);
}

function nameScope(
  link: string,
  pressed: readonly number[],
  group: GroupId | null = null,
  members: readonly string[] = [],
) {
  const { count } = read(link, pressed, members)!;
  return LANGUAGE_OPTIONS.map(({ language }) => {
    const request = { view: show(link), group, members, pressed };
    const { preposition, name } = describeColours(getMessages(language), request, count);
    return `${preposition} ${name}`;
  });
}

describe('readColourScope', () => {
  it('is no scope without a pressed colour', () => {
    expect(read('unemployment-change-3y', [])).toBeNull();
  });

  it('adds up the colours, and keeps only the members of a group', () => {
    const one = read('unemployment-change-3y', [1])!;
    const two = read('unemployment-change-3y', [1, 5])!;
    const inGroup = read('unemployment-change-3y', [1, 5], G20)!;
    expect(two.count).toBe(one.count + read('unemployment-change-3y', [5])!.count);
    expect(inGroup.codes).toEqual(two.codes.filter((iso3) => G20.includes(iso3)));
    expect(inGroup.count).toBe(inGroup.codes.length);
  });

  it('draws the first ten in the order of the ranking', () => {
    const { codes, lines } = read('unemployment-change-3y', [0])!;
    const order = buildLedger(EN, show('unemployment-change-3y'))
      .filter(({ iso3 }) => codes.includes(iso3))
      .map(({ value }) => value);
    expect(codes.length).toBeGreaterThan(10);
    expect(lines.map(({ slot }) => slot)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(new Set(lines.map(({ color }) => color)).size).toBe(10);
    const view = show('unemployment-change-3y');
    expect(lines.map(({ iso3 }) => view.measurements.get(iso3)?.value)).toEqual(order.slice(0, 10));
  });

  it('puts the countries of a status in the order of their names', () => {
    const { lines } = read('medical-cannabis', [0])!;
    expect(lines[0].country.name).toBe('Argentina');
  });
});

describe('describeColours', () => {
  it('reads one colour, two, and a colour in a group', () => {
    expect(nameScope('unemployment-change-3y', [1])).toEqual([
      'in 12 countries: a fall of 1 to 2 points',
      'em 12 países: uma queda de 1 a 2 pontos',
      'en 12 países: una caída de 1 a 2 puntos',
    ]);
    expect(nameScope('unemployment', [1, 0])).toEqual([
      'in 91 countries, 2 colours',
      'em 91 países, 2 cores',
      'en 91 países, 2 colores',
    ]);
    expect(nameScope('unemployment-change-3y', [1], 'g20', G20)[0]).toBe(
      'in 2 countries of the G20: a fall of 1 to 2 points',
    );
  });

  it('names the status of a law', () => {
    expect(nameScope('medical-cannabis', [0])[0]).toMatch(
      /^in \d+ countries and territories: legal by prescription$/,
    );
  });
});
