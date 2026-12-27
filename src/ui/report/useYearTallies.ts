import { useEffect, useState } from 'react';
import {
  createYearCounter,
  type PlaceReport,
  type PlaceReports,
  type YearTally,
} from '../../indicators';
import { isSameRow } from './reportRows';

interface CountedYears {
  shown: readonly PlaceReport[];
  years: readonly YearTally[];
}

const SLICE_MS = 12;

export function useYearTallies(
  reports: PlaceReports,
  shown: readonly PlaceReport[],
): readonly YearTally[] | null {
  const [counted, setCounted] = useState<CountedYears | null>(null);
  const isCounted = isSameRow(counted?.shown, shown);

  useEffect(() => {
    if (isCounted) return;
    const countYears = createYearCounter(reports, shown);
    const countSlice = () => {
      const end = performance.now() + SLICE_MS;
      const years = countYears(() => performance.now() < end);
      if (years) setCounted({ shown, years });
      else timer = setTimeout(countSlice);
    };
    let timer = setTimeout(countSlice);
    return () => clearTimeout(timer);
  }, [reports, shown, isCounted]);

  return isCounted && counted ? counted.years : null;
}
