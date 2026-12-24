import { describe, expect, it } from 'vitest';
import {
  comparePeriods,
  formatPeriod,
  getPeriodLabel,
  getYear,
  getYearEarlier,
  hasEnded,
  isPeriod,
  listQuarters,
  listYears,
  readPeriod,
  shiftQuarters,
  shiftYears,
} from './periods';

describe('periods', () => {
  it('reads years and quarters, including the ILOSTAT spelling', () => {
    expect(readPeriod('2025')).toEqual({ year: 2025, quarter: null });
    expect(readPeriod('2026-Q3')).toEqual({ year: 2026, quarter: 3 });
    expect(formatPeriod(readPeriod('2026Q1')!)).toBe('2026-Q1');
    expect(['2026Q5', '26', '2026M01', ''].map(readPeriod)).toEqual([null, null, null, null]);
  });

  it('accepts only the canonical spelling as a key', () => {
    expect(['2025', '2026-Q3', '2026Q3', 2025].map(isPeriod)).toEqual([true, true, false, false]);
  });

  it('labels a quarter so that it never breaks over two lines', () => {
    expect(getPeriodLabel('2025')).toBe('2025');
    expect(getPeriodLabel('2026-Q3')).toBe('2026-\u2060Q3');
  });

  it('sorts as text in time order', () => {
    const periods = ['2026-Q1', '2025-Q4', '2025-Q2'];
    expect(periods.sort()).toEqual(['2025-Q2', '2025-Q4', '2026-Q1']);
    expect(periods.toSorted(comparePeriods)).toEqual(periods);
  });

  it('finds the year and the same quarter of another year', () => {
    expect(getYear('2026-Q3')).toBe(2026);
    expect(getYearEarlier('2026-Q1')).toBe('2025-Q1');
    expect(shiftYears('2025', -3)).toBe('2022');
  });

  it('counts quarters across years', () => {
    expect(shiftQuarters('2026-Q2', -3)).toBe('2025-Q3');
    expect(shiftQuarters('2025-Q4', 1)).toBe('2026-Q1');
    expect(listQuarters('2025-Q4', '2026-Q2')).toEqual(['2025-Q4', '2026-Q1', '2026-Q2']);
    expect(listYears(2024, 2026)).toEqual(['2024', '2025', '2026']);
  });

  it('knows when a quarter is over', () => {
    expect(hasEnded('2026-Q3', new Date('2026-09-30T12:00:00Z'))).toBe(false);
    expect(hasEnded('2026-Q3', new Date('2026-10-01T00:00:00Z'))).toBe(true);
    expect(hasEnded('2026-Q4', new Date('2026-12-31'))).toBe(false);
  });
});
