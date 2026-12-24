import type { Country } from '../data/types';
import type { CountryFill } from './fill';

const POLITICAL_FILLS = [
  '#cdab66',
  '#c4917f',
  '#a5b087',
  '#83a294',
  '#dcc99c',
  '#ab8f9c',
  '#b3a46a',
];

export function politicalFill(country: Country): CountryFill {
  const color = POLITICAL_FILLS[(country.mapColor - 1) % POLITICAL_FILLS.length];
  return { color, pattern: 'solid' };
}
