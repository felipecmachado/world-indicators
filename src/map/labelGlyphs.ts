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

const HALF_CAPITAL_EM = 0.35;

export function layOutGlyphs(
  text: string,
  { widthEm, centersEm }: GlyphMetrics,
  { x, y, angleDegrees, fontSize, letterSpacing }: LabelPlacement,
  middleAboveBaselineEm: number,
): LabelGlyph[] {
  const angle = (angleDegrees * Math.PI) / 180;
  const characters = [...text];
  const span = widthEm * fontSize + (characters.length - 1) * letterSpacing;
  const drop = (HALF_CAPITAL_EM - middleAboveBaselineEm) * fontSize;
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
