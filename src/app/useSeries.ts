import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createSeriesLoader, type LoadedSeries } from '../indicators';
import { getNeededCodes, getRestCodes, hasHistory, hasPlaceFigures } from './loadOrder';
import type { ViewChoice } from './viewChoice';

export interface SeriesState extends LoadedSeries {
  retry: () => void;
  loadRest: () => void;
  hurry: (code: string) => void;
}

export function useSeries(choice: ViewChoice): SeriesState {
  const { indicator } = choice;
  const [loader] = useState(() => createSeriesLoader());
  const loaded = useSyncExternalStore(loader.subscribe, loader.getLoaded);
  const hasDetails = hasHistory(choice);
  const hasPlace = hasPlaceFigures(choice);
  const needed = useMemo(
    () => getNeededCodes(choice),
    [indicator, hasDetails, hasPlace],
  );
  const retry = useCallback(() => loader.want(needed), [loader, needed]);
  const loadRest = () => loader.loadRest(getRestCodes(choice));

  useEffect(retry, [retry]);

  return { ...loaded, retry, loadRest, hurry: loader.hurry };
}
