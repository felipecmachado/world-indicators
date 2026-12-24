import { describe, expect, it } from 'vitest';
import { addToSlots, isFull, listCompared, removeFromSlots, toSlots } from './comparison';

const FULL = ['BRA', 'ARG', 'MEX', 'CHL'];

describe('compared countries', () => {
  it('keep their slot when another one leaves', () => {
    const slots = removeFromSlots(['BRA', 'ARG', 'MEX'], 'BRA');
    expect(slots).toEqual([null, 'ARG', 'MEX']);
    expect(listCompared(slots)).toEqual(['ARG', 'MEX']);
  });

  it('fill the first free slot', () => {
    expect(addToSlots([null, 'ARG'], 'CHL')).toEqual(['CHL', 'ARG']);
    expect(addToSlots(['BRA'], 'CHL')).toEqual(['BRA', 'CHL']);
    expect(addToSlots(['BRA'], 'BRA')).toEqual(['BRA']);
  });

  it('stop at four', () => {
    expect(isFull(FULL)).toBe(true);
    expect(isFull([null, ...FULL.slice(1)])).toBe(false);
    expect(addToSlots(FULL, 'PER')).toEqual(FULL);
    expect(toSlots(['BRA', 'BRA', ...FULL, 'PER'])).toEqual(FULL);
  });
});
