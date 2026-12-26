import type { Country, WorldTopology } from '../data/types';
import {
  buildIndicatorView,
  createLevelLens,
  getCountryCodes,
  getCoverage,
  INDICATORS,
  type Coverage,
  type FigureSource,
  type Indicator,
  type IndicatorView,
  type PeriodSpan,
  type Series,
  type SeriesByCode,
  type SpansById,
} from '../indicators';
import { FIGURE_CODES } from './loadOrder';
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
  spans: SpansById;
  figures: FigureSource;
}

export type BuildData = (allSeries: SeriesByCode) => AtlasData;

export function indexCountries(topology: WorldTopology): CountriesByCode {
  const countries = topology.objects.countries.geometries.flatMap(({ properties }) =>
    properties && 'iso3' in properties ? [properties] : [],
  );
  return new Map(countries.map((country) => [country.iso3, country]));
}

export function createDataBuilder(topology: WorldTopology): BuildData {
  const countryCodes = getCountryCodes(topology);
  const built = new Map<string, IndicatorData>();
  let figures: FigureSource = { allSeries: new Map(), spans: new Map() };

  const buildIndicator = (indicator: Indicator, series: Series): IndicatorData => {
    const known = built.get(indicator.id);
    if (known?.series === series) return known;
    const { span } = buildIndicatorView(createLevelLens(indicator), series, countryCodes);
    const coverage = getCoverage(indicator, series, countryCodes);
    const data = { series, coverage, levelSpan: span };
    built.set(indicator.id, data);
    return data;
  };

  const pickFigures = (allSeries: SeriesByCode, spans: SpansById): FigureSource => {
    if (FIGURE_CODES.every((code) => figures.allSeries.get(code) === allSeries.get(code))) {
      return figures;
    }
    const picked = FIGURE_CODES.flatMap((code): [string, Series][] => {
      const series = allSeries.get(code);
      return series ? [[code, series]] : [];
    });
    figures = { allSeries: new Map(picked), spans };
    return figures;
  };

  return (allSeries) => {
    const byIndicator = new Map(
      INDICATORS.flatMap((indicator): [string, IndicatorData][] => {
        const series = allSeries.get(indicator.seriesCode);
        return series ? [[indicator.id, buildIndicator(indicator, series)]] : [];
      }),
    );
    const spans = new Map([...byIndicator].map(([id, { levelSpan }]) => [id, levelSpan]));
    return { countryCodes, byIndicator, spans, figures: pickFigures(allSeries, spans) };
  };
}

export function buildView(
  resolved: ResolvedView,
  series: Series,
  countryCodes: readonly string[],
): IndicatorView {
  const pastYear = getPastYear(resolved);
  return buildIndicatorView(
    resolved.lens,
    series,
    countryCodes,
    pastYear === null ? null : `${pastYear}`,
  );
}
