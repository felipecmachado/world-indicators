import { getDisplayName } from '../data/displayName';
import type { Messages } from '../i18n';
import { buildLedger, LEDGER_GROUPS, type IndicatorView, type LedgerEntry } from '../indicators';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import { countHighlighted, listHighlighted } from './bandSelection';
import { MAX_COMPARED } from './comparison';
import type { ComparedCountry } from './useScope';

export interface ColourScope {
  indexes: readonly number[];
  codes: readonly string[];
  count: number;
  lines: readonly ComparedCountry[];
}

type CompareEntries = (a: LedgerEntry, b: LedgerEntry) => number;

export function listColourLines(
  messages: Messages,
  view: IndicatorView,
  codes: readonly string[],
  countries: CountriesByCode,
): ComparedCountry[] {
  const { compare } = new Intl.Collator(messages.locale);
  const nameOf = (iso3: string) => {
    const country = countries.get(iso3);
    return country ? getDisplayName(messages.language, country) : iso3;
  };
  const compareEntries: CompareEntries = (a, b) =>
    LEDGER_GROUPS.indexOf(a.group) - LEDGER_GROUPS.indexOf(b.group) ||
    a.position - b.position ||
    compare(nameOf(a.iso3), nameOf(b.iso3));
  return buildLedger(messages, view)
    .filter(({ iso3 }) => codes.includes(iso3) && countries.has(iso3))
    .sort(compareEntries)
    .slice(0, MAX_COMPARED)
    .flatMap(({ iso3 }, slot): ComparedCountry[] => {
      const country = countries.get(iso3);
      return country ? [{ iso3, slot, color: COMPARED_COLORS[slot], country }] : [];
    });
}

export function readColourScope(
  messages: Messages,
  view: IndicatorView,
  indexes: readonly number[],
  members: readonly string[],
  countries: CountriesByCode,
): ColourScope | null {
  const codes = listHighlighted(view, indexes, members);
  return (
    codes && {
      indexes,
      codes,
      count: countHighlighted(view, indexes, members),
      lines: listColourLines(messages, view, codes, countries),
    }
  );
}
