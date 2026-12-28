import type { Country } from '../data/types';
import type { LabelPlacement } from './labelFit';
import { translateAlong, type Point } from './polygonGeometry';

export interface LabelGlyph {
  character: string;
  position: Point;
  angleDegrees: number;
  size: number;
}

export interface CountryGlyph extends LabelGlyph {
  country: Country;
}

export interface GlyphMetrics {
  widthEm: number;
  centersEm: number[];
}

export interface GlyphRuler {
  widthOf: (text: string) => number;
  inkStartOf: (character: string) => number;
}

export function measureGlyphs(text: string, { widthOf, inkStartOf }: GlyphRuler): GlyphMetrics {
  const centersEm: number[] = [];
  let widthEm = 0;
  let previous = '';
  for (const character of text) {
    const width = widthOf(character);
    const kerning = previous ? widthOf(previous + character) - widthOf(previous) - width : 0;
    widthEm += Math.min(kerning, 0);
    centersEm.push(widthEm + width / 2 + inkStartOf(character));
    widthEm += width;
    previous = character;
  }
  return { widthEm, centersEm };
}

export function layOutGlyphs(
  text: string,
  { widthEm, centersEm }: GlyphMetrics,
  { x, y, angleDegrees, fontSize, letterSpacing }: LabelPlacement,
  capitalDropEm: number,
): LabelGlyph[] {
  const angle = (angleDegrees * Math.PI) / 180;
  const characters = [...text];
  const span = widthEm * fontSize + (characters.length - 1) * letterSpacing;
  const drop = capitalDropEm * fontSize;
  const middle = translateAlong([x, y], angle + Math.PI / 2, drop);

  return characters
    .map((character, i) => ({
      character,
      position: translateAlong(
        middle,
        angle,
        centersEm[i] * fontSize + i * letterSpacing - span / 2,
      ),
      angleDegrees,
      size: fontSize,
    }))
    .filter(({ character }) => character.trim());
}
