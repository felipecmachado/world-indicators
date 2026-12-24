import type { CountryGlyph } from './labelGlyphs';

const MIN_SCREEN_FONT_SIZE = 7;
const MAX_SCREEN_FONT_SIZE = 130;
const BUCKETS_PER_DOUBLING = 6;

export interface VisibleGlyphs {
  bucket: number;
  regular: CountryGlyph[];
  oversized: CountryGlyph[];
}

export function zoomBucket(screenScale: number): number {
  return Math.floor(Math.log2(screenScale) * BUCKETS_PER_DOUBLING);
}

export function selectVisibleGlyphs(glyphs: CountryGlyph[], bucket: number): VisibleGlyphs {
  const screenScale = 2 ** (bucket / BUCKETS_PER_DOUBLING);
  const minSize = MIN_SCREEN_FONT_SIZE / screenScale;
  const maxSize = MAX_SCREEN_FONT_SIZE / screenScale;
  return {
    bucket,
    regular: glyphs.filter(({ size }) => size >= minSize && size <= maxSize),
    oversized: glyphs.filter(({ size }) => size > maxSize),
  };
}
