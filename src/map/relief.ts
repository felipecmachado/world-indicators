import { fetchBitmap } from './bitmap';
import { WORLD_WIDTH } from './projection';

export interface ReliefImage {
  data: ImageBitmap | ImageData;
  format: 'r8unorm';
}

const LARGE_FILE = 'relief.png';
const SMALL_FILE = 'relief-small.png';
const NEUTRAL = 128;
const SHARP_MAGNIFICATION = 1;
const BLURRED_MAGNIFICATION = 2.5;

let request: Promise<ReliefImage | null> | null = null;

async function fetchRelief(): Promise<ReliefImage | null> {
  const isTouchScreen = window.matchMedia('(pointer: coarse)').matches;
  const file = isTouchScreen ? SMALL_FILE : LARGE_FILE;
  const data = await fetchBitmap(file);
  return data && { data, format: 'r8unorm' };
}

export function loadRelief(): Promise<ReliefImage | null> {
  request ??= fetchRelief();
  return request;
}

export function createFlatRelief(): ReliefImage {
  const pixel = new Uint8ClampedArray([NEUTRAL, NEUTRAL, NEUTRAL, 255]);
  return { data: new ImageData(pixel, 1, 1), format: 'r8unorm' };
}

export function getReliefShare(scale: number, imageWidth: number): number {
  const magnification = (scale * WORLD_WIDTH) / imageWidth;
  const blur =
    (magnification - SHARP_MAGNIFICATION) / (BLURRED_MAGNIFICATION - SHARP_MAGNIFICATION);
  return 1 - Math.min(1, Math.max(0, blur));
}
