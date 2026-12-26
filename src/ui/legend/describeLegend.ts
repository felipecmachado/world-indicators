import type { Messages } from '../../i18n';
import {
  describeBandRange,
  formatFloor,
  formatSource,
  formatWithUnit,
  getOutputKind,
  type CountedBand,
  type IndicatorLens,
  type IndicatorView,
} from '../../indicators';

export function describeBand(
  messages: Messages,
  lens: IndicatorLens,
  { countryCount, from, to }: CountedBand,
): string {
  return messages.describeBand(countryCount, describeBandRange(messages, lens, from, to));
}

export function describeReadout(
  messages: Messages,
  { lens, withData, noOutputCount, repeatedCount }: IndicatorView,
  band: CountedBand | null,
): string {
  if (band) return `${describeBand(messages, lens, band)}.`;
  return getOutputKind(lens.indicator) === 'production'
    ? messages.describeProducers(withData - noOutputCount)
    : messages.describeCoverage(withData - repeatedCount);
}

export function describeEuroArea(
  messages: Messages,
  { repeatedCount }: IndicatorView,
): string | null {
  return repeatedCount === 0 ? null : messages.countEuroArea(repeatedCount + 1);
}

export function describeEstimates(
  messages: Messages,
  { estimateCount, withData }: IndicatorView,
  isExpanded: boolean,
): string {
  return isExpanded ? messages.countEstimates(estimateCount, withData) : messages.estimate;
}

export function describeNoData(
  messages: Messages,
  { withoutData }: IndicatorView,
  isExpanded: boolean,
): string {
  return isExpanded ? messages.countNoData(withoutData) : messages.noData;
}

export function describeNoOutput(
  messages: Messages,
  { lens, noOutputCount }: IndicatorView,
  isExpanded: boolean,
): string {
  const kind = getOutputKind(lens.indicator);
  return isExpanded
    ? messages.countNoOutput(kind, noOutputCount)
    : messages.outputStates[kind].none;
}

export function describeBelowFloor(
  messages: Messages,
  { lens, belowFloorCount }: IndicatorView,
  isExpanded: boolean,
): string {
  const floor = formatFloor(messages, lens.indicator);
  return isExpanded
    ? messages.countBelowFloor(floor, belowFloorCount)
    : messages.belowFloor(floor);
}

export function describeWorldOutput(
  messages: Messages,
  { lens, span, worldOutput }: IndicatorView,
): string | null {
  return worldOutput === null
    ? null
    : messages.describeWorldOutput(formatWithUnit(messages, lens.indicator, worldOutput), span.to);
}

export function describeSource(messages: Messages, { series }: IndicatorView): string {
  return messages.describeSource(formatSource(messages, series));
}
