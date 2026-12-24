import { foldText, matchesWords } from '../i18n/foldText';
import type { Language } from '../i18n/languages';
import { getDisplayName } from './displayName';
import type { Country } from './types';

export interface SearchLanguage {
  language: Language;
  locale: string;
}

export function matchesCountry(language: Language, country: Country, query: string): boolean {
  const { name, nameLong } = country;
  return matchesWords(`${getDisplayName(language, country)} ${name} ${nameLong}`, query);
}

export function searchCountries(
  { language, locale }: SearchLanguage,
  countries: readonly Country[],
  query: string,
): Country[] {
  const { compare } = new Intl.Collator(locale);
  const nameOf = (country: Country) => getDisplayName(language, country);
  const startsWithQuery = (country: Country) =>
    foldText(nameOf(country)).startsWith(foldText(query.trim()));
  return countries
    .filter((country) => matchesCountry(language, country, query))
    .toSorted(
      (a, b) =>
        Number(startsWithQuery(b)) - Number(startsWithQuery(a)) || compare(nameOf(a), nameOf(b)),
    );
}
