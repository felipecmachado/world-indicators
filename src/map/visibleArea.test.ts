import { describe, expect, it } from 'vitest';
import { makeCountries } from '../indicators/placeFixtures';
import type { CountryShape } from './mapGeometry';
import { getCentralBounds, getGroupBounds, getMainlandBounds, getTopCenter } from './visibleArea';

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

describe('getCentralBounds', () => {
  it('leaves out a detached part that the mainland bounds keep', () => {
    const mainland = makeSquare(500, 300, 100);
    const detached = makeSquare(0, 0, 60);
    const shape = { ...mainland, polygons: [...mainland.polygons, ...detached.polygons] };
    expect(getMainlandBounds(shape).minX).toBe(0);
    expect(getCentralBounds(shape)).toEqual({ minX: 500, minY: 300, maxX: 600, maxY: 400 });
  });
});

describe('getTopCenter', () => {
  it('is over the middle of the mainland, whatever is detached from it', () => {
    const mainland = makeSquare(500, 300, 100);
    const detached = makeSquare(0, 0, 60);
    const shape = { ...mainland, polygons: [...mainland.polygons, ...detached.polygons] };
    expect(getTopCenter(shape)).toEqual([550, 300]);
  });

  it('is over the islands close to the coast, and not over those far away', () => {
    const mainland = makeSquare(500, 300, 100);
    const near = makeSquare(540, 260, 30);
    const far = makeSquare(540, 100, 30);
    const shape = { ...mainland, polygons: [mainland, near, far].flatMap((part) => part.polygons) };
    expect(getTopCenter(shape)).toEqual([550, 260]);
  });
});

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
