import type { Messages } from '../../i18n';
import {
  describeBandRange,
  formatSource,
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
  { lens, withData }: IndicatorView,
  band: CountedBand | null,
): string {
  return band
    ? `${describeBand(messages, lens, band)}.`
    : messages.describeCoverage(withData);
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

export function describeSource(messages: Messages, { series }: IndicatorView): string {
  return messages.describeSource(formatSource(messages, series));
}
