import { fetchBitmap } from './bitmap';
import { COAST_MARGIN, WORLD_WIDTH } from './projection';

export type ImageBounds = [left: number, bottom: number, right: number, top: number];

let request: Promise<ImageBitmap | null> | null = null;

export function loadCoast(): Promise<ImageBitmap | null> {
  request ??= fetchBitmap('coast.png');
  return request;
}

export function getCoastBounds(worldHeight: number): ImageBounds {
  return [-COAST_MARGIN, worldHeight + COAST_MARGIN, WORLD_WIDTH + COAST_MARGIN, -COAST_MARGIN];
}
