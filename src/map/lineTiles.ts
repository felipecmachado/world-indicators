import type { Position } from 'geojson';
import type { Bounds } from './viewState';

export interface MapLine {
  points: Position[];
  rank: number;
}

export interface LineTile {
  bounds: Bounds;
  lines: MapLine[];
}

const TILE_SIZE = 540;

function tileKeyOf([x, y]: Position): string {
  return `${Math.floor(x / TILE_SIZE)}:${Math.floor(y / TILE_SIZE)}`;
}

function cutByTile(points: Position[]): Position[][] {
  const pieces: Position[][] = [];
  let piece = [points[0]];
  let key = tileKeyOf(points[0]);
  for (let i = 1; i < points.length; i++) {
    piece.push(points[i]);
    const nextKey = tileKeyOf(points[i]);
    if (nextKey === key || i === points.length - 1) continue;
    pieces.push(piece);
    piece = [points[i]];
    key = nextKey;
  }
  return [...pieces, piece];
}

function boundsOf(lines: MapLine[]): Bounds {
  const bounds: Bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const { points } of lines) {
    for (const [x, y] of points) {
      bounds.minX = Math.min(bounds.minX, x);
      bounds.minY = Math.min(bounds.minY, y);
      bounds.maxX = Math.max(bounds.maxX, x);
      bounds.maxY = Math.max(bounds.maxY, y);
    }
  }
  return bounds;
}

export function buildLineTiles(lines: MapLine[]): LineTile[] {
  const tiles = new Map<string, MapLine[]>();
  for (const { points, rank } of lines) {
    for (const piece of cutByTile(points)) {
      const key = tileKeyOf(piece[0]);
      const tile = tiles.get(key) ?? [];
      tiles.set(key, tile);
      tile.push({ points: piece, rank });
    }
  }
  return [...tiles.values()].map((tile) => ({ bounds: boundsOf(tile), lines: tile }));
}

export function buildSingleTile(lines: MapLine[]): LineTile[] {
  return [{ bounds: boundsOf(lines), lines }];
}
