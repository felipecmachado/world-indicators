import { useCallback, useMemo, useState } from 'react';
import type { Country } from '../data/types';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import {
  addAllCompared,
  addCompared,
  closeSheets,
  openCountry,
  removeCompared,
  toggleCompared,
} from './scope';
import { useRaisedFlag } from './useRaisedFlag';
import type { ViewChoice } from './viewChoice';

export interface ComparedCountry {
  iso3: string;
  slot: number;
  color: string;
  country: Country;
}

export interface Scope {
  compared: readonly ComparedCountry[];
  lastAdded: string | null;
  isOverLimit: boolean;
  pickCountry: (country: Country | null, isAdding: boolean) => void;
  addCountry: (country: Country) => void;
  addCountries: (codes: readonly string[]) => void;
  toggleCountry: (country: Country) => void;
  removeCountry: (country: Country) => void;
  followView: (opened: ViewChoice) => void;
}

const LIMIT_TOAST_MS = 3000;

function findLast({ compared }: ViewChoice): string | null {
  return compared.findLast((iso3) => iso3 !== null) ?? null;
}

function dropUnknown(choice: ViewChoice, countries: CountriesByCode): ViewChoice {
  const compared = choice.compared.map((iso3) => (iso3 && countries.has(iso3) ? iso3 : null));
  return { ...choice, compared };
}

export function useScope(
  current: ViewChoice,
  countries: CountriesByCode,
  changeChoice: (choice: ViewChoice) => void,
): Scope {
  const { compared } = current;
  const choice = useMemo(() => dropUnknown(current, countries), [current, countries]);
  const [lastAdded, setLastAdded] = useState(() => findLast(current));
  const { isRaised: isOverLimit, raise: raiseLimit } = useRaisedFlag(LIMIT_TOAST_MS);

  const comparedCountries = useMemo(
    () =>
      compared.flatMap((iso3, slot): ComparedCountry[] => {
        const country = iso3 === null ? undefined : countries.get(iso3);
        return country ? [{ iso3: country.iso3, slot, color: COMPARED_COLORS[slot], country }] : [];
      }),
    [compared, countries],
  );

  const changeCompared = useCallback(
    (changed: ViewChoice | null, iso3: string) => {
      if (!changed) {
        raiseLimit();
        return;
      }
      setLastAdded(changed.compared.includes(iso3) ? iso3 : null);
      changeChoice(changed);
    },
    [changeChoice, raiseLimit],
  );

  const toggleCountry = useCallback(
    ({ iso3 }: Country) => changeCompared(toggleCompared(choice, iso3), iso3),
    [choice, changeCompared],
  );

  const pickCountry = useCallback(
    (country: Country | null, isAdding: boolean) => {
      if (country && isAdding) toggleCountry(country);
      else changeChoice(country ? openCountry(choice, country.iso3) : closeSheets(choice));
    },
    [choice, toggleCountry, changeChoice],
  );

  const followView = useCallback((opened: ViewChoice) => setLastAdded(findLast(opened)), []);

  return {
    compared: comparedCountries,
    lastAdded,
    isOverLimit,
    pickCountry,
    addCountry: ({ iso3 }) => changeCompared(addCompared(choice, iso3), iso3),
    addCountries: (codes) => {
      const changed = addAllCompared(choice, codes);
      followView(changed);
      changeChoice(changed);
    },
    toggleCountry,
    removeCountry: ({ iso3 }) => changeCompared(removeCompared(choice, iso3), iso3),
    followView,
  };
}
