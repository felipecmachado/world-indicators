import { useCallback, useEffect, useState } from 'react';
import { loadAllSeries, type SeriesByCode } from '../indicators';

export interface AllSeriesState {
  allSeries: SeriesByCode | null;
  hasFailed: boolean;
}

export interface AllSeries extends AllSeriesState {
  retry: () => void;
}

const LOADING: AllSeriesState = { allSeries: null, hasFailed: false };

export function useAllSeries(): AllSeries {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;
    loadAllSeries().then(
      (allSeries) => isActive && setState({ allSeries, hasFailed: false }),
      () => isActive && setState({ allSeries: null, hasFailed: true }),
    );
    return () => {
      isActive = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState(LOADING);
    setAttempt((current) => current + 1);
  }, []);

  return { ...state, retry };
}
