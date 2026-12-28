import type { Country, WorldTopology } from '../data/types';
import {
  buildIndicatorView,
  createLevelLens,
  getCountryCodes,
  getCoverage,
  getSeriesFacts,
  INDICATORS,
  type Coverage,
  type FigureSource,
  type Indicator,
  type IndicatorView,
  type Series,
  type SeriesByCode,
  type SeriesFacts,
  type SpansById,
} from '../indicators';
import { FIGURE_CODES } from './loadOrder';
import { getPastYear, resolveView, type MapChoice, type ResolvedView } from './viewChoice';

export type CountriesByCode = ReadonlyMap<string, Country>;

export interface IndicatorData {
  series: Series;
  coverage: Coverage;
  facts: SeriesFacts;
}

export type FactsById = ReadonlyMap<string, SeriesFacts>;

export interface AtlasData {
  countryCodes: string[];
  byIndicator: ReadonlyMap<string, IndicatorData>;
  facts: FactsById;
  spans: SpansById;
  figures: FigureSource;
}

export type LensChoice = Omit<MapChoice, 'year'>;

export interface YearView {
  resolved: ResolvedView;
  view: IndicatorView;
}

export type ReadYear = (year: number | null) => YearView;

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
    const view = buildIndicatorView(createLevelLens(indicator), series, countryCodes);
    const coverage = getCoverage(indicator, series, countryCodes);
    const data = { series, coverage, facts: getSeriesFacts(view) };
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
    const facts = new Map([...byIndicator].map(([id, data]) => [id, data.facts]));
    const spans = new Map([...facts].map(([id, { span }]) => [id, span]));
    return { countryCodes, byIndicator, facts, spans, figures: pickFigures(allSeries, spans) };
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

export function createYearReader(
  choice: LensChoice,
  { series, coverage }: IndicatorData,
  countryCodes: readonly string[],
): ReadYear {
  const known = new Map<number | null, YearView>();
  return (year) => {
    const resolved = resolveView({ ...choice, year }, coverage);
    const shownYear = resolved.chosenYear?.year ?? null;
    const built = known.get(shownYear) ?? {
      resolved,
      view: buildView(resolved, series, countryCodes),
    };
    known.set(shownYear, built);
    return built;
  };
}
