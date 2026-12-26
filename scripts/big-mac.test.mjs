import { describe, expect, it } from 'vitest';
import { divideByPrice, readPrices } from './big-mac.mjs';

const HEADER = 'date,iso_a3,currency_code,name,local_price,dollar_ex,dollar_price,GDP_bigmac';
const YEARS = ['2022', '2023'];
const MAP_CODES = new Set(['BRA', 'DEU', 'HRV', 'MCO', 'TWN']);
const LINES = [
  '2022-01-01,BRA,BRL,Brazil,22.9,5.3,4.32,1',
  '2022-01-01,EUZ,EUR,Euro area,4.42,0.87,5.02,1',
  '2022-07-01,BRA,BRL,Brazil,22.9,5.39,4.2486085343228,1',
  '2022-07-01,EUZ,EUR,Euro area,4.65,0.98,4.76,1',
  '2023-07-01,BRA,BRL,Brazil,22.9,4.75,4.82,1',
  '2023-07-01,EUZ,EUR,Euro area,5.28,0.9,5.82,1',
  '2023-07-01,TWN,TWD,Taiwan,75,31.1,2.41,1',
  '2023-07-01,XYZ,XYZ,Elsewhere,1,1,1,1',
  '2024-01-01,BRA,BRL,Brazil,23.9,4.96,4.82,1',
];

function read(...lines) {
  return readPrices([HEADER, ...lines].join('\n'), YEARS, MAP_CODES);
}

describe('readPrices', () => {
  it('takes the last edition of each year and drops the places that are not on the map', () => {
    const { edition, values } = read(...LINES);
    expect(edition).toBe('2023-07-01');
    expect(values.BRA).toEqual([4.2486, 4.82]);
    expect(values.TWN).toEqual([null, 2.41]);
    expect(Object.keys(values)).toEqual(['BRA', 'DEU', 'HRV', 'TWN']);
  });

  it('repeats the euro-area price in its members, from the year each one joined', () => {
    const { values, euroArea } = read(...LINES);
    expect(values.DEU).toEqual([4.76, 5.82]);
    expect(values.HRV).toEqual([null, 5.82]);
    expect(euroArea).toEqual({ DEU: '11', HRV: '01' });
  });

  it("keeps a member's own price when the file has one", () => {
    const { values, euroArea } = read(...LINES, '2023-07-01,DEU,EUR,Germany,5.5,0.9,6.11,1');
    expect(values.DEU).toEqual([4.76, 6.11]);
    expect(euroArea.DEU).toBe('10');
  });

  it('rejects a file without a column, a year or the euro area, and a bad price', () => {
    expect(() => readPrices('date,iso_a3\n2022-07-01,BRA', YEARS, MAP_CODES)).toThrow(
      'no column "dollar_price"',
    );
    expect(() => read(...LINES.slice(0, 4))).toThrow('no edition in 2023');
    expect(() => read(...LINES.slice(0, 5))).toThrow('an edition without the euro area');
    expect(() => read(...LINES, '2023-07-01,TWN,TWD,Taiwan,0,31.1,0,1')).toThrow('bad price "0"');
  });
});

describe('divideByPrice', () => {
  it('divides the GDP per person by the price of the same year', () => {
    const gdpPerPerson = { BRA: [9000, null], DEU: [50_000, 55_000], USA: [80_000, 80_000] };
    const prices = { BRA: [4.5, 5], DEU: [4, 5], TWN: [2.5, 2.4] };
    expect(divideByPrice(gdpPerPerson, prices)).toEqual({
      BRA: [2000, null],
      DEU: [12_500, 11_000],
    });
  });
});
