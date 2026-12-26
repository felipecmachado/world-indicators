import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createSeriesLoader, type LoadedSeries, type ReportFilter } from '../indicators';
import { getNeededCodes, getReportCodes, getRestCodes, hasPlaceFigures } from './loadOrder';
import type { ViewChoice } from './viewChoice';

export interface SeriesState extends LoadedSeries {
  retry: () => void;
  loadAhead: () => void;
  loadRest: () => void;
  hurry: (code: string) => void;
}

const NO_CODES: readonly string[] = [];

export function useSeries(choice: ViewChoice, reportFilter: ReportFilter | null): SeriesState {
  const { indicator, iso3, panel } = choice;
  const [loader] = useState(() => createSeriesLoader());
  const loaded = useSyncExternalStore(loader.subscribe, loader.getLoaded);
  const hasDetails = iso3 !== null || panel !== null;
  const hasPlace = hasPlaceFigures(choice);
  const needed = useMemo(
    () => getNeededCodes(choice),
    [indicator, hasDetails, hasPlace],
  );
  const ahead = useMemo(
    () => (reportFilter === null ? NO_CODES : getReportCodes(reportFilter)),
    [reportFilter],
  );
  const retry = useCallback(() => loader.want(needed), [loader, needed]);
  const loadAhead = useCallback(() => loader.loadAhead(ahead), [loader, ahead]);
  const loadRest = () => loader.loadRest(getRestCodes({ indicator, panel }));

  useEffect(retry, [retry]);
  useEffect(loadAhead, [loadAhead]);

  return { ...loaded, retry, loadAhead, loadRest, hurry: loader.hurry };
}
