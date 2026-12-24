import type { Language } from '../i18n/languages';
import type { Country } from './types';

export function getDisplayName(language: Language, { name, nameLong, names }: Country): string {
  if (language !== 'en') return names?.[language] ?? nameLong;
  return name.includes('.') ? nameLong : name;
}

export function getMapLabel(language: Language, { name, names, shortNames }: Country): string {
  if (language === 'en') return name;
  return shortNames?.[language] ?? names?.[language] ?? name;
}
