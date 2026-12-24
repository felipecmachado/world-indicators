import { useCallback, useMemo, useState } from 'react';
import type { Country, World } from '../data/types';
import {
  buildComparison,
  buildCountryView,
  buildNeighbourIndex,
  describeHeadline,
  getHeadline,
  getHistoryCodes,
  type ChangeWindow,
  type ComparisonRow,
  type CountryView,
  type FigureSource,
  type Indicator,
  type IndicatorView,
  type Series,
  type SpansById,
} from '../indicators';
import { useMessages, type Messages } from '../i18n';
import type { GetDetail } from '../map/WorldMap';
import type { GetFill } from '../map/mapLayers';
import { politicalFill } from '../theme/palette';
import { readHash } from './address';
import { buildData, buildView, indexCountries, type CountriesByCode } from './atlasData';
import { leaveTimeline } from './timelineChoice';
import { useAllSeries } from './useAllSeries';
import { usePanels, type Panels } from './usePanels';
import { usePlayback, type Playback } from './usePlayback';
import { useTimelineSwitch } from './useTimelineSwitch';
import { useViewAddress } from './useViewAddress';
import {
  getPastYear,
  resolveView,
  type ChosenYear,
  type ViewChoice,
} from './viewChoice';
import { formatViewLink, parseViewLink } from './viewLink';

export type ChangeView = (change: Partial<Pick<ViewChoice, 'indicator' | 'mode' | 'windowYears'>>) => void;

export interface SelectedCountry {
  country: Country;
  view: CountryView;
}

export interface Atlas {
  indicator: Indicator;
  view: IndicatorView | null;
  windows: readonly ChangeWindow[];
  changeWindow: ChangeWindow | null;
  chosenYear: ChosenYear | null;
  isTimelineOn: boolean;
  playback: Playback;
  spans: SpansById;
  countries: CountriesByCode;
  selected: SelectedCountry | null;
  panels: Panels;
  comparison: readonly ComparisonRow[];
  annualSeries: Series | null;
  focusIso3: string | null;
  link: string | null;
  hasFailed: boolean;
  getFill: GetFill;
  getDetail: GetDetail;
  changeView: ChangeView;
  chooseYear: (year: number) => void;
  toggleTimeline: () => void;
  closeSheet: () => void;
  retry: () => void;
}

const NO_WINDOWS: readonly ChangeWindow[] = [];
const NO_ROWS: readonly ComparisonRow[] = [];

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
  const [choice, setChoice] = useState(() => parseViewLink(readHash()));
  const topology = world?.topology;
  const { indicator, mode, windowYears, year, iso3 } = choice;

  const countries = useMemo<CountriesByCode>(
    () => (topology ? indexCountries(topology) : new Map()),
    [topology],
  );
  const neighbours = useMemo(() => topology && buildNeighbourIndex(topology), [topology]);
  const data = useMemo(
    () => (topology && allSeries ? buildData(topology, allSeries) : null),
    [topology, allSeries],
  );
  const spans = useMemo<SpansById>(
    () => new Map([...(data?.byIndicator ?? [])].map(([id, { levelSpan }]) => [id, levelSpan])),
    [data],
  );
  const source = useMemo<FigureSource | null>(
    () => allSeries && { allSeries, spans },
    [allSeries, spans],
  );
  const coverage = data?.byIndicator.get(indicator.id)?.coverage;
  const resolved = useMemo(
    () => (coverage ? resolveView({ indicator, mode, windowYears, year }, coverage) : null),
    [coverage, indicator, mode, windowYears, year],
  );
  const view = useMemo(() => resolved && data && buildView(resolved, data), [resolved, data]);
  const getFill = useMemo(() => createGetFill(view), [view]);
  const getDetail = useMemo(() => createGetDetail(messages, view), [messages, view]);
  const selected = useMemo<SelectedCountry | null>(() => {
    const country = iso3 === null ? undefined : countries.get(iso3);
    if (!country || !view || !neighbours || !source) return null;
    return { country, view: buildCountryView(messages, view, country.iso3, neighbours, source) };
  }, [messages, iso3, countries, view, neighbours, source]);
  const changePanels = useCallback(
    ({ iso3, panel, isFullPage, compared }: ViewChoice) =>
      setChoice((current) => ({ ...current, iso3, panel, isFullPage, compared })),
    [],
  );
  const panels = usePanels(choice, countries, changePanels);
  const { panel, isFullPage, compared, followView } = panels;
  const timeline = useTimelineSwitch(choice);
  const { followView: followTimeline } = timeline;
  const changeWindow = resolved?.changeWindow ?? null;
  const comparison = useMemo(() => {
    if (panel !== 'compare' || !view || !data || !source) return NO_ROWS;
    const codes = compared.map(({ iso3: code }) => code);
    const { countryCodes } = data;
    return buildComparison(messages, { view, codes, changeWindow, countryCodes, source });
  }, [messages, panel, compared, view, changeWindow, data, source]);
  const chosenYear = resolved?.chosenYear ?? null;
  const last = chosenYear?.years.last;
  const showYear = useCallback(
    (shown: number) => setChoice((current) => ({ ...current, year: shown === last ? null : shown })),
    [last],
  );
  const playback = usePlayback(chosenYear, showYear);
  const { stop } = playback;
  const changeView = useCallback<ChangeView>(
    (change) => {
      stop();
      setChoice((current) => ({ ...current, ...change }));
    },
    [stop],
  );
  const chooseYear = useCallback(
    (chosen: number) => {
      stop();
      showYear(chosen);
    },
    [stop, showYear],
  );
  const toggleTimeline = () => {
    if (timeline.isOn) {
      stop();
      setChoice(leaveTimeline);
    }
    timeline.turn(!timeline.isOn);
  };
  const openView = useCallback(
    (opened: ViewChoice) => {
      stop();
      setChoice(opened);
      followView(opened);
      followTimeline(opened);
    },
    [stop, followView, followTimeline],
  );
  const selectedIso3 = selected?.country.iso3 ?? null;
  const link =
    resolved &&
    formatViewLink({
      lens: resolved.lens,
      pastYear: getPastYear(resolved),
      iso3: selectedIso3,
      panel,
      isFullPage,
      changeWindow,
      compared: compared.map(({ iso3: code }) => code),
    });
  useViewAddress(link, playback.isPlaying, openView);
  const closeSheet = useCallback(
    () => setChoice((current) => ({ ...current, iso3: null })),
    [],
  );

  return {
    indicator,
    view,
    windows: coverage?.windows ?? NO_WINDOWS,
    changeWindow,
    chosenYear,
    isTimelineOn: timeline.isOn,
    playback,
    spans,
    countries,
    selected,
    panels,
    comparison,
    annualSeries: allSeries?.get(getHistoryCodes(indicator).annual) ?? null,
    focusIso3: panel === 'compare' ? panels.lastAdded : selectedIso3,
    link,
    hasFailed,
    getFill,
    getDetail,
    changeView,
    chooseYear,
    toggleTimeline,
    closeSheet,
    retry,
  };
}
