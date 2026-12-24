import { describe, expect, it } from 'vitest';
import { buildLineTiles } from './lineTiles';

describe('buildLineTiles', () => {
  it('cuts a line where it enters another tile, without a gap', () => {
    const points = [
      [520, 10],
      [530, 20],
      [550, 30],
      [560, 40],
    ];
    const tiles = buildLineTiles([{ points, rank: 2 }]);
    expect(tiles).toHaveLength(2);
    expect(tiles[0].lines[0].points).toEqual(points.slice(0, 3));
    expect(tiles[1].lines[0].points).toEqual(points.slice(2));
    expect(tiles[1].lines[0].rank).toBe(2);
    expect(tiles[0].bounds).toEqual({ minX: 520, minY: 10, maxX: 550, maxY: 30 });
  });

  it('keeps lines of the same tile together', () => {
    const line = [
      [10, 10],
      [20, 20],
    ];
    const tiles = buildLineTiles([
      { points: line, rank: 0 },
      { points: line, rank: 1 },
    ]);
    expect(tiles).toHaveLength(1);
    expect(tiles[0].lines).toHaveLength(2);
  });
});
