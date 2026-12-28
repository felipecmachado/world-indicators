import type { IndicatorLens, IndicatorView } from '../indicators';

export interface BandChoice {
  scaleId: string | null;
  indexes: readonly number[];
}

export type IsHighlighted = (iso3: string) => boolean;

export const NO_BANDS: BandChoice = { scaleId: null, indexes: [] };

export function getScaleId({ indicator, windowYears }: IndicatorLens): string {
  return `${indicator.id} ${windowYears ?? 'level'}`;
}

export function toggleBand({ scaleId, indexes }: BandChoice, index: number): BandChoice {
  return {
    scaleId,
    indexes: indexes.includes(index)
      ? indexes.filter((pressed) => pressed !== index)
      : [...indexes, index],
  };
}

export function createIsHighlighted(
  view: IndicatorView | null,
  indexes: readonly number[],
  members: readonly string[],
): IsHighlighted | null {
  if (members.length === 0 && indexes.length === 0) return null;
  const inside = new Set(members);
  return (iso3) => {
    const band = view?.getBandIndex(iso3) ?? null;
    return (
      (inside.size === 0 || inside.has(iso3)) &&
      (indexes.length === 0 || (band !== null && indexes.includes(band)))
    );
  };
}

export function listHighlighted(
  view: IndicatorView,
  indexes: readonly number[],
  members: readonly string[],
): string[] | null {
  if (indexes.length === 0) return null;
  const isHighlighted = createIsHighlighted(view, indexes, members);
  return [...view.measurements.keys()].filter((iso3) => isHighlighted?.(iso3));
}

export function countHighlighted(
  { bands, measurements, getBandIndex }: IndicatorView,
  indexes: readonly number[],
  members: readonly string[],
): number {
  if (members.length === 0) {
    return indexes.reduce((total, index) => total + bands[index].countryCount, 0);
  }
  const inside = new Set(members);
  return [...measurements.keys()].filter((iso3) => {
    const band = getBandIndex(iso3);
    return inside.has(iso3) && band !== null && indexes.includes(band);
  }).length;
}
