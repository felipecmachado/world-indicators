import { useState } from 'react';
import type { Country } from '../data/types';
import type { Scope } from './useScope';

export interface MapPicking {
  isPicking: boolean;
  start: () => void;
  stop: () => void;
  pick: (country: Country | null) => void;
}

export function useMapPicking({ compared, addCountry }: Scope, isOnMap: boolean): MapPicking {
  const [isPicking, setIsPicking] = useState(false);
  if (isPicking && (compared.length === 0 || !isOnMap)) setIsPicking(false);

  return {
    isPicking,
    start: () => setIsPicking(true),
    stop: () => setIsPicking(false),
    pick: (country) => {
      if (!country || compared.some(({ iso3 }) => iso3 === country.iso3)) return;
      addCountry(country);
      setIsPicking(false);
    },
  };
}
