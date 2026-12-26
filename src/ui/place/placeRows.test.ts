import { describe, expect, it } from 'vitest';
import { getMessages } from '../../i18n/messages';
import { createChangeLens, createLevelLens, type PlaceReport, type Verdict } from '../../indicators';
import { makeIndicator, makeSeries } from '../../indicators/fixtures';
import { measureYear } from '../../indicators/measurements';
import { makeCountries } from '../../indicators/placeFixtures';
import { buildMemberRows, sortPlaceRows, toggleColumn, type PlaceRow, type PlaceSort } from './placeRows';

function makeRow(name: string, change: number | null, verdict: Verdict | null): PlaceRow {
  return {
    id: name,
    name,
    figure: { value: name.length, text: `${name.length}`, period: '2024' },
    change: change === null ? null : { value: change, text: `${change}`, period: '2014' },
    verdict,
  };
}

const ROWS = [
  makeRow('Chile', 1, 'slowing'),
  makeRow('Peru', null, null),
  makeRow('Brazil', 3, 'improving'),
  makeRow('Áustria', 1, 'worsening'),
];

function sort(by: PlaceSort | null): string[] {
  return sortPlaceRows(ROWS, by, 'en-US').map(({ name }) => name);
}

describe('buildMemberRows', () => {
  it('marks a change when either of its ends is an estimate', () => {
    const codes = ['AAA', 'BBB', 'CCC'];
    const indicator = makeIndicator();
    const series = makeSeries(
      [2020, 2023],
      { AAA: [3.5, 1.4], BBB: [4, 5], CCC: [4, 5] },
      { estimates: { AAA: '10', BBB: '01', CCC: '00' } },
    );
    const rows = codes.map((iso3) => ({
      iso3,
      level: measureYear(createLevelLens(indicator), series, iso3, '2023'),
      change: measureYear(createChangeLens(indicator, 3), series, iso3, '2023'),
      verdict: null,
    }));
    const report = { indicator, windowYears: 3, rows } as unknown as PlaceReport;
    const countries = new Map(
      makeCountries({ AAA: 'Africa', BBB: 'Africa', CCC: 'Africa' }).map((item) => [item.iso3, item]),
    );
    const texts = buildMemberRows(getMessages('en'), report, countries).map((row) => [
      row.figure?.text,
      row.change?.text,
    ]);
    expect(texts).toEqual([
      ['1.4%', '−2.1 est.'],
      ['5.0% est.', '+1.0 est.'],
      ['5.0%', '+1.0'],
    ]);
  });
});

describe('sortPlaceRows', () => {
  it('leaves the order alone without a sort', () => {
    expect(sort(null)).toEqual(ROWS.map(({ name }) => name));
  });

  it('keeps rows without a figure at the end in both directions', () => {
    expect(sort({ column: 'change', isDescending: true })).toEqual(['Brazil', 'Áustria', 'Chile', 'Peru']);
    expect(sort({ column: 'change', isDescending: false })).toEqual(['Áustria', 'Chile', 'Brazil', 'Peru']);
  });

  it('orders names by the language and verdicts from best to worst', () => {
    expect(sort({ column: 'name', isDescending: false })).toEqual(['Áustria', 'Brazil', 'Chile', 'Peru']);
    expect(sort({ column: 'verdict', isDescending: false })).toEqual(['Brazil', 'Chile', 'Áustria', 'Peru']);
  });
});

describe('toggleColumn', () => {
  it('starts figures from the highest and the rest from the first', () => {
    expect(toggleColumn(null, 'figure')).toEqual({ column: 'figure', isDescending: true });
    expect(toggleColumn(null, 'name')).toEqual({ column: 'name', isDescending: false });
    expect(toggleColumn({ column: 'name', isDescending: false }, 'name').isDescending).toBe(true);
  });
});
