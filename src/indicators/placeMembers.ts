import { createChangeLens, createLevelLens } from './lens';
import { measureYear, planMeasure, type Measurement } from './measurements';
import { isRecent, type Period } from './periods';
import type { PlaceSeries } from './placeFigures';
import { findReferenceYear } from './series';
import type { ChangeWindow, IndicatorLens } from './types';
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
  noOutput: number;
  missing: number;
}

export interface MemberYears {
  mapYear: Period | null;
  until: Period | null;
  chosenYear: Period | null;
}

type MeasureMember = (iso3: string) => Measurement | null;

const NO_MEASURE: MeasureMember = () => null;

function pickYear({ indicator, series, place, countryCodes }: PlaceSeries, years: MemberYears): Period | null {
  if (indicator.timing.type === 'sparse') {
    const plan = planMeasure(createLevelLens(indicator), series, countryCodes, years.chosenYear);
    return plan?.span.to ?? null;
  }
  const { mapYear } = years;
  const until = years.until ?? years.chosenYear;
  const year = findReferenceYear(series, place.members, until) ?? until;
  return mapYear !== null && (year === null || !isRecent(year, mapYear)) ? mapYear : year;
}

function createMeasure(
  { series, countryCodes }: PlaceSeries,
  lens: IndicatorLens,
  year: Period,
  { chosenYear }: MemberYears,
): MeasureMember {
  return lens.indicator.timing.type === 'sparse'
    ? (planMeasure(lens, series, countryCodes, chosenYear)?.measure ?? NO_MEASURE)
    : (iso3) => measureYear(lens, series, iso3, year);
}

export function listMembers(
  request: PlaceSeries,
  windowYears: ChangeWindow | null,
  years: MemberYears,
): MemberTable {
  const { indicator, series, place } = request;
  const year = pickYear(request, years);
  if (year === null) return { year, rows: [] };
  const hasChange = windowYears !== null && indicator.change.thresholds[windowYears] !== undefined;
  const lens = hasChange ? createChangeLens(indicator, windowYears) : null;
  const measureLevel = createMeasure(request, createLevelLens(indicator), year, years);
  const measureChange = lens ? createMeasure(request, lens, year, years) : NO_MEASURE;
  const judge = (iso3: string, change: Measurement | null): Verdict | null => {
    if (!lens || windowYears === null || !change || change.basePeriod === null) return null;
    const before = measureYear(lens, series, iso3, change.basePeriod);
    return judgeChange(indicator, windowYears, change, before);
  };
  return {
    year,
    rows: place.members.map((iso3) => {
      const change = measureChange(iso3);
      return { iso3, level: measureLevel(iso3), change, verdict: judge(iso3, change) };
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
    noOutput,
    missing: rows.filter(({ change }) => change === null).length,
  };
}
