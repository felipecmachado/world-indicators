import { describe, expect, it } from 'vitest';
import { getCoverage } from './coverage';
import { makeIndicator, makeLevel, makeSeries, makeTrend } from './fixtures';
import { findBaseYear, planMeasure } from './measurements';
import { findReferenceYear, getLatest } from './series';
import type { IndicatorLens, Series } from './types';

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

function measure(lens: IndicatorLens, series: Series, codes: string[], code: string) {
  return planMeasure(lens, series, codes)?.measure(code) ?? null;
}

describe('planMeasure by year', () => {
  const codes = ['AAA', 'BBB', 'CCC'];
  const change = makeTrend();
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
      flooredPeriods: [],
      isEuroArea: false,
      output: null,
    });
  });

  it('has no value when either year is missing', () => {
    expect(measure(change, series, codes, 'BBB')).toBeNull();
    expect(measure(change, series, codes, 'CCC')).toBeNull();
    expect(measure(change, series, codes, 'ZZZ')).toBeNull();
  });

  it('does not fall back to an older year for a level', () => {
    expect(measure(makeLevel(), series, codes, 'CCC')).toBeNull();
    expect(getLatest(series, 'CCC')).toEqual({ period: '2022', value: 5, isEstimate: false });
  });
});

describe('planMeasure by latest year', () => {
  const latest = makeLevel({ timing: { type: 'sparse', spanYears: 3 } });
  const common = Array.from({ length: 24 }, (_, index) => [`C${index}`, [null, null, 1, 2, null]]);
  const series = makeSeries([2020, 2021, 2022, 2023, 2024], {
    ...Object.fromEntries(common),
    NEW: [5, 5, 5, 6, 7],
    LATE: [3, 4, null, null, null],
    OLD: [3, null, null, null, null],
  });
  const codes = Object.keys(series.values);

  it('counts the age back from the newest year that 25 countries have', () => {
    expect(planMeasure(latest, series, codes)?.span).toEqual({ from: '2021', to: '2024' });
    expect(planMeasure(latest, series, codes.slice(0, 24))).toBeNull();
  });

  it('takes the latest year of each country inside the window', () => {
    expect(measure(latest, series, codes, 'NEW')).toMatchObject({ value: 7, period: '2024' });
    expect(measure(latest, series, codes, 'LATE')).toMatchObject({ value: 4, period: '2021' });
    expect(measure(latest, series, codes, 'OLD')).toBeNull();
  });

  it('ends the window at a past year', () => {
    const plan = planMeasure(latest, series, codes, '2022');
    expect(plan?.span).toEqual({ from: '2020', to: '2022' });
    expect(plan?.measure('NEW')).toMatchObject({ value: 5, period: '2022' });
    expect(plan?.measure('OLD')).toMatchObject({ value: 3, period: '2020' });
  });

  it('compares with the figure closest to the window, or with none', () => {
    const { timing } = latest.indicator;
    expect(measure(makeTrend({ timing }, 1), series, codes, 'NEW')).toMatchObject({
      value: 1,
      period: '2024',
      basePeriod: '2023',
    });
    expect(measure(makeTrend({ timing }, 3), series, codes, 'NEW')).toMatchObject({
      value: 2,
      period: '2024',
      basePeriod: '2021',
    });
    expect(measure(makeTrend({ timing }, 10), series, codes, 'NEW')).toBeNull();
  });
});

describe('findBaseYear', () => {
  const years = Array.from({ length: 16 }, (_, index) => 2005 + index);
  const having = (...known: number[]) =>
    makeSeries(years, { AAA: years.map((year) => (known.includes(year) ? 1 : null)) });

  it('is exact for one year', () => {
    expect(findBaseYear(having(2019), 'AAA', '2020', 1)).toBe('2019');
    expect(findBaseYear(having(2018), 'AAA', '2020', 1)).toBeNull();
  });

  it('allows one year either side for three and five years, and two for ten', () => {
    expect(findBaseYear(having(2016, 2017, 2018), 'AAA', '2020', 3)).toBe('2017');
    expect(findBaseYear(having(2016, 2018), 'AAA', '2020', 3)).toBe('2016');
    expect(findBaseYear(having(2016), 'AAA', '2020', 5)).toBe('2016');
    expect(findBaseYear(having(2013, 2017), 'AAA', '2020', 5)).toBeNull();
    expect(findBaseYear(having(2012, 2009), 'AAA', '2020', 10)).toBe('2009');
    expect(findBaseYear(having(2012), 'AAA', '2020', 10)).toBe('2012');
    expect(findBaseYear(having(2007), 'AAA', '2020', 10)).toBeNull();
  });
});

describe('getCoverage', () => {
  const years = Array.from({ length: 7 }, (_, index) => 2018 + index);
  const rows = Array.from({ length: 25 }, (_, index) => [`C${index}`, [null, 1, 1, 1, 1, 1, null]]);
  const series = makeSeries(years, { ...Object.fromEntries(rows), NEW: [1, 1, 1, 1, 1, 1, 1] });
  const codes = Object.keys(series.values);

  it('runs over the years most countries have and drops the windows that do not fit', () => {
    expect(getCoverage(makeIndicator(), series, codes)).toEqual({
      years: { first: 2019, last: 2023 },
      windows: [1, 3],
    });
  });

  it('starts a sparse series once its span is full and ends at its newest figure', () => {
    const sparse = makeIndicator({ timing: { type: 'sparse', spanYears: 3 } });
    expect(getCoverage(sparse, series, codes).years).toEqual({ first: 2020, last: 2024 });
  });

  it('has no years for a quarterly series', () => {
    const quarterly = makeIndicator({ timing: { type: 'quarterly' } });
    expect(getCoverage(quarterly, series, codes).years).toBeNull();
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
  const level = makeLevel({ timing: { type: 'quarterly' } });
  const change = makeTrend({ timing: { type: 'quarterly' } }, 1);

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
