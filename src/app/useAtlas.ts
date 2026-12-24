import { useMemo, useState } from 'react';
import type { Country, World, WorldTopology } from '../data/types';
import {
  buildCountryView,
  buildIndicatorView,
  buildNeighbourIndex,
  describeHeadline,
  findIndicator,
  getCountryCodes,
  getHeadline,
  INDICATORS,
  type CountryView,
  type Indicator,
  type IndicatorView,
  type SeriesByCode,
} from '../indicators';
import type { GetDetail } from '../map/WorldMap';
import type { GetFill } from '../map/mapLayers';
import { politicalFill } from '../theme/palette';
import { useAllSeries } from './useAllSeries';

export type CountriesByCode = ReadonlyMap<string, Country>;

export type PeriodsById = ReadonlyMap<string, string>;

export interface SelectedCountry {
  country: Country;
  view: CountryView;
}

export interface Atlas {
  indicator: Indicator;
  view: IndicatorView | null;
  periods: PeriodsById;
  countries: CountriesByCode;
  selectedIso3: string | null;
  selected: SelectedCountry | null;
  hasFailed: boolean;
  getFill: GetFill;
  getDetail: GetDetail;
  selectIndicator: (indicator: Indicator) => void;
  selectCountry: (country: Country | null) => void;
  retry: () => void;
}

interface MapPaint {
  getFill: GetFill;
  getDetail: GetDetail;
}

const DEFAULT_INDICATOR = findIndicator('unemployment-trend') ?? INDICATORS[0];
const UNPAINTED: MapPaint = { getFill: politicalFill, getDetail: () => null };

function indexCountries(topology: WorldTopology): CountriesByCode {
  const countries = topology.objects.countries.geometries.flatMap(({ properties }) =>
    properties && 'iso3' in properties ? [properties] : [],
  );
  return new Map(countries.map((country) => [country.iso3, country]));
}

function buildViews(topology: WorldTopology, allSeries: SeriesByCode): Map<string, IndicatorView> {
  const codes = getCountryCodes(topology);
  return new Map(
    INDICATORS.flatMap((indicator) => {
      const series = allSeries.get(indicator.seriesCode);
      return series ? [[indicator.id, buildIndicatorView(indicator, series, codes)]] : [];
    }),
  );
}

function describeOnMap(view: IndicatorView, iso3: string): string {
  const headline = getHeadline(view, iso3);
  return headline ? describeHeadline(headline) : 'No data';
}

function paintWith(view: IndicatorView | null): MapPaint {
  if (!view) return UNPAINTED;
  return {
    getFill: ({ iso3 }) => view.getFill(iso3),
    getDetail: ({ iso3 }) => describeOnMap(view, iso3),
  };
}

export function useAtlas(world: World | null): Atlas {
  const { allSeries, hasFailed, retry } = useAllSeries();
  const [indicator, selectIndicator] = useState(DEFAULT_INDICATOR);
  const [country, selectCountry] = useState<Country | null>(null);
  const topology = world?.topology;

  const countries = useMemo<CountriesByCode>(
    () => (topology ? indexCountries(topology) : new Map()),
    [topology],
  );
  const neighbours = useMemo(() => topology && buildNeighbourIndex(topology), [topology]);
  const views = useMemo(
    () => (topology && allSeries ? buildViews(topology, allSeries) : new Map<string, IndicatorView>()),
    [topology, allSeries],
  );
  const periods = useMemo<PeriodsById>(
    () => new Map([...views].map(([id, { period }]) => [id, period])),
    [views],
  );
  const view = views.get(indicator.id) ?? null;
  const paint = useMemo(() => paintWith(view), [view]);
  const selected = useMemo<SelectedCountry | null>(() => {
    if (!country || !view || !neighbours || !allSeries) return null;
    return { country, view: buildCountryView(view, country.iso3, neighbours, allSeries) };
  }, [country, view, neighbours, allSeries]);

  return {
    indicator,
    view,
    periods,
    countries,
    selectedIso3: country?.iso3 ?? null,
    selected,
    hasFailed,
    ...paint,
    selectIndicator,
    selectCountry,
    retry,
  };
}
