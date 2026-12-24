export type Language = 'en' | 'pt-BR' | 'es';

export interface LanguageOption {
  language: Language;
  code: string;
  name: string;
}

export const DEFAULT_LANGUAGE: Language = 'en';

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { language: 'en', code: 'EN', name: 'English' },
  { language: 'pt-BR', code: 'PT', name: 'Português (Brasil)' },
  { language: 'es', code: 'ES', name: 'Español' },
];

function findOption(code: string): LanguageOption | undefined {
  return LANGUAGE_OPTIONS.find((option) => option.code === code);
}

function isLanguage(value: string | null): value is Language {
  return LANGUAGE_OPTIONS.some(({ language }) => language === value);
}

export function detectLanguage(
  saved: string | null,
  browserLanguages: readonly string[],
): Language {
  if (isLanguage(saved)) return saved;
  const known = browserLanguages.flatMap((tag) => findOption(tag.split('-')[0].toUpperCase()) ?? []);
  return known.at(0)?.language ?? DEFAULT_LANGUAGE;
}
