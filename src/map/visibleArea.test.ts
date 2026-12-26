import { describe, expect, it } from 'vitest';
import { makeCountries } from '../indicators/placeFixtures';
import type { CountryShape } from './mapGeometry';
import { getGroupBounds } from './visibleArea';

const [COUNTRY] = makeCountries({ AAA: 'Oceania' });

function makeSquare(x: number, y: number, size: number): CountryShape {
  const ring: [number, number][] = [
    [x, y],
    [x + size, y],
    [x + size, y + size],
    [x, y + size],
    [x, y],
  ];
  return { country: COUNTRY, polygons: [[ring]], labelAnchor: [x, y] };
}

describe('getGroupBounds', () => {
  it('holds every member of some size', () => {
    expect(getGroupBounds([makeSquare(0, 0, 100), makeSquare(200, 50, 40)])).toEqual({
      minX: 0,
      minY: 0,
      maxX: 240,
      maxY: 100,
    });
  });

  it('leaves out tiny members far away', () => {
    expect(getGroupBounds([makeSquare(0, 0, 100), makeSquare(900, 900, 5)]).maxX).toBe(100);
    expect(getGroupBounds([makeSquare(900, 900, 5)]).minX).toBe(900);
  });
});
