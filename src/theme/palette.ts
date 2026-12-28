import type { Country } from '../data/types';
import type { CountryFill } from './fill';

const POLITICAL_FILLS = [
  '#c7d2ac',
  '#f1c494',
  '#a9c4b4',
  '#e1dcd7',
  '#a3b084',
  '#d9b59c',
  '#e6dcae',
];

export function politicalFill(country: Country): CountryFill {
  const color = POLITICAL_FILLS[(country.mapColor - 1) % POLITICAL_FILLS.length];
  return { color, pattern: 'solid' };
}
