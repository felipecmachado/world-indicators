import { describe, expect, it } from 'vitest';
import { makeIndicator } from './fixtures';
import { makeReader } from './placeFixtures';
import type { SeriesValue } from './types';

const FULL = { AAA: [1, 2, 3, 4], BBB: [5, 5, 5, 5], CCC: [9, 9, 9, 9] };

function makeOutsiders(values: SeriesValue[]): Record<string, SeriesValue[]> {
  return Object.fromEntries(Array.from({ length: 60 }, (_, index) => [`X${index}`, values]));
}

describe('the figure of a group', () => {
  it('weighs each member by its people in that year', () => {
    const { method, readYear } = makeReader({
      values: FULL,
      people: { AAA: [60, 60, 60, 10], BBB: [30, 30, 30, 80], CCC: [10, 10, 10, 10] },
    });
    expect(method).toBe('average');
    expect(readYear('2020')?.value).toBeCloseTo((60 * 1 + 30 * 5 + 10 * 9) / 100);
    expect(readYear('2023')?.value).toBeCloseTo((10 * 4 + 80 * 5 + 10 * 9) / 100);
  });

  it('adds totals up', () => {
    const { method, readYear } = makeReader({
      values: FULL,
      indicator: makeIndicator({ valueStyle: 'co2-tonnes' }),
    });
    expect(method).toBe('sum');
    expect(readYear('2020')?.value).toBe(15);
  });

  it('divides people by land for density', () => {
    const { method, readYear } = makeReader({
      values: { AAA: [6, 6, 6, 6], BBB: [1, 1, 1, 1], CCC: [10, 10, 10, 10] },
      indicator: makeIndicator({ id: 'population-density' }),
    });
    expect(method).toBe('density');
    expect(readYear('2020')?.value).toBeCloseTo(100 / (10 + 30 + 1));
  });

  it('never averages Gini', () => {
    const reader = makeReader({ values: FULL, indicator: makeIndicator({ id: 'inequality' }) });
    expect(reader.method).toBe('not-averaged');
    expect(reader.findLatest(null)).toBeNull();
    expect(reader.readChange('2023', 3)).toBeNull();
  });

  it('needs members with 85% of the people', () => {
    const { readYear, findLatest, getCoverage } = makeReader({
      values: { AAA: [1, 1, 1, 1], BBB: [5, 5, 5, null], CCC: [9, null, 9, 9] },
    });
    expect(getCoverage('2023')).toEqual({ count: 2, of: 3, share: 0.7, estimates: 0 });
    expect(readYear('2023')).toBeNull();
    expect(readYear('2021')).toMatchObject({ coverage: { count: 2, of: 3, share: 0.9 } });
    expect(findLatest(null)?.period).toBe('2022');
    expect(findLatest('2021')?.period).toBe('2021');
  });

  it('takes the latest figure of each member inside the span of a sparse indicator', () => {
    const { findLatest } = makeReader({
      values: {
        AAA: [null, null, 4, null],
        BBB: [3, 2, null, null],
        CCC: [8, null, null, null],
        ...makeOutsiders([1, null, 1, null]),
      },
      indicator: makeIndicator({ timing: { type: 'sparse', spanYears: 2 } }),
    });
    const figure = findLatest(null);
    expect(figure).toMatchObject({ period: '2022', coverage: { count: 2, of: 3, share: 0.9 } });
    expect(figure?.value).toBeCloseTo((60 * 4 + 30 * 2) / 90);
  });
});

describe('the estimate mark of a group', () => {
  it('needs estimates for more than half of the people covered', () => {
    const { readYear, readChange } = makeReader({
      values: { AAA: [1, 2, 3, 4], BBB: [5, 5, 5, 5], CCC: [9, 9, 9, null] },
      people: { AAA: [50, 50, 50, 50], BBB: [40, 40, 40, 40], CCC: [10, 10, 10, 10] },
      marks: { estimates: { AAA: '1101', BBB: '0010', CCC: '0100' } },
    });
    const marks = ['2020', '2021', '2022', '2023'].map((year) => {
      const figure = readYear(year);
      return [figure?.isEstimate, figure?.coverage?.estimates];
    });
    expect(marks).toEqual([
      [false, 1],
      [true, 2],
      [false, 1],
      [true, 1],
    ]);
    expect(readChange('2023', 1)?.estimatedPeriods).toEqual(['2023']);
    expect(readChange('2022', 1)?.estimatedPeriods).toEqual(['2021']);
  });

  it("keeps the source's flag for the World's own figure", () => {
    const { readYear } = makeReader({
      values: { ...FULL, WLD: [10, 11, 12, 13] },
      placeId: 'world',
      marks: { estimates: { AAA: '1111', BBB: '1111', CCC: '1111', WLD: '0001' } },
    });
    expect(readYear('2022')?.isEstimate).toBe(false);
    expect(readYear('2023')?.isEstimate).toBe(true);
  });
});

