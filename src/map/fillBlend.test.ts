import { describe, expect, it } from 'vitest';
import { createFillBlend, getNearestFill, moveFill, restFill } from './fillBlend';
import type { GetFill } from './mapLayers';

const makeFill = (color: string): GetFill => () => ({ color, pattern: 'solid' });
const [FIRST, SECOND, THIRD] = ['#111111', '#222222', '#333333'].map(makeFill);

describe('moveFill', () => {
  it('replaces only the colours that do not show when it reaches the next year', () => {
    const start = moveFill(createFillBlend(FIRST), { from: FIRST, to: SECOND, share: 0.5 });
    expect(start).toEqual({ fills: [FIRST, SECOND], share: 0.5 });
    const next = moveFill(start, { from: SECOND, to: THIRD, share: 0.25 });
    expect(next).toEqual({ fills: [THIRD, SECOND], share: 0.75 });
  });

  it('goes back over the same year without a swap', () => {
    const later = moveFill(createFillBlend(SECOND), { from: SECOND, to: THIRD, share: 0 });
    const back = moveFill(later, { from: FIRST, to: SECOND, share: 0.75 });
    expect(back).toEqual({ fills: [SECOND, FIRST], share: 0.25 });
  });
});

describe('restFill', () => {
  it('keeps the colours in the place that shows them', () => {
    const moved = moveFill(createFillBlend(FIRST), { from: FIRST, to: SECOND, share: 1 });
    expect(restFill(moved, SECOND)).toEqual({ fills: [FIRST, SECOND], share: 1 });
    expect(restFill(createFillBlend(FIRST), THIRD).fills[0]).toBe(THIRD);
  });
});

describe('getNearestFill', () => {
  it('changes half way', () => {
    const at = (share: number) =>
      getNearestFill(moveFill(createFillBlend(FIRST), { from: FIRST, to: SECOND, share }));
    expect(at(0.49)).toBe(FIRST);
    expect(at(0.5)).toBe(SECOND);
  });
});
