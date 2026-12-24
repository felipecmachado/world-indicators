import { rgb } from 'd3-color';

export type Rgba = [number, number, number, number];

export function parseColor(cssColor: string, opacity = 1): Rgba {
  const { r, g, b, opacity: alpha } = rgb(cssColor);
  if (Number.isNaN(r)) throw new Error(`Unknown colour: ${cssColor}`);
  return [Math.round(r), Math.round(g), Math.round(b), Math.round(alpha * opacity * 255)];
}
