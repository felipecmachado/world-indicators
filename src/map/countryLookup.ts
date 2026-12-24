import type { CountryShape } from './mapGeometry';
import { chordThrough, type Point, type Ring } from './polygonGeometry';

export type FindCountry = (point: Point) => CountryShape | null;

interface PolygonBounds {
  shape: CountryShape;
  rings: Ring[];
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boundsOf(shape: CountryShape, rings: Ring[]): PolygonBounds {
  const bounds: PolygonBounds = {
    shape,
    rings,
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
  };
  for (const [x, y] of rings[0]) {
    bounds.minX = Math.min(bounds.minX, x);
    bounds.minY = Math.min(bounds.minY, y);
    bounds.maxX = Math.max(bounds.maxX, x);
    bounds.maxY = Math.max(bounds.maxY, y);
  }
  return bounds;
}

export function createCountryLookup(shapes: CountryShape[]): FindCountry {
  const polygons = shapes.flatMap((shape) => shape.polygons.map((rings) => boundsOf(shape, rings)));
  return ([x, y]) =>
    polygons.find(
      ({ rings, minX, minY, maxX, maxY }) =>
        x >= minX && x <= maxX && y >= minY && y <= maxY && chordThrough(rings, [x, y], 0),
    )?.shape ?? null;
}
