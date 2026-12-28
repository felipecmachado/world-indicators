import { describe, expect, it } from 'vitest';
import { getNextIndex } from './listFocus';

describe('getNextIndex', () => {
  it.each([
    ['ArrowDown', 0, 1],
    ['ArrowDown', 2, 0],
    ['ArrowUp', 1, 0],
    ['ArrowUp', 0, 2],
    ['ArrowUp', -1, 2],
    ['ArrowDown', -1, 0],
    ['Home', 2, 0],
    ['End', 0, 2],
  ])('moves with %s from %i to %i', (key, from, to) => {
    expect(getNextIndex(key, from, 3)).toBe(to);
  });

  it('ignores the other keys', () => {
    expect(getNextIndex('a', 0, 3)).toBeNull();
  });
});
