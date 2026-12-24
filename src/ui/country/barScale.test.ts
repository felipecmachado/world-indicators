import { expect, it } from 'vitest';
import { createBarScale } from './barScale';

it('draws falls to the left of zero and rises to the right', () => {
  const { zeroPercent, place } = createBarScale([-3, 1]);
  expect(zeroPercent).toBeCloseTo(74.5);
  expect(place(-3).leftPercent).toBeCloseTo(1);
  expect(place(-3).widthPercent).toBeCloseTo(73.5);
  expect(place(1)).toEqual({ leftPercent: zeroPercent, widthPercent: 99 - zeroPercent });
});

it('starts levels at the left edge', () => {
  const { zeroPercent, place } = createBarScale([5, 10]);
  expect(zeroPercent).toBe(1);
  expect(place(10).widthPercent).toBeCloseTo(98);
  expect(place(5).widthPercent).toBeCloseTo(49);
});

it('draws a rise without a base as long as the largest one', () => {
  const { place } = createBarScale([-20, 40, Infinity]);
  expect(place(Infinity)).toEqual(place(40));
});

it('copes with only zeros', () => {
  expect(createBarScale([0]).place(0).widthPercent).toBe(0);
});
