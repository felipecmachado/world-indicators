import type { ChangeEndPhrase, Direction, RankPhrase } from '../i18n/phrases';
import type { Messages } from '../i18n/messages';
import { getHistoryCodes, INDICATORS } from './catalogue';
import {
  needsBothPeriods,
  type ChangeEnds,
  type CountryRank,
  type CountryView,
  type DatedText,
  type Headline,
} from './countryView';
import {
  formatMagnitude,
  formatRangeStart,
  formatThreshold,
  formatWithUnit,
  getPeriodLabel,
  withUnit,
} from './format';
import type { IndicatorView } from './indicatorView';
import type { Measurement } from './measurements';
import { isGrowth, isQuarterly, isSparse } from './lens';
import type { Period, PeriodSpan } from './periods';
import type { Indicator, IndicatorLens } from './types';

type PhraseEnds = Record<'from' | 'to', ChangeEndPhrase>;

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function getDirection(value: number): Direction {
  return value < 0 ? 'fall' : 'rise';
}

function rankFrom(
  { estimateCount }: IndicatorView,
  position: number,
  { tiedWith, total }: CountryRank,
): RankPhrase {
  return {
    position,
    tiedWith,
    total,
    isBehindMost: position > total / 2,
    isSurveyOnly: estimateCount > 0,
  };
}

function rankMove(view: IndicatorView, value: number, rank: CountryRank): RankPhrase {
  return rankFrom(view, value < 0 ? rank.fromLowest : rank.fromHighest, rank);
}

function describeEnd(messages: Messages, { lens: { indicator } }: IndicatorView, end: DatedText): string {
  return withUnit(messages, end.text, end.value, indicator.valueStyle);
}

function describeEnds(
  messages: Messages,
  view: IndicatorView,
  { from, to }: ChangeEnds,
): PhraseEnds {
  const { indicator } = view.lens;
  const isDated = needsBothPeriods(view) || isQuarterly(indicator);
  const label = ({ period }: DatedText) => (isDated ? getPeriodLabel(messages, period) : null);
  return {
    from: {
      value: formatRangeStart(messages, from.value, indicator.valueStyle),
      period: label(from),
    },
    to: { value: describeEnd(messages, view, to), period: label(to) },
  };
}

function isSteady({ from, to }: ChangeEnds): boolean {
  return from.text === to.text;
}

function describeAmount(messages: Messages, { valueStyle }: IndicatorLens, value: number): string | null {
  return valueStyle === 'percent-change' ? formatMagnitude(messages, value, valueStyle) : null;
}

function describeChange(
  messages: Messages,
  view: IndicatorView,
  value: number,
  change: ChangeEnds,
  rank: CountryRank,
): string {
  const { lens } = view;
  const { from, to } = change;
  if (isSteady(change)) {
    return messages.describeSteady({
      indicatorId: lens.indicator.id,
      value: describeEnd(messages, view, to),
      from: getPeriodLabel(messages, from.period),
      to: getPeriodLabel(messages, to.period),
    });
  }
  return messages.describeChange({
    indicatorId: lens.indicator.id,
    direction: getDirection(value),
    amount: describeAmount(messages, lens, value),
    ...describeEnds(messages, view, change),
    rank: rankMove(view, value, rank),
  });
}

function describeGrowth(
  messages: Messages,
  view: IndicatorView,
  value: number,
  period: Period,
  rank: CountryRank,
): string {
  const { id, valueStyle } = view.lens.indicator;
  const amount = formatMagnitude(messages, value, valueStyle);
  const label = getPeriodLabel(messages, period);
  if (amount === formatMagnitude(messages, 0, valueStyle)) {
    return messages.describeStandstill(id, label);
  }
  return messages.describeGrowth({
    indicatorId: id,
    direction: getDirection(value),
    value: amount,
    period: label,
    rank: rankMove(view, value, rank),
  });
}

function describeLevel(
  messages: Messages,
  view: IndicatorView,
  value: number,
  period: Period,
  rank: CountryRank,
): string {
  const isNearTop = rank.fromHighest <= rank.fromLowest;
  return messages.describeLevel({
    indicatorId: view.lens.indicator.id,
    value: formatWithUnit(messages, view.lens.indicator, value),
    period: getPeriodLabel(messages, period),
    end: isNearTop ? 'highest' : 'lowest',
    rank: rankFrom(view, isNearTop ? rank.fromHighest : rank.fromLowest, rank),
  });
}

