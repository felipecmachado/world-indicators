import { describe, expect, it } from 'vitest';
import { getBandIndex, getBands, getScalePosition, getTicks } from './bands';
import { getBandColors } from './colors';
import { makeIndicator, makeTrend, TREND_SCALE } from './fixtures';
import type { DivergingScale } from './types';

const SEVEN_BAD_LAST = ['#2e5a07', '#5d8d40', '#96bf82', '#d8d2c4', '#f0acb1', '#da6a78', '#a73449'];
const FIVE_BAD_LAST = ['#2e5a07', '#5d8d40', '#d8d2c4', '#da6a78', '#a73449'];
const FIVE_BANDS: DivergingScale = {
  ...TREND_SCALE,
  thresholds: [-3, -1, 1, 3],
  captions: { low: 'Shrinking', high: 'Growing' },
  goodDirection: 'down',
};

describe('getBandIndex', () => {
  it.each([
    [2.99, 0],
    [3, 1],
    [4.99, 1],
    [5, 2],
    [19.99, 4],
    [20, 5],
    [90, 5],
  ])('puts %d in band %d', (value, band) => {
    expect(getBandIndex(value, [3, 5, 8, 12, 20])).toBe(band);
  });

  it('starts the band above on a negative threshold', () => {
    expect(getBandIndex(-2, TREND_SCALE.thresholds)).toBe(1);
    expect(getBandIndex(-0.25, TREND_SCALE.thresholds)).toBe(3);
  });
});

describe('getBandColors', () => {
  it('puts teal on the low side when down is good', () => {
    expect(getBandColors(TREND_SCALE)).toEqual(SEVEN_BAD_LAST);
    expect(getBandColors(FIVE_BANDS)).toEqual(FIVE_BAD_LAST);
  });

  it('puts teal on the high side when up is good', () => {
    const sevenUp: DivergingScale = { ...FIVE_BANDS, ...TREND_SCALE, type: 'diverging', goodDirection: 'up' };
    expect(getBandColors(sevenUp)).toEqual(SEVEN_BAD_LAST.toReversed());
    expect(getBandColors({ ...FIVE_BANDS, goodDirection: 'up' })).toEqual(FIVE_BAD_LAST.toReversed());
  });

  it('rejects a scale without a matching palette', () => {
    expect(() => getBandColors({ ...FIVE_BANDS, thresholds: [0] })).toThrow('2 bands');
  });
});

describe('getScalePosition', () => {
  it('interpolates inside an interior band', () => {
    expect(getScalePosition(5, [2, 4, 6])).toBeCloseTo(2.5 / 4);
    expect(getScalePosition(4, [2, 4, 6])).toBeCloseTo(2 / 4);
  });

  it('uses the centre of the open-ended bands', () => {
    expect(getScalePosition(-100, [2, 4, 6])).toBeCloseTo(0.5 / 4);
    expect(getScalePosition(6, [2, 4, 6])).toBeCloseTo(3.5 / 4);
    expect(getScalePosition(100, [2, 4, 6])).toBeCloseTo(3.5 / 4);
  });
});

describe('labels', () => {
  it('describes the ranges of a level and a trend', () => {
    expect(getBands(makeIndicator()).map((band) => band.rangeLabel)).toEqual([
      'below 3',
      '3 to 5',
      '5 to 8',
      '8 to 12',
      '12 to 20',
      '20 or more',
    ]);
    expect(getBands(makeTrend()).map((band) => band.rangeLabel)).toEqual([
      'below −2',
      '−2 to −1',
      '−1 to −0.25',
      '−0.25 to +0.25',
      '+0.25 to +1',
      '+1 to +2',
      '+2 or more',
    ]);
  });

  it('places ticks on the edges between bands', () => {
    expect(getTicks(makeTrend())[0]).toEqual({ value: -2, label: '−2', position: 1 / 7 });
  });
});
