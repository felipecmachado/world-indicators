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
  type PeriodSpan,
  type SeriesByCode,
} from '../indicators';
import { useMessages, type Messages } from '../i18n';
import type { GetDetail } from '../map/WorldMap';
import type { GetFill } from '../map/mapLayers';
import { politicalFill } from '../theme/palette';
import { useAllSeries } from './useAllSeries';

export type CountriesByCode = ReadonlyMap<string, Country>;

export type SpansById = ReadonlyMap<string, PeriodSpan>;

export interface SelectedCountry {
  country: Country;
  view: CountryView;
}

export interface Atlas {
  indicator: Indicator;
  view: IndicatorView | null;
  spans: SpansById;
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

const DEFAULT_INDICATOR = findIndicator('unemployment-trend') ?? INDICATORS[0];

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

function createGetFill(view: IndicatorView | null): GetFill {
  return view ? ({ iso3 }) => view.getFill(iso3) : politicalFill;
}

function createGetDetail(messages: Messages, view: IndicatorView | null): GetDetail {
  return ({ iso3 }) => {
    if (!view) return null;
    const headline = getHeadline(messages, view, iso3);
    return headline ? describeHeadline(headline) : messages.noData;
  };
}

export function useAtlas(world: World | null): Atlas {
  const messages = useMessages();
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
  const spans = useMemo<SpansById>(
    () => new Map([...views].map(([id, { span }]) => [id, span])),
    [views],
  );
  const view = views.get(indicator.id) ?? null;
  const getFill = useMemo(() => createGetFill(view), [view]);
  const getDetail = useMemo(() => createGetDetail(messages, view), [messages, view]);
  const selected = useMemo<SelectedCountry | null>(() => {
    if (!country || !view || !neighbours || !allSeries) return null;
    return { country, view: buildCountryView(messages, view, country.iso3, neighbours, allSeries) };
  }, [messages, country, view, neighbours, allSeries]);

  return {
    indicator,
    view,
    spans,
    countries,
    selectedIso3: country?.iso3 ?? null,
    selected,
    hasFailed,
    getFill,
    getDetail,
    selectIndicator,
    selectCountry,
    retry,
  };
}