describe('a group at the reporting floor', () => {
  it('marks an end only when every member is at the floor', () => {
    const { readChange } = makeReader({
      values: { AAA: [2.5, 2.5, 2.5, 2.5], BBB: [4, 2.5, 2.5, 2.5], CCC: [2.5, 2.5, 2.5, 2.5] },
      indicator: makeIndicator({ reportingFloor: 2.5 }),
    });
    expect(readChange('2023', 1)?.flooredPeriods).toEqual(['2022', '2023']);
    expect(readChange('2023', 3)?.flooredPeriods).toEqual(['2023']);
  });
});

describe('the change of a group in a sparse series', () => {
  const indicator = makeIndicator({ timing: { type: 'sparse', spanYears: 4 } });

  it('leaves out a member whose own span is far from the window', () => {
    const { readChange } = makeReader({
      values: { AAA: [1, null, null, 4], BBB: [5, null, null, 5], CCC: [9, null, 1, null] },
      indicator,
    });
    expect(readChange('2023', 3)).toMatchObject({ basePeriod: '2020', coverage: { count: 3 } });
    expect(readChange('2023', 1)).toBeNull();
  });

  it('is missing when the members with a close span hold too few people', () => {
    const { readYear, readChange } = makeReader({
      values: { AAA: [1, null, null, 4], BBB: [null, 5, 5, null], CCC: [9, null, null, 9] },
      indicator,
    });
    expect(readYear('2023')).not.toBeNull();
    expect(readChange('2023', 3)).toBeNull();
  });

  it('is dated by the span most of its people have', () => {
    const { readChange } = makeReader({
      values: { AAA: [null, 1, null, 4], BBB: [null, 5, null, 5], CCC: [9, null, null, 9] },
      indicator,
    });
    expect(readChange('2023', 3)).toMatchObject({ period: '2023', basePeriod: '2021' });
    expect(readChange('2023', 3)?.value).toBeCloseTo(1.8);
  });
});

describe('the change of a group', () => {
  it('uses only the members with both ends', () => {
    const { readChange } = makeReader({
      values: { AAA: [1, 1, 1, 2], BBB: [5, 5, 5, 5], CCC: [null, null, null, 90] },
    });
    expect(readChange('2023', 3)).toMatchObject({
      period: '2023',
      basePeriod: '2020',
      coverage: { count: 2, share: 0.9 },
    });
    expect(readChange('2023', 3)?.value).toBeCloseTo(60 / 90);
  });

  it('is missing when the members with both ends hold too few people', () => {
    const { readYear, readChange } = makeReader({
      values: { AAA: [1, 1, 1, 2], BBB: [null, null, null, 5], CCC: [9, 9, 9, 9] },
    });
    expect(readYear('2023')).not.toBeNull();
    expect(readChange('2023', 3)).toBeNull();
  });

  it('is a percentage for a total', () => {
    const { readChange } = makeReader({
      values: { AAA: [50, 0, 0, 80], BBB: [30, 0, 0, 30], CCC: [20, 0, 0, 20] },
      indicator: makeIndicator({ valueStyle: 'co2-tonnes' }),
    });
    expect(readChange('2023', 3)?.value).toBeCloseTo(30);
  });
});

describe('the World', () => {
  it("shows the source's own figure when there is one", () => {
    const { method, findLatest, readChange } = makeReader({
      values: { ...FULL, WLD: [10, 11, 12, null] },
      placeId: 'world',
    });
    expect(method).toBe('source');
    expect(findLatest(null)).toEqual({
      value: 12,
      period: '2022',
      isEstimate: false,
      coverage: null,
    });
    expect(readChange('2021', 1)?.value).toBeCloseTo(1);
  });

  it('is computed like a group when there is none', () => {
    const { method, readYear } = makeReader({ values: FULL, placeId: 'world' });
    expect(method).toBe('average');
    expect(readYear('2020')?.coverage).toEqual({ count: 3, of: 3, share: 1, estimates: 0 });
  });
});