function describeEstimate(
  messages: Messages,
  view: IndicatorView,
  headline: Headline,
  change: ChangeEnds | null,
  measurement: Measurement,
): string {
  const { indicator } = view.lens;
  const indicatorId = indicator.id;
  const estimatedPeriods = measurement.estimatedPeriods.map((period) =>
    getPeriodLabel(messages, period),
  );
  if (!change) {
    return messages.describeEstimatedLevel({
      indicatorId,
      value: formatWithUnit(messages, indicator, headline.value),
      period: getPeriodLabel(messages, measurement.period),
      estimatedPeriods,
    });
  }
  if (isSteady(change)) {
    return messages.describeEstimatedSteady({
      indicatorId,
      value: describeEnd(messages, view, change.to),
      from: getPeriodLabel(messages, change.from.period),
      to: getPeriodLabel(messages, change.to.period),
      estimatedPeriods,
    });
  }
  return messages.describeEstimatedChange({
    indicatorId,
    direction: getDirection(headline.value),
    ...describeEnds(messages, view, change),
    estimatedPeriods,
  });
}

function describeMeasurement(
  messages: Messages,
  view: IndicatorView,
  { rank, change }: CountryView,
  headline: Headline,
  measurement: Measurement,
): string {
  const { period } = measurement;
  if (!rank) return describeEstimate(messages, view, headline, change, measurement);
  if (change) return describeChange(messages, view, headline.value, change, rank);
  return isGrowth(view.lens.indicator)
    ? describeGrowth(messages, view, headline.value, period, rank)
    : describeLevel(messages, view, headline.value, period, rank);
}

export function describeCountry(
  messages: Messages,
  view: IndicatorView,
  country: CountryView,
): string | null {
  const { headline, measurement } = country;
  if (!headline || !measurement) return null;
  const sentence = describeMeasurement(messages, view, country, headline, measurement);
  if (measurement.breakPeriods.length === 0) return sentence;
  const breaks = measurement.breakPeriods.map((period) => getPeriodLabel(messages, period));
  return `${sentence} ${messages.describeBreaks(breaks)}`;
}

export function describeHeadline({ text, caption }: Headline): string {
  return `${text} ${caption}`;
}

export function markEstimate(messages: Messages, text: string, isEstimate: boolean): string {
  return isEstimate ? messages.markEstimate(text) : text;
}

export function describeUnit(messages: Messages, lens: IndicatorLens, span: PeriodSpan): string {
  const { indicator, windowYears, valueStyle } = lens;
  const { unit: levelUnit } = messages.indicators[indicator.id];
  const unit = windowYears === null ? levelUnit : messages.changeUnits[valueStyle];
  const to = getPeriodLabel(messages, span.to);
  if (span.from === null) return `${capitalize(unit)}, ${to}`;
  const from = getPeriodLabel(messages, span.from);
  if (isQuarterly(indicator)) {
    const shownUnit = windowYears === null ? unit : messages.onYearEarlier(unit);
    return messages.describeQuarterUnit(from, to, shownUnit);
  }
  if (!isSparse(indicator)) return messages.describeChangeUnit(from, to, unit);
  const figure = capitalize(messages.describeLatestFigure(from, to));
  return windowYears === null
    ? `${figure}, ${unit}`
    : `${figure}, ${messages.againstYearsEarlier(windowYears)}, ${unit}`;
}

export function describeBandRange(
  messages: Messages,
  lens: IndicatorLens,
  from: number | null,
  to: number | null,
): string {
  const format = (threshold: number | null) =>
    threshold === null ? null : formatThreshold(messages, lens, threshold);
  return messages.describeRange(format(from), format(to));
}

export function getSeriesTitle({ indicators }: Messages, indicator: Indicator): string {
  const { annual } = getHistoryCodes(indicator);
  const source = INDICATORS.find(({ seriesCode }) => seriesCode === annual);
  return indicators[source?.id ?? indicator.id].name;
}

export function describeMissing(messages: Messages, { lens, isLatest }: IndicatorView): string {
  if (lens.windowYears !== null) return messages.noChangeData;
  return isLatest ? messages.noIndicatorData : messages.noPeriodData;
}
