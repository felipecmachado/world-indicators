import { getHistoryCodes, INDICATORS, POPULATION_SERIES_CODE } from './catalogue';
import { formatIndicatorValue, formatPopulation, formatValue, getChangeUnit } from './format';
import { isEstimate, type IndicatorView } from './indicatorView';
import type { Measurement } from './measurements';
import { getPeriodLabel, getYearEarlier, shiftYears, type Period } from './periods';
import { getHistory, getLatest, getValueIn, WORLD_CODE } from './series';
import type {
  Indicator,
  NeighbourIndex,
  PeriodValue,
  Series,
  SeriesByCode,
  SeriesValue,
} from './types';

export interface Headline {
  value: number;
  text: string;
  caption: string;
}

export interface DatedText {
  period: Period;
  value: number;
  text: string;
  isEstimate: boolean;
}

export interface ChangeEnds {
  from: DatedText;
  to: DatedText;
}

export interface CountryRank {
  fromLowest: number;
  fromHighest: number;
  tiedWith: number;
  total: number;
}

export interface CountryHistory {
  country: PeriodValue[];
  world: PeriodValue[];
}

export interface QuarterlyHistory {
  country: PeriodValue[];
  yearEarlier: PeriodValue[];
}

export interface CountryHistories {
  annual: CountryHistory | null;
  quarterly: QuarterlyHistory | null;
}

export interface NeighbourValue {
  iso3: string;
  value: SeriesValue;
  text: string | null;
  isEstimate: boolean;
}

export interface CountryFact {
  id: string;
  name: string;
  latest: DatedText | null;
}

export interface CountryView {
  iso3: string;
  measurement: Measurement | null;
  headline: Headline | null;
  change: ChangeEnds | null;
  rank: CountryRank | null;
  histories: CountryHistories;
  neighbours: NeighbourValue[];
  facts: CountryFact[];
}

type ValueFormatter = (value: number) => string;

export const ESTIMATE_LABEL = 'ILO estimate';

const FIRST_CHART_QUARTER: Period = '2016-Q1';

function describeSince({ valueStyle }: Indicator, basePeriod: Period): string {
  return `${getChangeUnit(valueStyle)} since ${getPeriodLabel(basePeriod)}`.trim();
}

export function getComparisonPeriod({ indicator, latestPeriod }: IndicatorView): string {
  const { measure, valueStyle } = indicator;
  switch (measure.type) {
    case 'latest':
      return latestPeriod;
    case 'change':
      return describeSince(indicator, shiftYears(latestPeriod, -measure.spanYears));
    case 'latest-quarter':
      return 'latest quarter';
    case 'quarter-change':
      return `${getChangeUnit(valueStyle)} on a year earlier`.trim();
  }
}

export function getHeadline(view: IndicatorView, iso3: string): Headline | null {
  const measurement = view.measurements.get(iso3);
  if (!measurement) return null;
  const { value, period, basePeriod } = measurement;
  const caption =
    basePeriod === null ? `in ${getPeriodLabel(period)}` : describeSince(view.indicator, basePeriod);
  return {
    value,
    text: formatIndicatorValue(view.indicator, value),
    caption: isEstimate(measurement) ? `${caption}, ${ESTIMATE_LABEL}` : caption,
  };
}

function getDatedText(entry: PeriodValue | null, format: ValueFormatter): DatedText | null {
  if (entry === null || entry.value === null) return null;
  return { ...entry, value: entry.value, text: format(entry.value) };
}

function getChangeEnds(
  view: IndicatorView,
  iso3: string,
  measurement: Measurement | null,
): ChangeEnds | null {
  if (!measurement || measurement.basePeriod === null) return null;
  const read = (period: Period) =>
    getDatedText(getValueIn(view.series, iso3, period), (value) =>
      formatValue(value, view.indicator.valueStyle),
    );
  const from = read(measurement.basePeriod);
  const to = read(measurement.period);
  return from && to && { from, to };
}

