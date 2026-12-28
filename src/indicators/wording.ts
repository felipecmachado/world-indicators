import type {
  BandMovePhrase,
  ChangeEndPhrase,
  Direction,
  RankPhrase,
  SharePhrase,
} from '../i18n/phrases';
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
  formatFloor,
  formatMagnitude,
  formatRangeStart,
  formatThreshold,
  formatThresholdSize,
  formatValue,
  formatWithUnit,
  getPeriodLabel,
  isShareShown,
  SMALLEST_SHOWN_SHARE,
  withUnit,
} from './format';
import type { IndicatorView } from './indicatorView';
import { hasFlooredEnd, hidesChange, isBelowFloor, type Measurement } from './measurements';
import {
  hasMarkedEstimates,
  hasStatuses,
  isAtFloor,
  isBalanceId,
  isGrowth,
  isOutputId,
  isProductId,
  isQuarterly,
  isSparse,
} from './lens';
import { joinPeriods, type Period, type PeriodSpan } from './periods';
import type { Indicator, IndicatorLens, OutputId } from './types';

const OPENS_WITH_SYMBOL = /^\p{Ll}*\p{Lu}/u;

type PhraseEnds = Record<'from' | 'to', ChangeEndPhrase>;

export function capitalize(text: string): string {
  if (OPENS_WITH_SYMBOL.test(text)) return text;
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

export function getDirection(value: number): Direction {
  return value < 0 ? 'fall' : 'rise';
}

function rankFrom(
  { lens, estimateCount, repeatedCount }: IndicatorView,
  position: number,
  { tiedWith, total }: CountryRank,
): RankPhrase {
  const isMarked = hasMarkedEstimates(lens.indicator);
  return {
    position,
    tiedWith,
    total,
    isBehindMost: position > total / 2,
    isSurveyOnly: estimateCount > 0 && !isMarked,
    isWithoutEstimates: estimateCount > 0 && isMarked,
    isProducersOnly: isProductId(lens.indicator.id),
    isEuroAreaOnce: repeatedCount > 0,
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

export function isUnmoved(messages: Messages, { valueStyle }: IndicatorLens, value: number): boolean {
  return formatMagnitude(messages, value, valueStyle) === formatMagnitude(messages, 0, valueStyle);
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
  const isSameText = isSteady(change);
  const amount = describeAmount(messages, lens, value);
  if (isSameText && (amount === null || isUnmoved(messages, lens, value))) {
    return messages.describeSteady({
      indicatorId: lens.indicator.id,
      value: describeEnd(messages, view, to),
      from: getPeriodLabel(messages, from.period),
      to: getPeriodLabel(messages, to.period),
    });
  }
  const ends = describeEnds(messages, view, change);
  return messages.describeChange({
    indicatorId: lens.indicator.id,
    direction: getDirection(value),
    amount,
    from: isSameText ? null : ends.from,
    to: ends.to,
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
  const isZero = amount === formatMagnitude(messages, 0, valueStyle);
  const phrase = {
    direction: getDirection(value),
    value: amount,
    period: label,
    rank: rankMove(view, value, rank),
  };
  if (isBalanceId(id)) {
    return isZero
      ? messages.describeEvenBalance(id, label)
      : messages.describeBalance({ indicatorId: id, ...phrase });
  }
  return isZero
    ? messages.describeStandstill(id, label)
    : messages.describeGrowth({ indicatorId: id, ...phrase });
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

function describeShare(messages: Messages, share: number): SharePhrase {
  const isBelow = !isShareShown(share);
  return {
    value: formatValue(messages, isBelow ? SMALLEST_SHOWN_SHARE : share, 'percent'),
    isBelow,
  };
}

function describeOutputTurn(
  messages: Messages,
  view: IndicatorView,
  indicatorId: OutputId,
  country: string,
  { from, to }: ChangeEnds,
): string {
  const hasStopped = to.value === 0;
  const end = hasStopped ? from : to;
  const phrase = {
    indicatorId,
    country,
    amount: end.text,
    value: describeEnd(messages, view, end),
    from: from.period,
    to: to.period,
  };
  return hasStopped
    ? messages.describeStoppedOutput(phrase)
    : messages.describeStartedOutput(phrase);
}

function describeOutput(
  messages: Messages,
  view: IndicatorView,
  country: string,
  { measurement, rank, change }: CountryView,
): string | null {
  const { indicator } = view.lens;
  const { id: indicatorId, valueStyle } = indicator;
  if (!measurement?.output || !isOutputId(indicatorId)) return null;
  const { value, period, basePeriod, output } = measurement;
  const { state, worldShare } = output;
  if (state === 'none') {
    return messages.describeNoOutput({ indicatorId, country, from: basePeriod, to: period });
  }
  if (change) {
    return state === 'producing'
      ? null
      : describeOutputTurn(messages, view, indicatorId, country, change);
  }
  if (rank === null || worldShare === null) return null;
  return messages.describeOutputLevel({
    indicatorId,
    country,
    amount: formatValue(messages, value, valueStyle),
    value: formatWithUnit(messages, indicator, value),
    period,
    share: describeShare(messages, worldShare),
    rank: rankFrom(view, rank.fromHighest, rank),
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
  const isMarked = hasMarkedEstimates(indicator);
  const estimatedPeriods = measurement.estimatedPeriods.map((period) =>
    getPeriodLabel(messages, period),
  );
  if (!change) {
    return messages.describeEstimatedLevel({
      indicatorId,
      value: formatWithUnit(messages, indicator, headline.value),
      period: getPeriodLabel(messages, measurement.period),
      isMarked,
      estimatedPeriods,
    });
  }
  if (isSteady(change)) {
    return messages.describeEstimatedSteady({
      indicatorId,
      value: describeEnd(messages, view, change.to),
      from: getPeriodLabel(messages, change.from.period),
      to: getPeriodLabel(messages, change.to.period),
      isMarked,
      estimatedPeriods,
    });
  }
  return messages.describeEstimatedChange({
    indicatorId,
    direction: getDirection(headline.value),
    ...describeEnds(messages, view, change),
    isMarked,
    estimatedPeriods,
  });
}

function describeFlooredChange(
  messages: Messages,
  view: IndicatorView,
  change: ChangeEnds,
  measurement: Measurement,
): string {
  const { indicator } = view.lens;
  const floor = formatFloor(messages, indicator);
  const ends = describeEnds(messages, view, change);
  const describeFlooredEnd = (end: DatedText, phrase: ChangeEndPhrase): ChangeEndPhrase =>
    isAtFloor(indicator, end.value) ? { ...phrase, value: messages.describeBelow(floor) } : phrase;
  if (hidesChange(measurement)) {
    return messages.describeHiddenChange({
      indicatorId: indicator.id,
      floor,
      from: change.from.period,
      to: change.to.period,
    });
  }
  return messages.describeFlooredChange({
    indicatorId: indicator.id,
    direction: getDirection(measurement.value),
    floor,
    from: describeFlooredEnd(change.from, ends.from),
    to: describeFlooredEnd(change.to, ends.to),
  });
}

function describeMeasurement(
  messages: Messages,
  view: IndicatorView,
  name: string,
  country: CountryView,
  headline: Headline,
  measurement: Measurement,
): string {
  const { rank, change } = country;
  const { period } = measurement;
  if (hasStatuses(view.lens.indicator)) {
    const count = view.bands[measurement.value].countryCount;
    return messages.statuses.describeCountry(count, period);
  }
  const outputSentence = describeOutput(messages, view, name, country);
  if (outputSentence !== null) return outputSentence;
  if (change && hasFlooredEnd(measurement)) {
    return describeFlooredChange(messages, view, change, measurement);
  }
  if (!rank) return describeEstimate(messages, view, headline, change, measurement);
  if (change) return describeChange(messages, view, headline.value, change, rank);
  if (isBelowFloor(measurement)) {
    return messages.describeFlooredLevel({
      indicatorId: view.lens.indicator.id,
      floor: formatFloor(messages, view.lens.indicator),
      period,
      countryCount: rank.tiedWith + 1,
      total: rank.total,
    });
  }
  return isGrowth(view.lens.indicator)
    ? describeGrowth(messages, view, headline.value, period, rank)
    : describeLevel(messages, view, headline.value, period, rank);
}

export function describeCountry(
  messages: Messages,
  view: IndicatorView,
  country: CountryView,
  name: string,
): string | null {
  const { headline, measurement } = country;
  if (!headline || !measurement) return null;
  const sentence = describeMeasurement(messages, view, name, country, headline, measurement);
  const { breakPeriods, isEuroArea } = measurement;
  const breaks = breakPeriods.map((period) => getPeriodLabel(messages, period));
  const notes = [
    breaks.length > 0 && messages.describeBreaks(breaks),
    messages.indicatorNotes[view.lens.indicator.id],
    isEuroArea && messages.euroAreaPriceNote,
  ].filter(Boolean);
  return [sentence, ...notes].join(' ');
}

export function describeHeadline({ text, caption }: Headline): string {
  return `${text} ${caption}`;
}

export function markEstimate(messages: Messages, text: string, isEstimate: boolean): string {
  return isEstimate ? messages.markEstimate(text) : text;
}

export function describeUnit(
  messages: Messages,
  lens: IndicatorLens,
  span: PeriodSpan | null,
  hasBothPeriods = false,
  isLatest = false,
): string {
  const { indicator, windowYears, valueStyle } = lens;
  const { unit: levelUnit } = messages.indicators[indicator.id];
  const changeUnit = messages.getChangeUnit(valueStyle, null) || messages.units.percent.trim();
  const unit = windowYears === null ? levelUnit : changeUnit;
  if (span === null) return capitalize(unit);
  const to = getPeriodLabel(messages, span.to);
  if (hasStatuses(indicator)) {
    return isLatest ? capitalize(messages.bar.latestStatus(to)) : messages.statuses.onLastDay(to);
  }
  if (span.from === null) {
    return `${capitalize(unit)}, ${isLatest ? messages.bar.latestFigure(to) : to}`;
  }
  const from = getPeriodLabel(messages, span.from);
  if (isQuarterly(indicator)) {
    const shownUnit = windowYears === null ? unit : messages.onYearEarlier(unit);
    return messages.describeQuarterUnit(from, to, shownUnit);
  }
  if (!isSparse(indicator)) {
    return messages.describeChangeUnit(from, hasBothPeriods ? to : null, unit);
  }
  const figure = capitalize(messages.describeLatestFigure(joinPeriods(from, to)));
  return windowYears === null
    ? `${figure}, ${unit}`
    : `${messages.describeSparseChangeUnit(windowYears, unit)}. ${figure}`;
}

export function getBandMove(
  messages: Messages,
  lens: IndicatorLens,
  from: number | null,
  to: number | null,
): BandMovePhrase {
  const format = (size: number | null, hasUnit: boolean) =>
    size === null ? null : formatThresholdSize(messages, lens, Math.abs(size), hasUnit);
  if (from !== null && from >= 0) {
    return { direction: 'rise', from: format(from, to === null), to: format(to, true) };
  }
  if (to !== null && to <= 0) {
    return { direction: 'fall', from: format(to, from === null), to: format(from, true) };
  }
  return { direction: null, from: null, to: format(to, true) };
}

export function describeBandRange(
  messages: Messages,
  lens: IndicatorLens,
  from: number | null,
  to: number | null,
): string {
  if (lens.windowYears !== null) {
    return messages.describeBandMove(getBandMove(messages, lens, from, to));
  }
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
