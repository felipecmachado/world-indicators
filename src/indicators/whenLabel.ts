import type { Messages } from '../i18n';
import { needsBothPeriods } from './countryView';
import { getPeriodLabel } from './format';
import type { IndicatorView } from './indicatorView';
import { hasLevelMap, hasStatuses, isQuarterly, isSparse } from './lens';
import type { Period, PeriodSpan } from './periods';
import type { Indicator } from './types';
import { getFigureKind, type FigureKind } from './whenOptions';

type LatestName = 'latestFigureOnly' | 'latestQuarterOnly' | 'latestStatusOnly';

const LATEST_NAMES: Record<FigureKind, LatestName> = {
  year: 'latestFigureOnly',
  latest: 'latestFigureOnly',
  quarter: 'latestQuarterOnly',
  law: 'latestStatusOnly',
};

export interface SpanEnds {
  from: Period;
  to: Period;
}

export interface WhenLabel {
  text: string;
  short: string;
}

export interface FigureOption {
  name: string;
  period: string | null;
}

export function getSpanEnds({ from, to }: PeriodSpan): SpanEnds {
  return { from: from ?? to, to };
}

function repeat(text: string): WhenLabel {
  return { text, short: text };
}

function describeFigure({ bar }: Messages, { lens, span, isLatest }: IndicatorView): WhenLabel {
  const { from, to } = getSpanEnds(span);
  if (hasStatuses(lens.indicator)) {
    return isLatest
      ? { text: bar.latestStatus(to), short: bar.latestFigure(to) }
      : { text: bar.statusOn(to), short: bar.figureIn(to) };
  }
  if (from === to) return repeat(isLatest ? bar.latestFigure(to) : bar.figureIn(to));
  return isLatest
    ? { text: bar.latestFigures(from, to), short: bar.shortLatestFigures }
    : repeat(bar.figuresFrom(from, to));
}

export function describeWhen(messages: Messages, view: IndicatorView): WhenLabel {
  const { bar } = messages;
  const { lens, span, isLatest } = view;
  const { indicator, windowYears } = lens;
  const { from, to } = getSpanEnds(span);
  if (isQuarterly(indicator)) {
    return windowYears === null
      ? repeat(bar.latestQuarter(getPeriodLabel(messages, to)))
      : { text: bar.changeOnYear, short: bar.shortChangeOnYear };
  }
  if (windowYears === null) return describeFigure(messages, view);
  if (isSparse(indicator)) {
    return {
      text: isLatest ? bar.changeOver(windowYears) : bar.pastChangeOver(windowYears, to),
      short: bar.shortChangeOver(windowYears),
    };
  }
  return needsBothPeriods(view)
    ? {
        text: bar.pastChange(from, to),
        short: bar.shortPastChange(from, to),
      }
    : { text: bar.changeSince(from), short: bar.shortChange(from) };
}

export function isPastFigure({ lens, isLatest }: IndicatorView): boolean {
  return lens.windowYears === null && !isLatest;
}

function describePastFigure({ bar }: Messages, indicator: Indicator, year: Period): string {
  if (hasStatuses(indicator)) return bar.lawOnLastDay(year);
  return isSparse(indicator) ? bar.figureUpTo(year) : bar.figureOfYear(year);
}

export function describeFigureOption(
  messages: Messages,
  view: IndicatorView,
  latest: PeriodSpan | null,
): FigureOption {
  const { bar } = messages;
  const { indicator } = view.lens;
  if (isPastFigure(view)) {
    return { name: describePastFigure(messages, indicator, view.span.to), period: null };
  }
  const name = bar[LATEST_NAMES[getFigureKind(indicator)]];
  if (latest === null || !hasLevelMap(indicator)) return { name, period: null };
  const { from, to } = getSpanEnds(latest);
  if (hasStatuses(indicator)) return { name, period: bar.lastDay(to) };
  const [first, last] = [from, to].map((period) => getPeriodLabel(messages, period));
  return { name, period: from === to ? last : bar.span(first, last) };
}
