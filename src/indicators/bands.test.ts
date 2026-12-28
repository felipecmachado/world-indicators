import { lab } from 'd3-color';
import { describe, expect, it } from 'vitest';
import { getMessages, type Messages } from '../i18n/messages';
import { getContrast, LABEL_INK, pickReadable } from '../theme/fill';
import { getBandIndex, getBands, getScalePosition, getTicks } from './bands';
import { getBandColors } from './colors';
import { makeLevel, makeTrend, TREND_SCALE } from './fixtures';
import type { DivergingScale, IndicatorLens } from './types';
import { describeBandRange } from './wording';

const SEVEN_BAD_LAST = ['#1d5a47', '#569379', '#a5cbab', '#e1dcd7', '#f4c8a6', '#d9906c', '#a34a33'];
const FIVE_BAD_LAST = ['#1d5a47', '#569379', '#e1dcd7', '#d9906c', '#a34a33'];
const FIVE_BANDS: DivergingScale = {
  ...TREND_SCALE,
  thresholds: [-3, -1, 1, 3],
  goodDirection: 'down',
};

const EN = getMessages('en');

function getRanges(messages: Messages, lens: IndicatorLens): string[] {
  return getBands(lens.scale).map(({ from, to }) =>
    describeBandRange(messages, lens, from, to),
  );
}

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

describe.each([[[1, 2, 3]], [[1, 2, 3, 4]]])('the green statuses with thresholds %j', (thresholds) => {
  const colors = getBandColors({ type: 'status', ramp: 'green', thresholds });
  const greens = colors.slice(0, -1);
  const neutral = colors.at(-1)!;
  const lightness = greens.map((color) => lab(color).l);

  it('grow lighter in even steps', () => {
    const steps = lightness.slice(1).map((value, index) => value - lightness[index]);
    expect(Math.min(...steps)).toBeGreaterThan(12);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(5);
  });

  it('keep the names readable on the dark steps', () => {
    for (const color of greens.slice(0, 2)) {
      expect(pickReadable(color)).toBe(LABEL_INK.light);
      expect(getContrast(LABEL_INK.light, color)).toBeGreaterThan(4.5);
    }
  });

  it('end in a sand neutral, lighter than every green', () => {
    const { a, b, l } = lab(neutral);
    expect(a).toBeGreaterThan(-3);
    expect(b).toBeGreaterThan(10);
    expect(l).toBeGreaterThan(Math.max(...lightness));
    expect(getContrast(LABEL_INK.ink, neutral)).toBeGreaterThan(4.5);
  });

  it('share no colour with a verdict', () => {
    const verdicts = [...SEVEN_BAD_LAST, ...FIVE_BAD_LAST];
    expect(colors.filter((color) => verdicts.includes(color))).toEqual([]);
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

  it('takes no side when no direction is good', () => {
    expect(getBandColors({ ...TREND_SCALE, goodDirection: null })).toEqual([
      '#2f527d',
      '#6d92c1',
      '#b3cbe8',
      '#e1dcd7',
      '#efd08a',
      '#c79b45',
      '#7d5c1c',
    ]);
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
    expect(getRanges(EN, makeLevel())).toEqual([
      'below 3',
      '3 to 5',
      '5 to 8',
      '8 to 12',
      '12 to 20',
      '20 or more',
    ]);
    expect(getRanges(EN, makeTrend())).toEqual([
      'a fall of 2 points or more',
      'a fall of 1 to 2 points',
      'a fall of 0.25 to 1 point',
      'less than 0.25 points either way',
      'a rise of 0.25 to 1 point',
      'a rise of 1 to 2 points',
      'a rise of 2 points or more',
    ]);
  });

  it('describes the ranges in the other languages', () => {
    const money = makeLevel({
      valueStyle: 'money',
      scale: { type: 'sequential', thresholds: [1500, 4000, 10000, 25000, 50000] },
    });
    const pick = (ranges: string[]) =>
      [ranges[0], ranges[1], ranges[5]].map((range) => range.replaceAll('\u00a0', ' '));
    expect(pick(getRanges(getMessages('pt-BR'), money))).toEqual([
      'abaixo de US$ 1.500',
      'US$ 1.500 a US$ 4.000',
      'US$ 50.000 ou mais',
    ]);
    expect(pick(getRanges(getMessages('es'), money))).toEqual([
      'por debajo de US$ 1500',
      'de US$ 1500 a US$ 4000',
      'US$ 50.000 o más',
    ]);
  });

  it('places ticks on the edges between bands', () => {
    expect(getTicks(TREND_SCALE)[0]).toEqual({ value: -2, position: 1 / 7 });
  });
});
