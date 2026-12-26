import { useLayoutEffect, useRef, useState } from 'react';
import type { ChangeWindow, Indicator, PlaceId, PlaceReports } from '../../indicators';
import { createRowBuilder, type ReportRows } from './reportRows';

interface BuiltRows {
  scope: string;
  rows: ReportRows;
}

const SLICE_MS = 12;
const NO_ROWS: ReportRows = new Map();

export function useReportRows(
  reports: PlaceReports | null,
  indicators: readonly Indicator[],
  placeIds: readonly PlaceId[],
  windowYears: ChangeWindow,
): ReportRows {
  const scope = `${windowYears} ${placeIds.join(' ')}`;
  const latest = useRef<BuiltRows>({ scope, rows: NO_ROWS });
  const [built, setBuilt] = useState(latest.current);

  useLayoutEffect(() => {
    const known = latest.current.scope === scope ? latest.current.rows : NO_ROWS;
    const build = createRowBuilder({ reports, indicators, placeIds, windowYears }, known);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const buildSlice = () => {
      const end = performance.now() + SLICE_MS;
      const { rows, isDone } = build(() => performance.now() < end);
      latest.current = { scope, rows };
      setBuilt(latest.current);
      if (!isDone) timer = setTimeout(buildSlice);
    };
    buildSlice();
    return () => clearTimeout(timer);
  }, [reports, indicators, placeIds, windowYears, scope]);

  return built.scope === scope ? built.rows : NO_ROWS;
}
