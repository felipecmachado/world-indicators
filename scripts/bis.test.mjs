import { describe, expect, it } from 'vitest';
import { readUpdated, readYearlyIndexes } from './bis.mjs';

const YEARS = ['2009', '2010'];
const QUARTERS = YEARS.flatMap((year) => ['Q1', 'Q2', 'Q3', 'Q4'].map((quarter) => `${year}-${quarter}`));
const HEADER = ['FREQ', 'REF_AREA', 'VALUE', 'UNIT_MEASURE', ...QUARTERS].join(',');
const MAP_CODES = new Set(['BRA', 'DEU']);
const WORLD = 'Q,XW,R,628,,,,99,100,100,100,100';
const BRAZIL = 'Q,BR,R,628,90,92,94,96,98,99,101,102';

function read(...rows) {
  return readYearlyIndexes([HEADER, WORLD, ...rows].join('\n'), YEARS, MAP_CODES);
}

describe('readYearlyIndexes', () => {
  it('averages the four quarters, and leaves out a year without all of them', () => {
    expect(read(BRAZIL)).toEqual({ BRA: [93, 100], WLD: [null, 100] });
    expect(read('Q,BR,R,628,90,92,NaN,96,98,99,101,102').BRA).toEqual([null, 100]);
  });

  it('reads the real index only', () => {
    const others = ['Q,BR,N,628,1,1,1,1,1,1,1,1', 'Q,BR,R,771,2,2,2,2,2,2,2,2'];
    expect(read(...others, BRAZIL).BRA).toEqual([93, 100]);
  });

  it('keeps the World and drops the other aggregates and the countries off the map', () => {
    const rows = ['XM', '5R', '4T', 'FR'].map((area) => BRAZIL.replace('BR', area));
    expect(Object.keys(read(...rows, BRAZIL))).toEqual(['BRA', 'WLD']);
  });

  it('stops at an area it does not know, a repeated row or a bad index', () => {
    expect(() => read(BRAZIL.replace('BR', 'ZZ'))).toThrow('unknown area "ZZ"');
    expect(() => read(BRAZIL, BRAZIL)).toThrow('two rows for BRA');
    expect(() => read(BRAZIL.replace('90', 'x'))).toThrow('bad index for BR in 2009');
  });
});

describe('readUpdated', () => {
  it('reads the date of the file', () => {
    expect(readUpdated('Tue, 22 Dec 2026 16:13:27 GMT')).toBe('2026-12-22');
    expect(() => readUpdated(null)).toThrow('no date of the last update');
  });
});
