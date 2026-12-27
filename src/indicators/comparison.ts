import type { Messages } from '../i18n/messages';
import {
  getLevelText,
  getPopulationText,
  getShownYear,
  type DatedText,
} from './countryView';
import { formatMeasurement, getPeriodLabel } from './format';
import type { FigureSource } from './figures';
import type { IndicatorView } from './indicatorView';
import { INDICATORS, POPULATION_SERIES_CODE } from './catalogue';
import {
  createChangeLens,
  createLevelLens,
  hasLevelMap,
  hasStatuses,
  isOutput,
  isQuarterly,
} from './lens';
import { isEstimate, planMeasure, type Measurement } from './measurements';
import { describeStatus } from './statusWording';
import type { ChangeWindow, Indicator, IndicatorId, IndicatorLens } from './types';

export interface ComparisonCell {
  iso3: string;
  text: string | null;
  period: string | null;
  isEstimate: boolean;
}

export interface ComparisonRow {
  id: string;
  label: string;
  cells: ComparisonCell[];
  isPending: boolean;
}

export interface ComparisonRequest {
  view: IndicatorView;
  codes: readonly string[];
  changeWindow: ChangeWindow | null;
  countryCodes: readonly string[];
  source: FigureSource;
}

type ReadCell = (iso3: string) => ComparisonCell;

type LabelRow = (period: string | null) => string;

export const COMPARED_LEVELS: readonly IndicatorId[] = [
  'gdp-per-capita',
  'inflation',
  'life-expectancy',
  'fertility',
  'median-age',
];

function buildRow(id: string, codes: readonly string[], label: LabelRow, read: ReadCell): ComparisonRow {
  const cells = codes.map(read);
  const periods = new Set(cells.flatMap(({ period }) => (period === null ? [] : [period])));
  const [shared] = periods;
  if (periods.size > 1) return { id, label: label(null), cells, isPending: false };
  return {
    id,
    label: label(shared ?? null),
    cells: cells.map((cell) => ({ ...cell, period: null })),
    isPending: false,
  };
}

function buildSourceRow(
  id: string,
  { codes, source }: ComparisonRequest,
  seriesCode: string,
  name: string,
  read: ReadCell,
): ComparisonRow {
  const isPending = !source.allSeries.has(seriesCode);
  return { ...buildRow(id, codes, labelLevel(name), read), isPending };
}

function toCell(messages: Messages, iso3: string, figure: DatedText | null): ComparisonCell {
  return {
    iso3,
    text: figure?.text ?? null,
    period: figure && getPeriodLabel(messages, figure.period),
    isEstimate: figure?.isEstimate ?? false,
  };
}

function labelLevel(name: string): LabelRow {
  return (period) => (period === null ? name : `${name}, ${period}`);
}

function nameLevel({ indicators, changeUnits }: Messages, indicator: Indicator): string {
  const { name } = indicators[indicator.id];
  return isOutput(indicator) ? `${name}, ${changeUnits[indicator.valueStyle]}` : name;
}

function labelChange(messages: Messages, { indicator, valueStyle }: IndicatorLens, years: ChangeWindow): LabelRow {
  const unit = messages.getChangeUnit(valueStyle, null);
  if (isQuarterly(indicator)) return () => messages.changeOnYearEarlier(unit);
  return (period) =>
    period === null ? messages.changeOverYears(years, unit) : messages.changeBetween(period, unit);
}

function describePeriods(messages: Messages, { period, basePeriod }: Measurement): string {
  const end = getPeriodLabel(messages, period);
  return basePeriod === null ? end : `${getPeriodLabel(messages, basePeriod)} → ${end}`;
}

function createMeasureCell(messages: Messages, lens: IndicatorLens, request: ComparisonRequest): ReadCell {
  const { view, countryCodes } = request;
  const chosenYear = view.isLatest ? null : view.span.to;
  const plan = planMeasure(lens, view.series, countryCodes, chosenYear);
  return (iso3) => {
    const measurement = plan?.measure(iso3) ?? null;
    if (!measurement) return toCell(messages, iso3, null);
    return {
      iso3,
      text:
        describeStatus(messages, lens.indicator, view.series, iso3, measurement.period) ??
        formatMeasurement(messages, lens, measurement),
      period: describePeriods(messages, measurement),
      isEstimate: isEstimate(measurement),
    };
  };
}

export function buildComparison(messages: Messages, request: ComparisonRequest): ComparisonRow[] {
  const { view, codes, changeWindow, source } = request;
  const { indicator } = view.lens;
  const until = getShownYear(view);
  const level = createLevelLens(indicator);
  const change = changeWindow === null || hasStatuses(indicator) ? null : createChangeLens(indicator, changeWindow);
  const others = INDICATORS.filter(
    ({ id, seriesCode }) => COMPARED_LEVELS.includes(id) && seriesCode !== indicator.seriesCode,
  );
  return [
    ...(hasLevelMap(indicator)
      ? [
          buildRow(
            'level',
            codes,
            labelLevel(nameLevel(messages, indicator)),
            createMeasureCell(messages, level, request),
          ),
        ]
      : []),
    ...(change && changeWindow !== null
      ? [
          buildRow(
            'change',
            codes,
            labelChange(messages, change, changeWindow),
            createMeasureCell(messages, change, request),
          ),
        ]
      : []),
    ...others.map((other) =>
      buildSourceRow(other.id, request, other.seriesCode, nameLevel(messages, other), (iso3) =>
        toCell(messages, iso3, getLevelText(messages, other, iso3, source, until)),
      ),
    ),
    ...(indicator.seriesCode === POPULATION_SERIES_CODE
      ? []
      : [
          buildSourceRow(
            'population',
            request,
            POPULATION_SERIES_CODE,
            messages.population,
            (iso3) => toCell(messages, iso3, getPopulationText(messages, iso3, source, until)),
          ),
        ]),
  ];
}
