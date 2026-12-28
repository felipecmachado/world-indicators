import { getHistoryCodes, INDICATORS } from './catalogue';
import { getLastYear } from './countryView';
import type { IndicatorView } from './indicatorView';
import {
  CHANGE_WINDOWS,
  hasChange,
  hasChangeMap,
  hasLevelMap,
  hasStatuses,
  isQuarterly,
  isSparse,
} from './lens';
import type { ChangeWindow, Indicator } from './types';

export type NoChangeReason = 'status' | 'surveys' | 'same-map';

export type FigureKind = 'year' | 'latest' | 'quarter' | 'law';

export type ChangeKind = 'since-year' | 'over-years' | 'on-year-earlier';

export interface SpanOption {
  windowYears: ChangeWindow;
  startYear: number | null;
  isOffered: boolean;
}

export interface FrequencyPair {
  annual: Indicator;
  quarterly: Indicator;
}

export interface WhenOptions {
  figure: FigureKind;
  hasFigure: boolean;
  change: ChangeKind;
  noChange: NoChangeReason | null;
  spans: readonly SpanOption[];
  frequencies: FrequencyPair | null;
}

function getNoChangeReason(indicator: Indicator): NoChangeReason | null {
  if (hasChangeMap(indicator)) return null;
  if (hasStatuses(indicator)) return 'status';
  return hasChange(indicator) ? 'same-map' : 'surveys';
}

export function getFigureKind(indicator: Indicator): FigureKind {
  if (isQuarterly(indicator)) return 'quarter';
  if (hasStatuses(indicator)) return 'law';
  return isSparse(indicator) ? 'latest' : 'year';
}

function getChangeKind(indicator: Indicator): ChangeKind {
  if (isQuarterly(indicator)) return 'on-year-earlier';
  return isSparse(indicator) ? 'over-years' : 'since-year';
}

function getFrequencies(indicator: Indicator): FrequencyPair | null {
  const { annual, quarterly } = getHistoryCodes(indicator);
  if (quarterly === null) return null;
  const [first, second] = [annual, quarterly].map((code) =>
    INDICATORS.find(({ seriesCode }) => seriesCode === code),
  );
  return first && second ? { annual: first, quarterly: second } : null;
}

export function getWhenOptions(
  view: IndicatorView,
  windows: readonly ChangeWindow[],
): WhenOptions {
  const { indicator } = view.lens;
  const noChange = getNoChangeReason(indicator);
  const lastYear = getLastYear(view);
  const hasSpans = noChange === null && !isQuarterly(indicator);
  return {
    figure: getFigureKind(indicator),
    hasFigure: hasLevelMap(indicator),
    change: getChangeKind(indicator),
    noChange,
    spans: hasSpans
      ? CHANGE_WINDOWS.map((windowYears) => ({
          windowYears,
          startYear: lastYear === null ? null : lastYear - windowYears,
          isOffered: windows.includes(windowYears),
        }))
      : [],
    frequencies: getFrequencies(indicator),
  };
}
