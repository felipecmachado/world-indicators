import { describe, expect, it } from 'vitest';
import { dividePerPerson, readGeosets } from './eia.mjs';

const YEARS = ['2023', '2024', '2025'];
const MAP_CODES = new Set(['BRA', 'PRT', 'IRL', 'XKX', 'ESP']);
const GEOSETS = [
  ['INTL.57-1-TBPD.A', 'thousand barrels per day'],
  ['INTL.26-1-BCM.A', 'billion cubic meters'],
  ['INTL.7-1-MT.A', '1000 metric tons'],
  ['INTL.2-12-BKWH.A', 'billion kilowatthours'],
];

function makeHeader([geoset, units]) {
  return JSON.stringify({ geoset_id: geoset, name: `Series ${geoset}`, units });
}

function makeRow([geoset, units], geography, data) {
  return JSON.stringify({
    geoset_id: geoset,
    series_id: `${geoset}-${geography}`,
    units,
    geography,
    last_updated: '2026-12-10T00:00:00-05:00',
    data,
  });
}

function read(rows, geosets = GEOSETS) {
  const required = geosets.flatMap((geoset) => [
    makeHeader(geoset),
    makeRow(geoset, 'WLD', YEARS.map((year) => [year, 100])),
    makeRow(geoset, 'ESP', [['2025', 1]]),
  ]);
  const lines = ['{"category_id":"1"}', ...required, ...rows, ''];
  return readGeosets(lines.join('\n'), YEARS, MAP_CODES);
}

function readOil(...rows) {
  return read(rows.map(([geography, data]) => makeRow(GEOSETS[0], geography, data)))[0].values;
}

describe('readGeosets', () => {
  it('keeps the numbers and turns every other mark into no data', () => {
    const values = readOil(
      ['BRA', [['2025', 3799.5], ['2024', '--'], ['2023', 'NA']]],
      ['PRT', [['2025', 0], ['2024', 'ie'], ['2023', '(s)']]],
    );
    expect(values.BRA).toEqual([null, null, 3799.5]);
    expect(values.PRT).toEqual([null, null, 0]);
  });

  it('leaves out a country without any number, other places and other years', () => {
    const values = readOil(
      ['IRL', [['2025', 'NA'], ['2024', '--']]],
      ['OPEC', [['2025', 30000]]],
      ['BRA', [['2025', 3], ['1999', 1]]],
    );
    expect(Object.keys(values)).toEqual(['BRA', 'ESP', 'WLD']);
    expect(values.BRA).toEqual([null, null, 3]);
  });

  it('files Kosovo under the code of the map', () => {
    expect(readOil(['XKS', [['2025', 7]]]).XKX).toEqual([null, null, 7]);
  });

  it('reads rounding noise in a sum as zero', () => {
    expect(readOil(['BRA', [['2025', 5e-17]]]).BRA).toEqual([null, null, 0]);
  });

  it('keeps the name of each series and the newest update', () => {
    const [oil, gas, coal, electricity] = read([]);
    expect([oil, gas, coal, electricity].map(({ code }) => code)).toEqual([
      'oil-production',
      'gas-production',
      'coal-production',
      'electricity-per-person',
    ]);
    expect(oil).toMatchObject({ name: 'Series INTL.57-1-TBPD.A', updated: '2026-12-10' });
  });

  it('rejects another unit, a negative value and a missing series', () => {
    const [[oil], ...others] = GEOSETS;
    expect(() => read([], [[oil, 'barrels'], ...others])).toThrow('unexpected unit "barrels"');
    expect(() => readOil(['BRA', [['2025', -1]]])).toThrow('negative value');
    expect(() => read([], others)).toThrow('no series name');
  });
});

describe('dividePerPerson', () => {
  it('divides billions of kWh by the population of the same year', () => {
    const values = { BRA: [null, 750, 742.5], TWN: [280, 285, 288], WLD: [31000, 32000, 33000] };
    const population = { BRA: [210e6, null, 212.8e6], WLD: [8e9, 8e9, 8.25e9] };
    expect(dividePerPerson(values, population)).toEqual({
      BRA: [null, null, 3489.19],
      WLD: [3875, 4000, 4000],
    });
  });
});
