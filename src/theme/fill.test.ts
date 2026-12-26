import { describe, expect, it } from 'vitest';
import { dimFill, getContrast, getStripeColor, LABEL_INK, pickReadable, toCssBackground } from './fill';

describe('pickReadable', () => {
  it.each(['#573413', '#835624', '#2e5a07', '#a73449', '#5d8d40'])('puts light text on %s', (fill) => {
    expect(pickReadable(fill)).toBe(LABEL_INK.light);
  });

  it.each(['#a97a3c', '#c79f5e', '#ecdcb8', '#96bf82', '#d8d2c4', '#f0acb1', '#da6a78'])(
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
    const dark = dimFill({ color: '#2e5a07', pattern: 'estimate' });
    const pale = dimFill({ color: '#ecdcb8', pattern: 'estimate' });
    expect(dark).toMatchObject({ pattern: 'estimate', isDimmed: true });
    expect(getContrast(dark.color, pale.color)).toBeLessThan(getContrast('#2e5a07', '#ecdcb8') / 2);
  });

  it('dims the stripes with the fill', () => {
    const { color, stripe } = dimFill({ color: '#2e5a07', pattern: 'solid' });
    expect(stripe).toBe(color);
  });
});

describe('hatching', () => {
  it('leaves a measured fill plain', () => {
    expect(getStripeColor({ color: '#2e5a07', pattern: 'solid' })).toBe('#2e5a07');
    expect(toCssBackground({ color: '#2e5a07', pattern: 'solid' })).toBe('#2e5a07');
  });

  it('draws light stripes on dark fills and dark stripes on pale ones', () => {
    const stripeContrast = (color: string) =>
      getContrast(getStripeColor({ color, pattern: 'estimate' }), LABEL_INK.light);
    expect(stripeContrast('#2e5a07')).toBeLessThan(getContrast('#2e5a07', LABEL_INK.light));
    expect(stripeContrast('#ecdcb8')).toBeGreaterThan(getContrast('#ecdcb8', LABEL_INK.light));
  });
});
