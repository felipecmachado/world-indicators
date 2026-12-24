import { describe, expect, it } from 'vitest';
import { layOutGlyphs } from './labelGlyphs';

const metrics = { widthEm: 3, centersEm: [0.5, 1.25, 2.25] };
const placement = { x: 100, y: 50, angleDegrees: 0, fontSize: 10, letterSpacing: 4 };

describe('layOutGlyphs', () => {
  it('spreads the characters around the centre of the label', () => {
    const glyphs = layOutGlyphs('ABC', metrics, placement, 0.35);
    expect(glyphs.map(({ position }) => position[0])).toEqual([86, 97.5, 111.5]);
    expect(glyphs.map(({ position }) => position[1])).toEqual([50, 50, 50]);
  });

  it('follows a tilted axis', () => {
    const [first, , last] = layOutGlyphs('ABC', metrics, { ...placement, angleDegrees: 90 }, 0.35);
    expect(first.position[0]).toBeCloseTo(100);
    expect(first.position[1]).toBeCloseTo(36);
    expect(last.position[1]).toBeCloseTo(61.5);
  });

  it('moves the glyph boxes so that the capitals are centred', () => {
    const [glyph] = layOutGlyphs('ABC', metrics, placement, 0.25);
    expect(glyph.position[1]).toBeCloseTo(51);
  });

  it('leaves spaces out but keeps their room', () => {
    const glyphs = layOutGlyphs('A C', metrics, placement, 0.35);
    expect(glyphs.map(({ character }) => character)).toEqual(['A', 'C']);
    expect(glyphs[1].position[0]).toBeCloseTo(111.5);
  });
});
