import { describe, expect, it } from 'vitest';
import { FLAG_GAP, FLAG_SWATCH_SIZE, placeFlags } from './flagLayout';

describe('placeFlags', () => {
  it('puts a flag over its mark when there is room', () => {
    const flags = [
      { x: 100, width: 80 },
      { x: 400, width: 80 },
    ];
    const half = FLAG_SWATCH_SIZE / 2;
    expect(placeFlags(flags, 1000)).toEqual([100 - half, 400 - half]);
  });

  it('never lets a flag cover another one or leave the strip', () => {
    const flags = [0, 300, 302, 304, 398].map((x) => ({ x, width: 60 }));
    const lefts = placeFlags(flags, 400) ?? [];
    expect(lefts).toHaveLength(5);
    expect(lefts[0]).toBeGreaterThanOrEqual(0);
    expect(lefts[4] + 60).toBeLessThanOrEqual(400);
    lefts.slice(1).forEach((left, index) => {
      expect(left - lefts[index]).toBeGreaterThanOrEqual(60 + FLAG_GAP);
    });
  });

  it('gives no place when the flags do not fit in one row', () => {
    expect(placeFlags([0, 10, 20].map((x) => ({ x, width: 100 })), 320)).toBeNull();
  });
});
