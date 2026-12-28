import { rgb } from 'd3-color';

export type FillPattern = 'solid' | 'estimate' | 'no-data';

export interface CountryFill {
  color: string;
  pattern: FillPattern;
  stripe?: string;
  isDimmed?: boolean;
}

export interface FillInk {
  ink: string;
  light: string;
}

export const LABEL_INK: FillInk = { ink: '#2b2a21', light: '#fafafa' };
export const HATCH_SPACING = 6;
export const HATCH_STRIPE_WIDTH = 1.6;

const NO_DATA_STRIPE = '#a09f98';
const NO_DATA_STRIPE_STRENGTH = 0.3;
const ESTIMATE_STRIPE_STRENGTH = 0.13;
const DIM_COLOR = '#d3d8d2';
const DIM_STRENGTH = 0.74;

function toLinear(channel: number): number {
  const share = channel / 255;
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
}

function getLuminance(color: string): number {
  const { r, g, b } = rgb(color);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrast(a: string, b: string): number {
  const [darker, lighter] = [getLuminance(a), getLuminance(b)].sort((x, y) => x - y);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickReadable(background: string, { ink, light }: FillInk = LABEL_INK): string {
  return getContrast(light, background) > getContrast(ink, background) ? light : ink;
}

function mix(from: string, to: string, share: number): string {
  const start = rgb(from);
  const end = rgb(to);
  const blend = (a: number, b: number) => Math.round(a + (b - a) * share);
  return rgb(blend(start.r, end.r), blend(start.g, end.g), blend(start.b, end.b)).formatHex();
}

export function getStripeColor({ color, pattern, stripe }: CountryFill): string {
  if (stripe !== undefined) return stripe;
  if (pattern === 'solid') return color;
  if (pattern === 'no-data') return mix(color, NO_DATA_STRIPE, NO_DATA_STRIPE_STRENGTH);
  return mix(color, pickReadable(color), ESTIMATE_STRIPE_STRENGTH);
}

export function dimFill(fill: CountryFill): CountryFill {
  return {
    color: mix(fill.color, DIM_COLOR, DIM_STRENGTH),
    pattern: fill.pattern,
    stripe: mix(getStripeColor(fill), DIM_COLOR, DIM_STRENGTH),
    isDimmed: true,
  };
}

export function toCssBackground(fill: CountryFill): string {
  if (fill.pattern === 'solid') return fill.color;
  const stripe = getStripeColor(fill);
  const gap = HATCH_SPACING - HATCH_STRIPE_WIDTH;
  const angle = fill.pattern === 'estimate' ? -45 : 45;
  return `repeating-linear-gradient(${angle}deg, ${fill.color} 0 ${gap}px, ${stripe} ${gap}px ${HATCH_SPACING}px)`;
}
