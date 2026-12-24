import type { GlyphMetrics } from './labelGlyphs';

export interface LabelFont {
  middleAboveBaselineEm: number;
  measure: (text: string) => GlyphMetrics;
}

export const LABEL_FONT_FAMILY = 'Cinzel';
export const LABEL_FONT_WEIGHT = 600;

const MEASURED_SIZE = 100;
const LABEL_FONT = `${LABEL_FONT_WEIGHT} ${MEASURED_SIZE}px ${LABEL_FONT_FAMILY}`;

export async function loadLabelFont(): Promise<LabelFont> {
  await document.fonts.load(LABEL_FONT).catch(() => []);
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = LABEL_FONT;
  const widthOf = (text: string) => context.measureText(text).width / MEASURED_SIZE;
  const { fontBoundingBoxAscent, fontBoundingBoxDescent } = context.measureText('A');

  return {
    middleAboveBaselineEm: (fontBoundingBoxAscent - fontBoundingBoxDescent) / 2 / MEASURED_SIZE,
    measure: (text) => {
      const characters = [...text];
      return {
        widthEm: widthOf(text),
        centersEm: characters.map(
          (character, i) => widthOf(characters.slice(0, i + 1).join('')) - widthOf(character) / 2,
        ),
      };
    },
  };
}
