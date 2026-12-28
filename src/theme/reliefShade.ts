import { rgb } from 'd3-color';

export const SHADOW_STRENGTH = 0.26;
export const LIGHT_STRENGTH = 0.22;
export const LIGHT_COLOR = '#ffffff';

export function shadeColor(color: string, relief: number): string {
  const { r, g, b } = rgb(color);
  const light = rgb(LIGHT_COLOR);
  const shadow = 1 - SHADOW_STRENGTH * Math.max(-relief, 0);
  const glow = LIGHT_STRENGTH * Math.max(relief, 0);
  const shade = (channel: number, lit: number) => (channel + (lit - channel) * glow) * shadow;
  return rgb(shade(r, light.r), shade(g, light.g), shade(b, light.b)).formatRgb();
}
