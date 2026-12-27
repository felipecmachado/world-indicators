import type { Messages } from '../i18n/messages';
import type { TwoSidesPhrase } from '../i18n/phrases';
import { formatFloor, getPeriodLabel } from './format';
import type { IndicatorView } from './indicatorView';
import { listKinds } from './kinds';
import {
  getOutputKind,
  hasChangeMap,
  hasLevelMap,
  hasModeSwitch,
  isGrowth,
  isOutput,
  isStatusIndicatorId,
} from './lens';
import type { Period, PeriodSpan } from './periods';
import { WORLD_CODE } from './series';
import type { Indicator, KindMark, Series } from './types';
import { capitalize } from './wording';

export interface SeriesFacts {
  series: Series;
  first: Period;
  span: PeriodSpan;
  countryCount: number;
  hasSharedPrice: boolean;
}

export interface Explanation {
  kinds: KindMark[];
  measures: string;
  reading: string;
  origin: string | null;
  keepInMind: string;
}

function findFirstPeriod({ periods, values }: Series): Period {
  const countries = Object.entries(values).filter(([code]) => code !== WORLD_CODE);
  const hasFigure = (index: number) => countries.some(([, row]) => row[index] !== null);
  return periods.find((_, index) => hasFigure(index)) ?? periods[0];
}

export function getSeriesFacts({
  series,
  span,
  withData,
  repeatedCount,
}: IndicatorView): SeriesFacts {
  return {
    series,
    first: findFirstPeriod(series),
    span,
    countryCount: withData - repeatedCount,
    hasSharedPrice: repeatedCount > 0,
  };
}

function describeLevelColors(messages: Messages, indicator: Indicator): string {
  if (isOutput(indicator)) return messages.shareColors[getOutputKind(indicator)];
  if (!isGrowth(indicator)) {
    return hasModeSwitch(indicator) ? messages.darkerIsHigher : messages.onlyDarkerIsHigher;
  }
  const { low, high } = messages.indicators[indicator.id];
  const sides: TwoSidesPhrase = {
    side: indicator.change.goodDirection ?? 'neither',
    low: low.toLowerCase(),
    high: high.toLowerCase(),
  };
  return hasModeSwitch(indicator)
    ? messages.describeTwoSides(sides)
    : messages.describeOnlySides(sides);
}

function describeReading(messages: Messages, indicator: Indicator): string {
  if (isStatusIndicatorId(indicator.id)) {
    const { rules, names, describeReading: describeFirst } = messages.statuses;
    const first = indicator.statuses?.[0] ?? 'legal';
    return `${rules[indicator.id]} ${describeFirst(names[first])}`;
  }
  const { goodDirection, valueStyle } = indicator.change;
  const side = goodDirection ?? 'neither';
  const isPercent = valueStyle === 'percent-change';
  const sentences = [messages.betterSides[side]];
  const note = messages.readingNotes[indicator.id];
  if (note !== undefined) sentences.push(note);
  if (hasModeSwitch(indicator)) {
    sentences.push(messages.describeChangeColors(side, isPercent));
  } else if (hasChangeMap(indicator)) {
    sentences.push(capitalize(messages.describeOnlyChangeColors(side, isPercent)));
  }
  sentences.push(
    hasLevelMap(indicator) ? describeLevelColors(messages, indicator) : messages.noLevelMap,
  );
  if (indicator.reportingFloor !== undefined) {
    sentences.push(messages.describeFloorReading(formatFloor(messages, indicator)));
  }
  return sentences.join(' ');
}

function formatMonth({ locale }: Messages, date: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}

function describePace(messages: Messages, { timing }: Indicator, facts: SeriesFacts): string {
  const first = getPeriodLabel(messages, facts.first);
  if (timing.type === 'sparse') return messages.describeSparsePace(first);
  return timing.type === 'quarterly'
    ? messages.describeQuarterlyPace(first)
    : messages.describeYearlyPace(first, getPeriodLabel(messages, facts.span.to));
}

function describeOrigin(messages: Messages, indicator: Indicator, facts: SeriesFacts): string {
  const { series, span, countryCount, hasSharedPrice } = facts;
  const source = `${capitalize(messages.sources[series.source])}.`;
  if (isStatusIndicatorId(indicator.id)) {
    return [
      source,
      messages.statuses.describePace(facts.first, span.to, countryCount),
      messages.statuses.updates[indicator.id](formatMonth(messages, series.updated)),
    ].join(' ');
  }
  const notice = messages.sourceNotices[series.source];
  const sentences = [
    source,
    describePace(messages, indicator, facts),
    messages.describeLatestMap({
      countryCount,
      from: span.from && getPeriodLabel(messages, span.from),
      to: getPeriodLabel(messages, span.to),
      isEuroAreaOnce: hasSharedPrice,
    }),
    messages.describeUpdate(formatMonth(messages, series.updated)),
  ];
  return (notice === undefined ? sentences : [...sentences, notice]).join(' ');
}

export function explainIndicator(
  messages: Messages,
  indicator: Indicator,
  facts: SeriesFacts | null,
): Explanation {
  const { measures, keepInMind } = messages.explanations[indicator.id];
  return {
    kinds: listKinds(indicator),
    measures,
    reading: describeReading(messages, indicator),
    origin: facts && describeOrigin(messages, indicator, facts),
    keepInMind,
  };
}
