import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createSeriesLoader, type LoadedSeries } from '../indicators';
import { getNeededCodes, getRestCodes } from './loadOrder';
import type { ViewChoice } from './viewChoice';

export interface SeriesState extends LoadedSeries {
  retry: () => void;
  loadRest: () => void;
  hurry: (code: string) => void;
}

export function useSeries({ indicator, iso3, panel }: ViewChoice): SeriesState {
  const [loader] = useState(() => createSeriesLoader());
  const loaded = useSyncExternalStore(loader.subscribe, loader.getLoaded);
  const hasDetails = iso3 !== null || panel !== null;
  const needed = useMemo(
    () => getNeededCodes({ indicator, iso3, panel }),
    [indicator, hasDetails],
  );
  const retry = useCallback(() => loader.want(needed), [loader, needed]);
  const loadRest = () => loader.loadRest(getRestCodes({ indicator, iso3, panel }));

  useEffect(retry, [retry]);

  return { ...loaded, retry, loadRest, hurry: loader.hurry };
}
