import type { ChangeEndPhrase, Direction, RankPhrase } from '../i18n/phrases';
import type { Messages } from '../i18n/messages';
import { getHistoryCodes, INDICATORS } from './catalogue';
import type { ChangeEnds, CountryRank, CountryView, DatedText, Headline } from './countryView';
import {
  formatMagnitude,
  formatRangeStart,
  formatThreshold,
  getPeriodLabel,
} from './format';
import type { IndicatorView } from './indicatorView';
import type { Measurement } from './measurements';
import { isQuarterly } from './measures';
import type { Period, PeriodSpan } from './periods';
import type { Indicator } from './types';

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

function describeEnd(messages: Messages, { period, text }: DatedText): ChangeEndPhrase {
  return { value: text, period: getPeriodLabel(messages, period) };
}

function describeEnds(
  messages: Messages,
  { measure, valueStyle }: Indicator,
  { from, to }: ChangeEnds,
): Record<'from' | 'to', ChangeEndPhrase> {
  if (isQuarterly(measure)) {
    return { from: describeEnd(messages, from), to: describeEnd(messages, to) };
  }
  return {
    from: { value: formatRangeStart(messages, from.value, valueStyle), period: null },
    to: { value: to.text, period: null },
  };
}

function isSteady({ from, to }: ChangeEnds): boolean {
  return from.text === to.text;
}

function describeChange(
  messages: Messages,
  view: IndicatorView,
  value: number,
  change: ChangeEnds,
  rank: CountryRank,
): string {
  const { indicator } = view;
  const { from, to } = change;
  if (isSteady(change)) {
    return messages.describeSteady({
      indicatorId: indicator.id,
      value: to.text,
      from: getPeriodLabel(messages, from.period),
      to: getPeriodLabel(messages, to.period),
    });
  }
  return messages.describeChange({
    indicatorId: indicator.id,
    direction: getDirection(value),
    ...describeEnds(messages, indicator, change),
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
  const { id, valueStyle } = view.indicator;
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
  text: string,
  period: Period,
  rank: CountryRank,
): string {
  const isNearTop = rank.fromHighest <= rank.fromLowest;
  return messages.describeLevel({
    indicatorId: view.indicator.id,
    value: text,
    period: getPeriodLabel(messages, period),
    end: isNearTop ? 'highest' : 'lowest',
    rank: rankFrom(view, isNearTop ? rank.fromHighest : rank.fromLowest, rank),
  });
}

function describeEstimate(
  messages: Messages,
  { indicator }: IndicatorView,
  headline: Headline,
  change: ChangeEnds | null,
  measurement: Measurement,
): string {
  const indicatorId = indicator.id;
  const estimatedPeriods = measurement.estimatedPeriods.map((period) =>
    getPeriodLabel(messages, period),
  );
  if (indicator.scale.type === 'sequential' || !change) {
    return messages.describeEstimatedLevel({
      indicatorId,
      value: headline.text,
      period: getPeriodLabel(messages, measurement.period),
      estimatedPeriods,
    });
  }
  if (isSteady(change)) {
    return messages.describeEstimatedSteady({
      indicatorId,
      value: change.to.text,
      from: getPeriodLabel(messages, change.from.period),
      to: getPeriodLabel(messages, change.to.period),
      estimatedPeriods,
    });
  }
  return messages.describeEstimatedChange({
    indicatorId,
    direction: getDirection(headline.value),
    ...describeEnds(messages, indicator, change),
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
  if (view.indicator.scale.type === 'sequential') {
    return describeLevel(messages, view, headline.text, period, rank);
  }
  return change
    ? describeChange(messages, view, headline.value, change, rank)
    : describeGrowth(messages, view, headline.value, period, rank);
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

export function describeUnit(messages: Messages, indicator: Indicator, span: PeriodSpan): string {
  const { unit } = messages.indicators[indicator.id];
  const to = getPeriodLabel(messages, span.to);
  if (span.from === null) return `${capitalize(unit)}, ${to}`;
  const from = getPeriodLabel(messages, span.from);
  return isQuarterly(indicator.measure)
    ? messages.describeQuarterUnit(from, to, unit)
    : messages.describeChangeUnit(from, to, unit);
}

export function describeBandRange(
  messages: Messages,
  indicator: Indicator,
  from: number | null,
  to: number | null,
): string {
  const format = (threshold: number | null) =>
    threshold === null ? null : formatThreshold(messages, indicator, threshold);
  return messages.describeRange(format(from), format(to));
}

export function getSeriesTitle({ indicators }: Messages, indicator: Indicator): string {
  const { annual } = getHistoryCodes(indicator);
  const source = INDICATORS.find(
    ({ seriesCode, measure }) => seriesCode === annual && measure.type === 'latest',
  );
  return indicators[source?.id ?? indicator.id].name;
}
