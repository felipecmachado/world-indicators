import { describe, expect, it } from 'vitest';
import { parseColor } from './color';

describe('parseColor', () => {
  it('reads hex, rgb and named colours', () => {
    expect(parseColor('#cdab66')).toEqual([205, 171, 102, 255]);
    expect(parseColor('rgba(255, 246, 220, 0.2)')).toEqual([255, 246, 220, 51]);
    expect(parseColor('white')).toEqual([255, 255, 255, 255]);
  });

  it('multiplies the opacity', () => {
    expect(parseColor('#000', 0.4)).toEqual([0, 0, 0, 102]);
  });

  it('rejects what is not a colour', () => {
    expect(() => parseColor('not-a-colour')).toThrow('not-a-colour');
  });
});
