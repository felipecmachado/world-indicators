import { useCallback, useMemo, useState } from 'react';
import type { Country } from '../data/types';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import {
  closePanel,
  closeSheets,
  collapsePanel,
  expandPanel,
  openComparison,
  openLedger,
  removeCompared,
  toggleCompared,
} from './panelChoice';
import { useRaisedFlag } from './useRaisedFlag';
import type { PanelName, ViewChoice } from './viewChoice';

export interface ComparedCountry {
  iso3: string;
  slot: number;
  color: string;
  country: Country;
}

export interface Panels {
  panel: PanelName | null;
  isFullPage: boolean;
  compared: readonly ComparedCountry[];
  lastAdded: string | null;
  isOverLimit: boolean;
  togglePanel: (panel: PanelName) => void;
  expand: () => void;
  collapse: () => void;
  pickCountry: (country: Country | null, isAdding: boolean) => void;
  toggleCountry: (country: Country) => void;
  removeCountry: (country: Country) => void;
  followView: (opened: ViewChoice) => void;
}

const LIMIT_TOAST_MS = 3000;

const NONE: readonly ComparedCountry[] = [];

function findLast({ compared }: ViewChoice): string | null {
  return compared.findLast((iso3) => iso3 !== null) ?? null;
}

function dropUnknown(choice: ViewChoice, countries: CountriesByCode): ViewChoice {
  const compared = choice.compared.map((iso3) => (iso3 && countries.has(iso3) ? iso3 : null));
  return { ...choice, compared };
}

export function usePanels(
  current: ViewChoice,
  countries: CountriesByCode,
  changeChoice: (choice: ViewChoice) => void,
): Panels {
  const { panel, isFullPage, compared } = current;
  const choice = useMemo(() => dropUnknown(current, countries), [current, countries]);
  const [added, setAdded] = useState(() => findLast(current));
  const { isRaised: isOverLimit, raise: raiseLimit } = useRaisedFlag(LIMIT_TOAST_MS);

  const comparedCountries = useMemo(() => {
    if (panel !== 'compare') return NONE;
    return compared.flatMap((iso3, slot): ComparedCountry[] => {
      const country = iso3 === null ? undefined : countries.get(iso3);
      return country ? [{ iso3: country.iso3, slot, color: COMPARED_COLORS[slot], country }] : [];
    });
  }, [panel, compared, countries]);

  const compare = useCallback(
    (added: string | null) => {
      const opened = openComparison(choice, added);
      setAdded(findLast(opened));
      changeChoice(opened);
    },
    [choice, changeChoice],
  );

  const togglePanel = (toggled: PanelName) => {
    if (toggled === panel) changeChoice(closePanel(choice));
    else if (toggled === 'ledger') changeChoice(openLedger(choice));
    else compare(null);
  };

  const toggleCountry = useCallback(
    ({ iso3 }: Country) => {
      const toggled = toggleCompared(choice, iso3);
      if (!toggled) {
        raiseLimit();
        return;
      }
      setAdded(toggled.compared.includes(iso3) ? iso3 : null);
      changeChoice(toggled);
    },
    [choice, changeChoice, raiseLimit],
  );

  const pickCountry = useCallback(
    (country: Country | null, isAdding: boolean) => {
      if (panel === 'compare') {
        if (country) toggleCountry(country);
      } else if (country && isAdding) compare(country.iso3);
      else changeChoice(country ? { ...choice, iso3: country.iso3 } : closeSheets(choice));
    },
    [panel, choice, compare, toggleCountry, changeChoice],
  );

  const removeCountry = ({ iso3 }: Country) => {
    setAdded(null);
    changeChoice(removeCompared(choice, iso3));
  };

  const followView = useCallback((opened: ViewChoice) => setAdded(findLast(opened)), []);

  return {
    panel,
    isFullPage,
    compared: comparedCountries,
    lastAdded: panel === 'compare' ? added : null,
    isOverLimit,
    togglePanel,
    expand: () => changeChoice(expandPanel(choice)),
    collapse: () => changeChoice(collapsePanel(choice)),
    pickCountry,
    toggleCountry,
    removeCountry,
    followView,
  };
}
