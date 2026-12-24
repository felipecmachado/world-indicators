import { describe, expect, it } from 'vitest';
import type { NeighbourValue } from './countryView';
import { selectClosestNeighbours } from './selectNeighbours';

function makeNeighbours(values: (number | null)[]): NeighbourValue[] {
  return values.map((value, index) => ({
    iso3: `N${index}`,
    value,
    text: value === null ? null : `${value}`,
    isEstimate: false,
  }));
}

describe('selectClosestNeighbours', () => {
  it('keeps the closest values, lowest first, without missing ones', () => {
    const neighbours = makeNeighbours([-9, -2, null, 1, 3, 20]);
    const values = selectClosestNeighbours(neighbours, 0, 3).map(({ value }) => value);
    expect(values).toEqual([-2, 1, 3]);
  });

  it('is empty when no neighbour has data', () => {
    expect(selectClosestNeighbours(makeNeighbours([null, null]), 0, 5)).toEqual([]);
  });
});
