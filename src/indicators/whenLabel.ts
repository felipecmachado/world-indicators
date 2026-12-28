import type { Messages } from '../i18n';
import { needsBothPeriods } from './countryView';
import { getPeriodLabel } from './format';
import type { IndicatorView } from './indicatorView';
import { hasStatuses, isQuarterly, isSparse } from './lens';
import type { Period, PeriodSpan } from './periods';

export interface SpanEnds {
  from: Period;
  to: Period;
}

export interface WhenLabel {
  text: string;
  short: string;
}

export function getSpanEnds({ from, to }: PeriodSpan): SpanEnds {
  return { from: from ?? to, to };
}

function repeat(text: string): WhenLabel {
  return { text, short: text };
}

function describeFigure({ bar }: Messages, { lens, span, isLatest }: IndicatorView): WhenLabel {
  const { from, to } = getSpanEnds(span);
  if (hasStatuses(lens.indicator)) return { text: bar.statusOn(to), short: bar.figureIn(to) };
  if (from === to) return repeat(isLatest ? bar.latestFigure(to) : bar.figureIn(to));
  return isLatest
    ? { text: bar.latestFigures(from, to), short: bar.figuresFrom(from, to) }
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