export function getRank(measurements: Iterable<Measurement>, value: number): CountryRank {
  const known = [...measurements]
    .filter((measurement) => !isEstimate(measurement))
    .map((measurement) => measurement.value);
  const lower = known.filter((other) => other < value).length;
  const higher = known.filter((other) => other > value).length;
  return {
    fromLowest: lower + 1,
    fromHighest: higher + 1,
    tiedWith: known.length - lower - higher - 1,
    total: known.length,
  };
}

function compareValues(a: NeighbourValue, b: NeighbourValue): number {
  if (a.value === null || b.value === null) return Number(a.value === null) - Number(b.value === null);
  return a.value - b.value;
}

function getNeighbourValues(
  view: IndicatorView,
  iso3: string,
  neighbours: NeighbourIndex,
): NeighbourValue[] {
  return (neighbours.get(iso3) ?? [])
    .map((neighbour) => {
      const measurement = view.measurements.get(neighbour);
      if (!measurement) return { iso3: neighbour, value: null, text: null, isEstimate: false };
      return {
        iso3: neighbour,
        value: measurement.value,
        text: formatIndicatorValue(view.indicator, measurement.value),
        isEstimate: isEstimate(measurement),
      };
    })
    .sort(compareValues);
}

function getLatestText(
  series: Series | undefined,
  iso3: string,
  format: ValueFormatter,
): DatedText | null {
  return series ? getDatedText(getLatest(series, iso3), format) : null;
}

function getFacts(view: IndicatorView, iso3: string, allSeries: SeriesByCode): CountryFact[] {
  const { annual } = getHistoryCodes(view.indicator);
  const levels = INDICATORS.filter(
    ({ kind, measure, seriesCode }) =>
      kind === 'level' && measure.type === 'latest' && seriesCode !== annual,
  );
  return [
    ...levels.map((indicator) => ({
      id: indicator.id,
      name: indicator.name,
      latest: getLatestText(allSeries.get(indicator.seriesCode), iso3, (value) =>
        formatIndicatorValue(indicator, value),
      ),
    })),
    {
      id: 'population',
      name: 'Population',
      latest: getLatestText(allSeries.get(POPULATION_SERIES_CODE), iso3, formatPopulation),
    },
  ];
}

function hasValue({ value }: PeriodValue): boolean {
  return value !== null;
}

function getAnnualHistory(series: Series, iso3: string): CountryHistory | null {
  const country = getHistory(series, iso3);
  return country.some(hasValue) ? { country, world: getHistory(series, WORLD_CODE) } : null;
}

function getQuarterlyHistory(series: Series, iso3: string): QuarterlyHistory | null {
  const quarters = getHistory(series, iso3).filter(({ period }) => period >= FIRST_CHART_QUARTER);
  const country = quarters.slice(0, quarters.findLastIndex(hasValue) + 1);
  if (country.length === 0) return null;
  return {
    country,
    yearEarlier: country.map(({ period }) => getValueIn(series, iso3, getYearEarlier(period))),
  };
}

function getHistories(
  view: IndicatorView,
  iso3: string,
  allSeries: SeriesByCode,
): CountryHistories {
  const codes = getHistoryCodes(view.indicator);
  const find = (code: string) => (code === view.series.code ? view.series : allSeries.get(code));
  const annual = find(codes.annual);
  const quarterly = codes.quarterly === null ? undefined : find(codes.quarterly);
  return {
    annual: annual ? getAnnualHistory(annual, iso3) : null,
    quarterly: quarterly ? getQuarterlyHistory(quarterly, iso3) : null,
  };
}

export function buildCountryView(
  view: IndicatorView,
  iso3: string,
  neighbours: NeighbourIndex,
  allSeries: SeriesByCode,
): CountryView {
  const measurement = view.measurements.get(iso3) ?? null;
  const isRanked = measurement !== null && !isEstimate(measurement);
  return {
    iso3,
    measurement,
    headline: getHeadline(view, iso3),
    change: getChangeEnds(view, iso3, measurement),
    rank: isRanked ? getRank(view.measurements.values(), measurement.value) : null,
    histories: getHistories(view, iso3, allSeries),
    neighbours: getNeighbourValues(view, iso3, neighbours),
    facts: getFacts(view, iso3, allSeries),
  };
}
