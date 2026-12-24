import type { Period, PeriodSpan } from './periods';
import { shiftYears } from './periods';
import { getLatest } from './series';
import type { Indicator, PeriodValue, SeriesByCode } from './types';

export type SpansById = ReadonlyMap<string, PeriodSpan>;

export interface FigureSource {
  allSeries: SeriesByCode;
  spans: SpansById;
}

interface FigureSpan {
  from: Period | null;
  to: Period | null;
}

function getFigureSpan({ id, timing }: Indicator, spans: SpansById, until: Period | null): FigureSpan {
  const latest = spans.get(id);
  const to = until ?? latest?.to ?? null;
  if (timing.type !== 'sparse' || to === null) return { from: null, to: until };
  const from = shiftYears(to, 1 - timing.spanYears);
  return { from: latest?.from && latest.from < from ? latest.from : from, to };
}

export function readFigure(
  indicator: Indicator,
  iso3: string,
  { allSeries, spans }: FigureSource,
  until: Period | null,
): PeriodValue | null {
  const series = allSeries.get(indicator.seriesCode);
  const { from, to } = getFigureSpan(indicator, spans, until);
  return series ? getLatest(series, iso3, from, to) : null;
}
