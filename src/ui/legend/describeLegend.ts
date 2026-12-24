import type { CountedBand, IndicatorView } from '../../indicators';

export function describeBand({ countryCount, rangeLabel }: CountedBand): string {
  return `${countryCount} ${countryCount === 1 ? 'country' : 'countries'}: ${rangeLabel}`;
}

export function describeReadout({ withData }: IndicatorView, band: CountedBand | null): string {
  if (band) return `${describeBand(band)}.`;
  return `${withData} countries with data. Pick a bar to read its band.`;
}

export function describeEstimates(
  { estimateCount, withData }: IndicatorView,
  isExpanded: boolean,
): string {
  return isExpanded ? `Estimate: ${estimateCount} of the ${withData} countries` : 'Estimate';
}

export function describeNoData({ withoutData }: IndicatorView, isExpanded: boolean): string {
  return isExpanded ? `No data: ${withoutData} countries and territories` : 'No data';
}

export function describeSource({ series }: IndicatorView): string {
  return `Source: ${series.source}`;
}
