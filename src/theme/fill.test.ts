import { describe, expect, it } from 'vitest';
import { dimFill, getContrast, getStripeColor, LABEL_INK, pickReadable, toCssBackground } from './fill';

describe('pickReadable', () => {
  it.each(['#363f25', '#5b6a3e', '#1d5a47', '#a34a33'])('puts light text on %s', (fill) => {
    expect(pickReadable(fill)).toBe(LABEL_INK.light);
  });

  it.each(['#569379', '#83935e', '#abb988', '#e6ead3', '#a5cbab', '#e1dcd7', '#f4c8a6', '#d9906c'])(
    'keeps the ink on %s',
    (fill) => {
      expect(pickReadable(fill)).toBe(LABEL_INK.ink);
    },
  );
});

describe('getContrast', () => {
  it('follows the WCAG ratio', () => {
    expect(getContrast('#000', '#fff')).toBeCloseTo(21);
    expect(getContrast('#fff', '#fff')).toBe(1);
  });
});

describe('dimFill', () => {
  it('brings fills closer together and keeps their pattern', () => {
    const dark = dimFill({ color: '#1d5a47', pattern: 'estimate' });
    const pale = dimFill({ color: '#e6ead3', pattern: 'estimate' });
    expect(dark).toMatchObject({ pattern: 'estimate', isDimmed: true });
    expect(getContrast(dark.color, pale.color)).toBeLessThan(getContrast('#1d5a47', '#e6ead3') / 2);
  });

  it('dims the stripes with the fill', () => {
    const { color, stripe } = dimFill({ color: '#1d5a47', pattern: 'solid' });
    expect(stripe).toBe(color);
  });
});

describe('hatching', () => {
  it('leaves a measured fill plain', () => {
    expect(getStripeColor({ color: '#1d5a47', pattern: 'solid' })).toBe('#1d5a47');
    expect(toCssBackground({ color: '#1d5a47', pattern: 'solid' })).toBe('#1d5a47');
  });

  it('draws light stripes on dark fills and dark stripes on pale ones', () => {
    const stripeContrast = (color: string) =>
      getContrast(getStripeColor({ color, pattern: 'estimate' }), LABEL_INK.light);
    expect(stripeContrast('#1d5a47')).toBeLessThan(getContrast('#1d5a47', LABEL_INK.light));
    expect(stripeContrast('#e6ead3')).toBeGreaterThan(getContrast('#e6ead3', LABEL_INK.light));
  });
});
