import type { Country } from './types';

export function getDisplayName({ name, nameLong }: Country): string {
  return name.includes('.') ? nameLong : name;
}

export function getContinentName({ continent }: Country): string {
  return continent.replace(/ \(.*\)$/, '');
}
