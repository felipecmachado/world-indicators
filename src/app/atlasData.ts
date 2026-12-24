import type { Country, WorldTopology } from '../data/types';
import {
  buildIndicatorView,
  createLevelLens,
  getCountryCodes,
  getCoverage,
  INDICATORS,
  type Coverage,
  type IndicatorView,
  type PeriodSpan,
  type Series,
  type SeriesByCode,
} from '../indicators';
import { getPastYear, type ResolvedView } from './viewChoice';

export type CountriesByCode = ReadonlyMap<string, Country>;

export interface IndicatorData {
  series: Series;
  coverage: Coverage;
  levelSpan: PeriodSpan;
}

export interface AtlasData {
  countryCodes: string[];
  byIndicator: ReadonlyMap<string, IndicatorData>;
}

export function indexCountries(topology: WorldTopology): CountriesByCode {
  const countries = topology.objects.countries.geometries.flatMap(({ properties }) =>
    properties && 'iso3' in properties ? [properties] : [],
  );
  return new Map(countries.map((country) => [country.iso3, country]));
}

export function buildData(topology: WorldTopology, allSeries: SeriesByCode): AtlasData {
  const countryCodes = getCountryCodes(topology);
  const byIndicator = new Map(
    INDICATORS.flatMap((indicator): [string, IndicatorData][] => {
      const series = allSeries.get(indicator.seriesCode);
      if (!series) return [];
      const { span } = buildIndicatorView(createLevelLens(indicator), series, countryCodes);
      const coverage = getCoverage(indicator, series, countryCodes);
      return [[indicator.id, { series, coverage, levelSpan: span }]];
    }),
  );
  return { countryCodes, byIndicator };
}

export function buildView(
  resolved: ResolvedView,
  { countryCodes, byIndicator }: AtlasData,
): IndicatorView | null {
  const { lens } = resolved;
  const data = byIndicator.get(lens.indicator.id);
  if (!data) return null;
  const pastYear = getPastYear(resolved);
  return buildIndicatorView(lens, data.series, countryCodes, pastYear === null ? null : `${pastYear}`);
}
