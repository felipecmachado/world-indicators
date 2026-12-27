import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import { matchesCountry } from '../../data/searchCountries';
import type { Continent, Country } from '../../data/types';
import type { Messages } from '../../i18n';
import type { Language } from '../../i18n/languages';
import { LEDGER_GROUPS, type GroupId, type IndicatorView, type LedgerEntry } from '../../indicators';

export interface LedgerRow extends LedgerEntry {
  country: Country;
  name: string;
  region: string;
}

export type SortKey = 'rank' | 'country' | 'region' | 'from' | 'to' | 'period' | 'measure';

export interface LedgerSort {
  key: SortKey;
  isDescending: boolean;
}

export interface LedgerFilter {
  continent: Continent | null;
  query: string;
}

type CompareRows = (a: LedgerRow, b: LedgerRow) => number;

export const REGIONS: readonly Continent[] = [
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'Oceania',
  'South America',
];

export const RANK_SORT: LedgerSort = { key: 'rank', isDescending: false };
export const STATUS_SORT: LedgerSort = { key: 'measure', isDescending: false };

const TEXT_KEYS: readonly SortKey[] = ['rank', 'country', 'region'];

export function buildRows(
  messages: Messages,
  entries: readonly LedgerEntry[],
  countries: CountriesByCode,
): LedgerRow[] {
  return entries.flatMap((entry) => {
    const country = countries.get(entry.iso3);
    if (!country) return [];
    const region = messages.continents[country.continent];
    return [{ ...entry, country, name: getDisplayName(messages.language, country), region }];
  });
}

export function keepMembers(
  rows: LedgerRow[],
  group: GroupId | null,
  members: readonly string[],
): LedgerRow[] {
  if (group === null) return rows;
  const inside = new Set(members);
  return rows.filter(({ iso3 }) => inside.has(iso3));
}

export function keepBands(
  rows: LedgerRow[],
  indexes: readonly number[],
  getBandIndex: IndicatorView['getBandIndex'],
): LedgerRow[] {
  if (indexes.length === 0) return rows;
  return rows.filter(({ iso3 }) => indexes.includes(getBandIndex(iso3) ?? -1));
}

export function filterRows(
  language: Language,
  rows: readonly LedgerRow[],
  { continent, query }: LedgerFilter,
): LedgerRow[] {
  return rows.filter(
    ({ country }) =>
      (continent === null || country.continent === continent) &&
      matchesCountry(language, country, query),
  );
}

export function toggleSort(current: LedgerSort, key: SortKey): LedgerSort {
  return current.key === key
    ? { key, isDescending: !current.isDescending }
    : { key, isDescending: !TEXT_KEYS.includes(key) };
}

function createCompare(key: SortKey, locale: string): CompareRows {
  const { compare } = new Intl.Collator(locale);
  const comparisons: Record<SortKey, CompareRows> = {
    rank: (a, b) => a.position - b.position,
    country: (a, b) => compare(a.name, b.name),
    region: (a, b) => compare(a.region, b.region),
    from: (a, b) => (a.from?.value ?? 0) - (b.from?.value ?? 0),
    to: (a, b) => (a.to?.value ?? 0) - (b.to?.value ?? 0),
    period: (a, b) => compare(a.period, b.period),
    measure: (a, b) => a.value - b.value,
  };
  return comparisons[key];
}

export function sortRows(
  rows: readonly LedgerRow[],
  { key, isDescending }: LedgerSort,
  locale: string,
): LedgerRow[] {
  const compare = createCompare(key, locale);
  const compareNames = createCompare('country', locale);
  const sign = isDescending ? -1 : 1;
  return rows.toSorted(
    (a, b) =>
      LEDGER_GROUPS.indexOf(a.group) - LEDGER_GROUPS.indexOf(b.group) ||
      sign * compare(a, b) ||
      compareNames(a, b),
  );
}
