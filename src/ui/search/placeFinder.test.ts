import { describe, expect, it } from 'vitest';
import { placeFinder } from './placeFinder';

const field = { top: 26, left: 260, width: 310, height: 36 };

describe('placeFinder', () => {
  it('opens under the field, in the middle of the bar', () => {
    const bar = { top: 18, left: 18, width: 1564, height: 52 };
    expect(placeFinder(field, bar, 1062, 1600)).toEqual({ top: 76, left: 269 });
  });

  it('stays inside the screen when a panel makes the bar narrow', () => {
    const bar = { top: 18, left: 18, width: 848, height: 52 };
    expect(placeFinder(field, bar, 1062, 1280).left).toBe(18);
  });
});
