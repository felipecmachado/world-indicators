import { useCallback, useState } from 'react';
import type { ChangeWindow, PlaceId } from '../indicators';
import { readHash } from './address';
import { OPENING_REPORT, REPORT_WINDOW, type ReportChoice, type ReportView } from './reportChoice';
import { parseReportLink } from './viewLink';

export type ChangeReport = (change: Partial<ReportChoice>) => void;

export interface ReportState {
  report: ReportChoice | null;
  open: (view: ReportView, place: PlaceId, windowYears: ChangeWindow | null) => void;
  change: ChangeReport;
  close: () => void;
  followLink: (link: string) => boolean;
}

export function useReport(): ReportState {
  const [report, setReport] = useState(() => parseReportLink(readHash()));
  const change = useCallback<ChangeReport>(
    (changed) => setReport((current) => current && { ...current, ...changed }),
    [],
  );
  const close = useCallback(() => setReport(null), []);
  const followLink = useCallback((link: string) => {
    const linked = parseReportLink(link);
    setReport(linked);
    return linked !== null;
  }, []);
  return {
    report,
    open: (view, place, windowYears) =>
      setReport({ ...OPENING_REPORT, view, place, windowYears: windowYears ?? REPORT_WINDOW }),
    change,
    close,
    followLink,
  };
}
