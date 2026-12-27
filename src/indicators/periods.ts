export type Period = string;

export interface PeriodSpan {
  from: Period | null;
  to: Period;
}

export interface PeriodParts {
  year: number;
  quarter: number | null;
}

const PERIOD_PATTERN = /^(\d{4})(?:-?Q([1-4]))?$/;
export const RECENT_YEARS = 2;
const QUARTERS_PER_YEAR = 4;
const MONTHS_PER_QUARTER = 3;

export function readPeriod(text: string): PeriodParts | null {
  const match = PERIOD_PATTERN.exec(text);
  if (!match) return null;
  const [, year, quarter] = match;
  return { year: Number(year), quarter: quarter === undefined ? null : Number(quarter) };
}

export function formatPeriod({ year, quarter }: PeriodParts): Period {
  return quarter === null ? `${year}` : `${year}-Q${quarter}`;
}

export function isPeriod(value: unknown): value is Period {
  if (typeof value !== 'string') return false;
  const parts = readPeriod(value);
  return parts !== null && formatPeriod(parts) === value;
}

function parsePeriod(period: Period): PeriodParts {
  const parts = readPeriod(period);
  if (parts === null) throw new Error(`Not a period: ${period}`);
  return parts;
}

function countQuarters(period: Period): number {
  const { year, quarter } = parsePeriod(period);
  return year * QUARTERS_PER_YEAR + (quarter ?? 1) - 1;
}

function toQuarter(count: number): Period {
  return formatPeriod({
    year: Math.floor(count / QUARTERS_PER_YEAR),
    quarter: (count % QUARTERS_PER_YEAR) + 1,
  });
}

export function joinPeriods(from: string, to: string): string {
  return from === to ? to : `${from}–${to}`;
}

export function getYear(period: Period): number {
  return parsePeriod(period).year;
}

export function isRecent(period: Period, latest: Period): boolean {
  return getYear(latest) - getYear(period) <= RECENT_YEARS;
}

export function isQuarter(period: Period): boolean {
  return parsePeriod(period).quarter !== null;
}

export function shiftYears(period: Period, years: number): Period {
  const { year, quarter } = parsePeriod(period);
  return formatPeriod({ year: year + years, quarter });
}

export function getYearEarlier(period: Period): Period {
  return shiftYears(period, -1);
}

export function shiftQuarters(quarter: Period, quarters: number): Period {
  return toQuarter(countQuarters(quarter) + quarters);
}

export function comparePeriods(a: Period, b: Period): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function listYears(first: number, last: number): Period[] {
  return Array.from({ length: last - first + 1 }, (_, index) => `${first + index}`);
}

export function listQuarters(first: Period, last: Period): Period[] {
  const start = countQuarters(first);
  return Array.from({ length: countQuarters(last) - start + 1 }, (_, index) =>
    toQuarter(start + index),
  );
}

export function hasEnded(quarter: Period, now: Date): boolean {
  const { year, quarter: number } = parsePeriod(quarter);
  return now.getTime() >= Date.UTC(year, (number ?? QUARTERS_PER_YEAR) * MONTHS_PER_QUARTER, 1);
}
