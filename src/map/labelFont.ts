import { measureGlyphs, type GlyphMetrics } from './labelGlyphs';

export interface LabelFont {
  capitalDropEm: number;
  measure: (text: string) => GlyphMetrics;
}

const LICENSED_FAMILY = 'Figo Shiftz';
const LICENSED_FILES = import.meta.glob<string>('../theme/licensed-fonts/figo-shiftz.woff2', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const LABEL_FONT_FAMILY = `"${LICENSED_FAMILY}", Newsreader, serif`;
export const LABEL_FONT_WEIGHT = 400;

const MEASURED_SIZE = 100;
const LABEL_FONT = `${LABEL_FONT_WEIGHT} ${MEASURED_SIZE}px ${LABEL_FONT_FAMILY}`;

async function addLicensedFont(): Promise<void> {
  for (const url of Object.values(LICENSED_FILES)) {
    const face = new FontFace(LICENSED_FAMILY, `url("${url}")`, { weight: `${LABEL_FONT_WEIGHT}` });
    document.fonts.add(await face.load());
  }
}

export async function loadLabelFont(): Promise<LabelFont> {
  await addLicensedFont().catch(() => undefined);
  await document.fonts.load(LABEL_FONT).catch(() => []);
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = LABEL_FONT;
  const widthOf = (text: string) => context.measureText(text).width / MEASURED_SIZE;
  const inkStartOf = (character: string) =>
    -context.measureText(character).actualBoundingBoxLeft / MEASURED_SIZE;
  const { actualBoundingBoxAscent, fontBoundingBoxAscent, fontBoundingBoxDescent } =
    context.measureText('H');

  return {
    capitalDropEm:
      (actualBoundingBoxAscent - fontBoundingBoxAscent + fontBoundingBoxDescent) / 2 / MEASURED_SIZE,
    measure: (text) => measureGlyphs(text, { widthOf, inkStartOf }),
  };
}
