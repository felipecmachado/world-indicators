import { getMapLabel } from '../data/displayName';
import type { Country } from '../data/types';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { fitLabel } from './labelFit';
import type { LabelFont } from './labelFont';
import { layOutGlyphs, type CountryGlyph } from './labelGlyphs';
import type { CountryShape, MapGeometry } from './mapGeometry';
import { ringArea, type Ring } from './polygonGeometry';
import { WORLD_WIDTH } from './projection';

const MAX_FONT_SIZE = WORLD_WIDTH * 0.0165;

function getLabelText(language: Language, country: Country): string {
  return getMapLabel(language, country).toLocaleUpperCase(language);
}

function largestPolygon(polygons: Ring[][]): Ring[] | null {
  let largest: Ring[] | null = null;
  let largestArea = 0;
  for (const rings of polygons) {
    const area = ringArea(rings[0]);
    if (area > largestArea) {
      largest = rings;
      largestArea = area;
    }
  }
  return largest;
}

function createLabel(
  { country, polygons, labelAnchor }: CountryShape,
  font: LabelFont,
  language: Language,
): CountryGlyph[] {
  const rings = largestPolygon(polygons);
  if (!rings) return [];
  const text = getLabelText(language, country);
  const metrics = font.measure(text);
  const placement = fitLabel({
    rings,
    fallbackAnchor: labelAnchor,
    text: { widthEm: metrics.widthEm, letterCount: text.length },
    maxFontSize: MAX_FONT_SIZE,
  });
  if (!placement) return [];
  return layOutGlyphs(text, metrics, placement, font.middleAboveBaselineEm).map((glyph) => ({
    ...glyph,
    country,
  }));
}

export function buildMapLabels({ shapes, font }: MapGeometry, language: Language): CountryGlyph[] {
  return shapes.flatMap((shape) => createLabel(shape, font, language));
}

export function listLabelCharacters(shapes: readonly CountryShape[]): string[] {
  const texts = shapes.flatMap(({ country }) =>
    LANGUAGE_OPTIONS.map(({ language }) => getLabelText(language, country)),
  );
  return [...new Set(texts.join(''))].filter((character) => character.trim());
}
