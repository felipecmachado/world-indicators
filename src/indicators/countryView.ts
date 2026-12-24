import type { Messages } from '../i18n/messages';
import { getHistoryCodes, INDICATORS, POPULATION_SERIES_CODE } from './catalogue';
import {
  formatLevel,
  formatPopulation,
  formatShownValue,
  formatValue,
  getPeriodLabel,
} from './format';
import { readFigure, type FigureSource } from './figures';
import { isEstimate, type IndicatorView } from './indicatorView';
import { isGrowth, isQuarterly, isSparse } from './lens';
import type { Measurement } from './measurements';
import { getYearEarlier, type Period } from './periods';
import { getHistory, getLatest, getValueIn, WORLD_CODE } from './series';
import type {
  Indicator,
  IndicatorLens,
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

const FIRST_CHART_QUARTER: Period = '2016-Q1';

function describeWhen(
  messages: Messages,
  { valueStyle }: IndicatorLens,
  period: Period,
  value: number,
): string {
  const when = messages.inPeriod(getPeriodLabel(messages, period));
  return `${messages.getValueUnit(valueStyle, value)} ${when}`.trim();
}

export function needsBothPeriods({ lens: { indicator }, isLatest }: IndicatorView): boolean {
  return !isLatest || isSparse(indicator);
}

function describeSpan(
  messages: Messages,
  view: IndicatorView,
  from: Period,
  to: Period,
  value: number | null,
): string {
  const [start, end] = [from, to].map((period) => getPeriodLabel(messages, period));
  const span = needsBothPeriods(view)
    ? messages.betweenPeriods(start, end)
    : messages.sincePeriod(start);
  return `${messages.getChangeUnit(view.lens.valueStyle, value)} ${span}`.trim();
}

export function getComparisonPeriod(messages: Messages, view: IndicatorView): string {
  const { span, lens } = view;
  const { indicator, windowYears, valueStyle } = lens;
  const unit = messages.getChangeUnit(valueStyle, null);
  if (isQuarterly(indicator)) {
    return windowYears === null ? messages.latestQuarter : messages.onYearEarlier(unit);
  }
  if (span.from === null) return span.to;
  if (windowYears === null) return messages.describeLatestFigure(span.from, span.to);
  return isSparse(indicator)
    ? `${unit} ${messages.againstYearsEarlier(windowYears)}`
    : describeSpan(messages, view, span.from, span.to, null);
}

export function getHeadline(
  messages: Messages,
  view: IndicatorView,
  iso3: string,
): Headline | null {
  const measurement = view.measurements.get(iso3);
  if (!measurement) return null;
  const { value, period, basePeriod } = measurement;
  const caption =
    basePeriod === null
      ? describeWhen(messages, view.lens, period, value)
      : describeSpan(messages, view, basePeriod, period, value);
  return {
    value,
    text: formatShownValue(messages, view.lens, value),
    caption: isEstimate(measurement) ? messages.estimatedCaption(caption) : caption,
  };
}

function getDatedText(entry: PeriodValue | null, format: ValueFormatter): DatedText | null {
  if (entry === null || entry.value === null) return null;
  return { ...entry, value: entry.value, text: format(entry.value) };
}

export function getChangeEnds(
  messages: Messages,
  view: IndicatorView,
  iso3: string,
  measurement: Measurement | null,
): ChangeEnds | null {
  if (!measurement || measurement.basePeriod === null) return null;
  const read = (period: Period) =>
    getDatedText(getValueIn(view.series, iso3, period), (value) =>
      formatValue(messages, value, view.lens.indicator.valueStyle),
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
  messages: Messages,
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
        text: formatShownValue(messages, view.lens, measurement.value),
        isEstimate: isEstimate(measurement),
      };
    })
    .sort(compareValues);
}

export function getShownYear({ lens, span }: IndicatorView): Period | null {
  return isQuarterly(lens.indicator) ? null : span.to;
}

export function getLevelText(
  messages: Messages,
  indicator: Indicator,
  iso3: string,
  source: FigureSource,
  until: Period | null,
): DatedText | null {
  return getDatedText(readFigure(indicator, iso3, source, until), (value) =>
    formatLevel(messages, indicator, value),
  );
}

export function getPopulationText(
  messages: Messages,
  iso3: string,
  { allSeries }: FigureSource,
  until: Period | null,
): DatedText | null {
  const series = allSeries.get(POPULATION_SERIES_CODE);
  return getDatedText(series ? getLatest(series, iso3, null, until) : null, (value) =>
    formatPopulation(messages, value),
  );
}

function getFacts(
  messages: Messages,
  view: IndicatorView,
  iso3: string,
  source: FigureSource,
): CountryFact[] {
  const until = getShownYear(view);
  const { annual } = getHistoryCodes(view.lens.indicator);
  const levels = INDICATORS.filter(
    (indicator) =>
      !isQuarterly(indicator) && !isGrowth(indicator) && indicator.seriesCode !== annual,
  );
  return [
    ...levels.map((indicator) => ({
      id: indicator.id,
      name: messages.indicators[indicator.id].name,
      latest: getLevelText(messages, indicator, iso3, source, until),
    })),
    {
      id: 'population',
      name: messages.population,
      latest: getPopulationText(messages, iso3, source, until),
    },
  ];
}

function hasValue({ value }: PeriodValue): boolean {
  return value !== null;
}

function getAnnualHistory(series: Series, iso3: string): CountryHistory | null {
  const country = getHistory(series, iso3);
  const world = getHistory(series, WORLD_CODE);
  return country.some(hasValue) ? { country, world: world.some(hasValue) ? world : [] } : null;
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
  const codes = getHistoryCodes(view.lens.indicator);
  const find = (code: string) => (code === view.series.code ? view.series : allSeries.get(code));
  const annual = find(codes.annual);
  const quarterly = codes.quarterly === null ? undefined : find(codes.quarterly);
  return {
    annual: annual ? getAnnualHistory(annual, iso3) : null,
    quarterly: quarterly ? getQuarterlyHistory(quarterly, iso3) : null,
  };
}

export function buildCountryView(
  messages: Messages,
  view: IndicatorView,
  iso3: string,
  neighbours: NeighbourIndex,
  source: FigureSource,
): CountryView {
  const measurement = view.measurements.get(iso3) ?? null;
  const isRanked = measurement !== null && !isEstimate(measurement);
  return {
    iso3,
    measurement,
    headline: getHeadline(messages, view, iso3),
    change: getChangeEnds(messages, view, iso3, measurement),
    rank: isRanked ? getRank(view.measurements.values(), measurement.value) : null,
    histories: getHistories(view, iso3, source.allSeries),
    neighbours: getNeighbourValues(messages, view, iso3, neighbours),
    facts: getFacts(messages, view, iso3, source),
  };
}
