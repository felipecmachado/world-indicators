import { createChangeLens, createLevelLens, hasChange, hasStatuses, isSparse } from './lens';
import {
  getFigureSpan,
  hidesChange,
  isEstimate,
  measureLatest,
  type Measurement,
} from './measurements';
import { isRecent, type Period, type PeriodSpan } from './periods';
import type { PlaceSeries } from './placeFigures';
import { findReferenceYear } from './series';
import { listPlaceCountries } from './statuses';
import type { ChangeWindow, Indicator } from './types';
import { judgeMeasurement, type Verdict } from './verdict';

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
  const isJudged =
    windowYears !== null &&
    !hasStatuses(indicator) &&
    indicator.change.thresholds[windowYears] !== undefined;
  const lens = isJudged ? createChangeLens(indicator, windowYears) : null;
  const levelLens = createLevelLens(indicator);
  return {
    year: span.to,
    rows: listPlaceCountries(indicator, place, series).map((iso3) => {
      const level = measureLatest(levelLens, series, iso3, span);
      const change = lens && measureLatest(lens, series, iso3, span);
      return {
        iso3,
        level,
        change,
        verdict: lens && judgeMeasurement(lens, series, iso3, change),
      };
    }),
  };
}

export function countMembers(
  { year, rows }: MemberTable,
  indicator: Indicator,
  windowYears: ChangeWindow | null,
): MemberCounts {
  const count = (verdict: Verdict) => rows.filter((row) => row.verdict === verdict).length;
  const isLevel = windowYears === null || hasStatuses(indicator) || !hasChange(indicator);
  const estimates = rows.filter(({ level, change, verdict }) =>
    windowYears !== null && hasChange(indicator) ? verdict && change && isEstimate(change) : level && isEstimate(level),
  );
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
    estimates: estimates.length,
    belowFloor: rows.filter(({ change }) => change && hidesChange(change)).length,
    noOutput,
    missing: rows.filter((row) => (isLevel ? row.level : row.change) === null).length,
  };
}
