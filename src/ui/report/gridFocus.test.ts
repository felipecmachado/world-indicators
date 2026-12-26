import { describe, expect, it } from 'vitest';
import { getNextSpot } from './gridFocus';

describe('getNextSpot', () => {
  it.each([
    ['ArrowDown', { row: 2, column: 1 }],
    ['ArrowUp', { row: 0, column: 1 }],
    ['ArrowLeft', { row: 1, column: 0 }],
    ['ArrowRight', { row: 1, column: 2 }],
    ['Home', { row: 0, column: 1 }],
    ['End', { row: 4, column: 1 }],
    ['a', null],
  ])('moves with %s', (key, spot) => {
    expect(getNextSpot(key, { row: 1, column: 1 }, 5, 3)).toEqual(spot);
  });

  it('stays inside the table', () => {
    expect(getNextSpot('ArrowUp', { row: 0, column: 0 }, 5, 3)).toEqual({ row: 0, column: 0 });
    expect(getNextSpot('ArrowDown', { row: 4, column: 2 }, 5, 3)).toEqual({ row: 4, column: 2 });
    expect(getNextSpot('ArrowRight', { row: 4, column: 2 }, 5, 3)).toEqual({ row: 4, column: 2 });
  });
});
