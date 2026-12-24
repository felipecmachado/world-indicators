import { describe, expect, it } from 'vitest';
import { COMPARED_COLORS } from '../theme/comparedColors';
import {
  addToSlots,
  isFull,
  listCompared,
  MAX_COMPARED,
  removeFromSlots,
  toSlots,
} from './comparison';

const FULL = ['BRA', 'ARG', 'MEX', 'CHL', 'PER', 'BOL', 'URY', 'PRY', 'COL', 'ECU'];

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

  it('have a colour of their own in every slot', () => {
    expect(new Set(COMPARED_COLORS).size).toBe(MAX_COMPARED);
  });

  it('stop at ten', () => {
    expect(isFull(FULL)).toBe(true);
    expect(isFull([null, ...FULL.slice(1)])).toBe(false);
    expect(addToSlots(FULL, 'VEN')).toEqual(FULL);
    expect(toSlots(['BRA', 'BRA', ...FULL, 'VEN'])).toEqual(FULL);
  });
});
