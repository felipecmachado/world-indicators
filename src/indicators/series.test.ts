import { describe, expect, it } from 'vitest';
import { makeSeries } from './fixtures';
import { planMeasure } from './measurements';
import { findReferenceYear, getLatest } from './series';
import type { IndicatorMeasure, Series } from './types';

const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'];

describe('findReferenceYear', () => {
  it('takes the latest year with at least 60% of the countries', () => {
    const series = makeSeries([2022, 2023, 2024], {
      AAA: [1, 1, 1],
      BBB: [1, 1, 1],
      CCC: [1, 1, null],
      DDD: [1, null, null],
      WLD: [1, 1, 1],
    });
    expect(findReferenceYear(series, COUNTRIES)).toBe('2023');
  });

  it('finds none when coverage is always too low', () => {
    expect(findReferenceYear(makeSeries([2024], { AAA: [1] }), COUNTRIES)).toBeNull();
  });
});

function measure(type: IndicatorMeasure, series: Series, codes: string[], code: string) {
  return planMeasure(type, series, codes)?.measure(code) ?? null;
}

describe('planMeasure by year', () => {
  const codes = ['AAA', 'BBB', 'CCC'];
  const change: IndicatorMeasure = { type: 'change', spanYears: 3 };
  const series = makeSeries([2020, 2021, 2022, 2023], {
    AAA: [9.1, null, null, 6.2],
    BBB: [null, 5, 5, 5],
    CCC: [5, 5, 5, null],
  });

  it('subtracts the earlier year without floating point noise', () => {
    expect(measure(change, series, codes, 'AAA')).toEqual({
      value: -2.9,
      period: '2023',
      basePeriod: '2020',
      estimatedPeriods: [],
      breakPeriods: [],
    });
  });

  it('has no value when either year is missing', () => {
    expect(measure(change, series, codes, 'BBB')).toBeNull();
    expect(measure(change, series, codes, 'CCC')).toBeNull();
    expect(measure(change, series, codes, 'ZZZ')).toBeNull();
  });

  it('does not fall back to an older year for a level', () => {
    expect(measure({ type: 'latest' }, series, codes, 'CCC')).toBeNull();
    expect(getLatest(series, 'CCC')).toEqual({ period: '2022', value: 5, isEstimate: false });
  });
});

describe('planMeasure by quarter', () => {
  const periods = ['2025-Q1', '2025-Q2', '2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3'];
  const full = [4, 5, 6, 7, 4, 5, 6.5];
  const series = makeSeries([...periods, '2026-Q4'], {
    AAA: [...full, 9],
    BBB: [...full, null],
    CCC: [...full, null],
    DDD: [...full, null],
    EEE: [...full, null],
    LATE: [4, 5, 6, 7, null, null, null, null],
    OLD: [4, 5, 6, null, null, null, null, null],
    NEW: [null, null, null, null, 3, null, null, null],
  });
  const codes = Object.keys(series.values);
  const level: IndicatorMeasure = { type: 'latest-quarter' };
  const change: IndicatorMeasure = { type: 'quarter-change' };

  it('ends the window at the newest quarter that several countries have', () => {
    const plan = planMeasure(level, series, codes);
    expect(plan?.span).toEqual({ from: '2025-Q4', to: '2026-Q3' });
  });

  it('takes the latest quarter of each country inside the window', () => {
    expect(measure(level, series, codes, 'AAA')).toMatchObject({ value: 6.5, period: '2026-Q3' });
    expect(measure(level, series, codes, 'LATE')).toMatchObject({ value: 7, period: '2025-Q4' });
    expect(measure(level, series, codes, 'OLD')).toBeNull();
  });

  it('compares with the same quarter a year earlier', () => {
    expect(measure(change, series, codes, 'AAA')).toMatchObject({
      value: 0.5,
      period: '2026-Q3',
      basePeriod: '2025-Q3',
    });
    expect(measure(change, series, codes, 'NEW')).toBeNull();
    expect(measure(change, series, codes, 'LATE')).toBeNull();
  });

  it('falls back to the newest quarter whose survey also ran a year earlier', () => {
    const surveys = { AAA: 'AAAAAABB', BBB: 'AAABBBB-' };
    const mixed = makeSeries(series.periods, series.values, { surveys });
    expect(measure(change, mixed, codes, 'AAA')).toMatchObject({
      value: 0,
      period: '2026-Q2',
      basePeriod: '2025-Q2',
    });
    expect(measure(change, mixed, codes, 'BBB')).toBeNull();
    expect(measure(level, mixed, codes, 'BBB')).toMatchObject({ value: 6.5, period: '2026-Q3' });
  });

  it('reports the breaks after the first quarter, up to the last', () => {
    const breaks = { AAA: '00100100', BBB: '00010010' };
    const broken = makeSeries(series.periods, series.values, { breaks });
    expect(measure(change, broken, codes, 'AAA')?.breakPeriods).toEqual(['2026-Q2']);
    expect(measure(change, broken, codes, 'BBB')?.breakPeriods).toEqual(['2025-Q4', '2026-Q3']);
    expect(measure(change, broken, codes, 'CCC')?.breakPeriods).toEqual([]);
    expect(measure(level, broken, codes, 'BBB')?.breakPeriods).toEqual([]);
  });
});
