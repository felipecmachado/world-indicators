import { createChangeLens, createLevelLens, isSparse } from './lens';
import {
  getFigureSpan,
  hidesChange,
  isEstimate,
  measureLatest,
  measureYear,
  type Measurement,
} from './measurements';
import { isRecent, type Period, type PeriodSpan } from './periods';
import type { PlaceSeries } from './placeFigures';
import { findReferenceYear } from './series';
import type { ChangeWindow } from './types';
import { judgeChange, type Verdict } from './verdict';

export interface MemberReport {
  iso3: string;
  level: Measurement | null;
  change: Measurement | null;
  verdict: Verdict | null;
}

export interface MemberTable {
  year: Period | null;
  rows: MemberReport[];
}

export interface MemberCounts {
  year: Period | null;
  of: number;
  improving: number;
  slowing: number;
  steady: number;
  worsening: number;
  rising: number;
  falling: number;
  estimates: number;
  belowFloor: number;
  noOutput: number;
  missing: number;
}

export interface MemberYears {
  mapSpan: PeriodSpan | null;
  figureYear: Period | null;
  chosenYear: Period | null;
}

function pickSpan(
  { indicator, series, place }: PlaceSeries,
  { mapSpan, figureYear, chosenYear }: MemberYears,
): PeriodSpan | null {
  if (isSparse(indicator)) return figureYear === null ? mapSpan : getFigureSpan(indicator, figureYear);
  const until = figureYear ?? chosenYear;
  const year = findReferenceYear(series, place.members, until) ?? until;
  const mapYear = mapSpan?.to ?? null;
  const isOld = mapYear !== null && (year === null || !isRecent(year, mapYear));
  const shown = isOld ? (figureYear ?? mapYear) : year;
  return shown === null ? null : getFigureSpan(indicator, shown);
}

export function listMembers(
  request: PlaceSeries,
  windowYears: ChangeWindow | null,
  years: MemberYears,
): MemberTable {
  const { indicator, series, place } = request;
  const span = pickSpan(request, years);
  if (span === null) return { year: null, rows: [] };
  const hasChange = windowYears !== null && indicator.change.thresholds[windowYears] !== undefined;
  const lens = hasChange ? createChangeLens(indicator, windowYears) : null;
  const levelLens = createLevelLens(indicator);
  const judge = (iso3: string, change: Measurement | null): Verdict | null => {
    if (!lens || windowYears === null || !change || change.basePeriod === null) return null;
    const before = measureYear(lens, series, iso3, change.basePeriod);
    return judgeChange(indicator, windowYears, change, before);
  };
  return {
    year: span.to,
    rows: place.members.map((iso3) => {
      const level = measureLatest(levelLens, series, iso3, span);
      const change = lens && measureLatest(lens, series, iso3, span);
      return { iso3, level, change, verdict: judge(iso3, change) };
    }),
  };
}

export function countMembers({ year, rows }: MemberTable): MemberCounts {
  const count = (verdict: Verdict) => rows.filter((row) => row.verdict === verdict).length;
  const slowing = count('slowing');
  const noOutput = rows.filter(({ change }) => change?.output?.state === 'none').length;
  return {
    year,
    of: rows.length,
    improving: count('improving') + slowing,
    slowing,
    steady: count('steady'),
    worsening: count('worsening'),
    rising: count('rising'),
    falling: count('falling'),
    estimates: rows.filter(({ change, verdict }) => verdict && change && isEstimate(change)).length,
    belowFloor: rows.filter(({ change }) => change && hidesChange(change)).length,
    noOutput,
    missing: rows.filter(({ change }) => change === null).length,
  };
}
