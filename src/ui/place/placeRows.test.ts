import { describe, expect, it } from 'vitest';
import type { Verdict } from '../../indicators';
import { sortPlaceRows, toggleColumn, type PlaceRow, type PlaceSort } from './placeRows';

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
