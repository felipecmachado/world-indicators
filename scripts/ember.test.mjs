import { describe, expect, it } from 'vitest';
import { markEstimates, readShares, readUpdated } from './ember.mjs';

const HEADER =
  'Area,ISO 3 code,Area type,Date,Data frequency,Drivetrain,Registrations,Rolling 3-month registrations';
const ELECTRIC = 'Electric vehicle (BEV+PHEV)';
const ALL_CARS = 'All drivetrains';
const YEARS = ['2023', '2024'];
const MAP_CODES = new Set(['BRA', 'CAN', 'NOR']);
const MONTHS = Array.from({ length: 12 }, (_, index) => `${index + 1}`.padStart(2, '0'));
const QUARTERS = ['03', '06', '09', '12'];
const WORLD = ['World,,Region', '2024', MONTHS, 20, 100];
const BRAZIL = ['Brazil,BRA,Country or economy', '2024', MONTHS, 1, 10];

function listMonths([area, year, months, electric, all]) {
  return months.flatMap((month) => [
    `${area},${year}-${month}-01,Monthly,${ELECTRIC},${electric},`,
    `${area},${year}-${month}-01,Monthly,${ALL_CARS},${all},`,
  ]);
}

function read(...lines) {
  return readShares([HEADER, ...listMonths(WORLD), ...lines].join('\n'), YEARS, MAP_CODES);
}

describe('readShares', () => {
  it('divides the sums of the year instead of averaging the months', () => {
    const { NOR } = read(
      ...listMonths(['Norway,NOR,Country or economy', '2024', MONTHS.slice(0, 11), 10, 10]),
      ...listMonths(['Norway,NOR,Country or economy', '2024', ['12'], 0, 90]),
    );
    expect(NOR).toEqual([null, 55]);
  });

  it('leaves out a year without all its months', () => {
    const { BRA } = read(
      ...listMonths(['Brazil,BRA,Country or economy', '2023', MONTHS.slice(6), 5, 10]),
      ...listMonths(BRAZIL),
    );
    expect(BRA).toEqual([null, 10]);
  });

  it('adds the four quarters of a country without months', () => {
    const quarters = QUARTERS.flatMap((month) => [
      `Canada,CAN,Country or economy,2024-${month}-01,Quarterly,${ELECTRIC},,30`,
      `Canada,CAN,Country or economy,2024-${month}-01,Quarterly,${ALL_CARS},,200`,
    ]);
    expect(read(...quarters).CAN).toEqual([null, 15]);
    const { CAN } = read(...listMonths(BRAZIL), ...quarters.slice(2));
    expect(CAN).toBeUndefined();
  });

  it('keeps the World and drops other regions and unknown countries', () => {
    const values = read(
      ...listMonths(BRAZIL),
      ...listMonths(['EU,,Region', '2024', MONTHS, 20, 100]),
      ...listMonths(['Narnia,NAR,Country or economy', '2024', MONTHS, 20, 100]),
    );
    expect(values).toEqual({ BRA: [null, 10], WLD: [null, 20] });
  });

  it('rejects an empty count, a repeated month and a file without the World', () => {
    const norway = 'Norway,NOR,Country or economy,2024-01-01,Monthly';
    const month = `${norway},${ALL_CARS},10,`;
    expect(() => read(`${norway},${ALL_CARS},,`)).toThrow('bad count "" for Norway');
    expect(() => read(month, month)).toThrow('two rows for NOR 2024-01-01');
    expect(() => readShares([HEADER, month].join('\n'), YEARS, MAP_CODES)).toThrow(
      'no world figure',
    );
  });
});

describe('markEstimates', () => {
  it('marks the World, and Turkey from the year its hybrids are estimated', () => {
    const values = { NOR: [80, 90], TUR: [7, 11], WLD: [null, 20] };
    expect(markEstimates(values, YEARS)).toEqual({ TUR: '01', WLD: '01' });
  });
});

describe('readUpdated', () => {
  it('reads the date of the file', () => {
    expect(readUpdated('Fri, 25 Dec 2026 17:31:11 GMT')).toBe('2026-12-25');
    expect(() => readUpdated(null)).toThrow('no date of the last update');
  });
});
