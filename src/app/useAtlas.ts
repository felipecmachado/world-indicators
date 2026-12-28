import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Country, World } from '../data/types';
import {
  buildComparison,
  buildCountryView,
  describeHeadline,
  getHeadline,
  getHistoryCodes,
  PEERS_LIST,
  WORLD_PLACE,
  type ChangeWindow,
  type ComparisonRow,
  type CountryPeers,
  type CountryView,
  type Indicator,
  type IndicatorView,
  type LineSet,
  type PeerListId,
  type PlaceId,
  type Series,
} from '../indicators';
import { useMessages, type Messages } from '../i18n';
import type { GetDetail, GetYearFill } from '../map/WorldMap';
import type { GetFill } from '../map/mapLayers';
import { dimFill } from '../theme/fill';
import { politicalFill } from '../theme/palette';
import { readHash } from './address';
import {
  buildView,
  createDataBuilder,
  createYearReader,
  indexCountries,
  type CountriesByCode,
  type FactsById,
  type ReadYear,
} from './atlasData';
import {
  addToSlots,
  listCompared,
  removeFromSlots,
  toSlots,
  type ComparedSlots,
} from './comparison';
import { getPlaceCodes, isHistoryPending } from './loadOrder';
import { readPeerPicks, type PeerPicks } from './peerPicks';
import { readPeersScope, type PeersPage } from './peersPage';
import {
  choosePlace,
  clearCompared,
  closePage,
  closeSheets,
  hasCompared,
  leaveComparison,
  leaveGroup,
  openCountry,
  openCountrySummary,
  openOverTime,
  openPlace,
  openView,
} from './scope';
import { createIsHighlighted } from './bandSelection';
import { focusOnCountry, type MapFocus } from './mapFocus';
import { readColourScope, type ColourScope } from './colourScope';
import { useBandSelection, type BandSelection } from './useBandSelection';
import { usePeers } from './usePeers';
import { usePlaces, type PlacesState } from './usePlaces';
import { usePlayback, type Playback, type YearControls } from './usePlayback';
import { useScope, type Scope } from './useScope';
import { useSeries } from './useSeries';
import { useViewAddress } from './useViewAddress';
import {
  getPastYear,
  resolveView,
  type ChosenYear,
  type ViewChoice,
  type ViewName,
} from './viewChoice';
import { formatViewLink, parseViewLink } from './viewLink';
import { keepsStripOpen, leaveYears } from './yearStrip';

export type ChangeView = (change: Partial<Pick<ViewChoice, 'indicator' | 'mode' | 'windowYears' | 'year'>>) => void;

export interface SelectedCountry {
  country: Country;
  view: CountryView;
  peers: CountryPeers | null;
  arePeersPending: boolean;
  isHistoryPending: boolean;
}

export interface Atlas {
  shownView: ViewName;
  indicator: Indicator;
  picked: Indicator;
  isPickPending: boolean;
  view: IndicatorView | null;
  yearlyView: IndicatorView | null;
  windows: readonly ChangeWindow[];
  changeWindow: ChangeWindow | null;
  chosenYear: ChosenYear | null;
  areYearsOnMap: boolean;
  playback: Playback;
  yearControls: YearControls;
  facts: FactsById;
  countries: CountriesByCode;
  selected: SelectedCountry | null;
  scope: Scope;
  places: PlacesState;
  members: readonly string[];
  isPlaceShown: boolean;
  lineSet: LineSet;
  bands: BandSelection;
  colours: ColourScope | null;
  onlyCountry: SelectedCountry | null;
  peersPage: PeersPage | null;
  peerPicks: PeerPicks | null;
  comparison: readonly ComparisonRow[];
  annualSeries: Series | null;
  focusIso3: string | null;
  link: string | null;
  hasFailed: boolean;
  getFill: GetFill;
  getYearFill: GetYearFill;
  getDetail: GetDetail;
  startBackground: () => void;
  hurry: (indicator: Indicator) => void;
  changeView: ChangeView;
  openView: (view: ViewName) => void;
  chooseLines: (lineSet: LineSet) => void;
  togglePlay: () => void;
  closeYears: () => void;
  closeSheet: () => void;
  choosePlace: (place: PlaceId) => void;
  openPlace: (place: PlaceId) => void;
  openCountry: (iso3: string) => void;
  leaveGroup: () => void;
  clearCountries: () => void;
  closeComparison: () => void;
  closePage: () => void;
  compareCountry: (country: Country) => void;
  openCountrySummary: (country: Country, peerList: PeerListId) => void;
  choosePeerList: (list: PeerListId) => void;
  addPeer: (country: Country) => void;
  removePeer: (country: Country) => void;
  seePeersOverTime: () => void;
  hurryPlaces: () => void;
  retry: () => void;
}

const NO_WINDOWS: readonly ChangeWindow[] = [];
const NO_ROWS: readonly ComparisonRow[] = [];
const NO_FACTS: FactsById = new Map();
const MAP_WAIT_MS = 5000;

function createGetFill(
  view: IndicatorView | null,
  { codes, bands }: MapFocus,
): GetFill {
  const getFill: GetFill = view ? ({ iso3 }) => view.getFill(iso3) : politicalFill;
  const isHighlighted = createIsHighlighted(view, bands, codes);
  if (isHighlighted === null) return getFill;
  return (country) => (isHighlighted(country.iso3) ? getFill(country) : dimFill(getFill(country)));
}

function createGetYearFill(
  readYear: ReadYear | null,
  focus: MapFocus,
): GetYearFill {
  const known = new Map<IndicatorView | null, GetFill>();
  return (year) => {
    const view = readYear ? readYear(year).view : null;
    const getFill = known.get(view) ?? createGetFill(view, focus);
    known.set(view, getFill);
    return getFill;
  };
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
  const [choice, setChoice] = useState(() => parseViewLink(readHash()));
  const beforeComparison = useRef<ViewChoice | null>(null);
  useEffect(() => {
    if (!hasCompared(choice)) beforeComparison.current = choice;
  }, [choice]);
  const { allSeries, failed, retry, loadRest, hurry: hurryFile } = useSeries(choice);
  const [isMapDrawn, setIsMapDrawn] = useState(false);
  const topology = world?.topology;
  const { indicator: picked, mode, windowYears, year, iso3, view: shownView, lineSet, pageList } = choice;
  const hasFailed = failed.has(picked.seriesCode);
  const isPickSettled = hasFailed || allSeries.has(picked.seriesCode);
  const [settled, setSettled] = useState(picked);
  if (isPickSettled && settled !== picked) setSettled(picked);
  const indicator = isPickSettled || !allSeries.has(settled.seriesCode) ? picked : settled;

  const countries = useMemo<CountriesByCode>(
    () => (topology ? indexCountries(topology) : new Map()),
    [topology],
  );
  const { peers, isPending: arePeersPending } = usePeers(
    iso3 ?? listCompared(choice.compared).at(0) ?? null,
    isMapDrawn,
  );
  const buildData = useMemo(() => topology && createDataBuilder(topology), [topology]);
  const data = useMemo(() => buildData?.(allSeries), [buildData, allSeries]);
  const countryCodes = data?.countryCodes;
  const source = data?.figures;
  const indicatorData = data?.byIndicator.get(indicator.id);
  const coverage = indicatorData?.coverage;
  const readYear = useMemo(
    () =>
      indicatorData && countryCodes
        ? createYearReader({ indicator, mode, windowYears }, indicatorData, countryCodes)
        : null,
    [indicatorData, countryCodes, indicator, mode, windowYears],
  );
  const shown = readYear ? readYear(year) : null;
  const resolved = shown?.resolved ?? null;
  const view = shown?.view ?? null;
  const isChartPending = isHistoryPending(
    indicator,
    (code) => allSeries.has(code) || failed.has(code),
  );
  const places = usePlaces({ choice, indicator, countries, data, allSeries, failed });
  const { indicator: yearlyIndicator } = places;
  const yearlyData = data?.byIndicator.get(yearlyIndicator.id);
  const yearlyView = useMemo(() => {
    if (yearlyIndicator === indicator) return view;
    if (!yearlyData || !countryCodes) return null;
    const yearly = resolveView(
      { indicator: yearlyIndicator, mode, windowYears, year },
      yearlyData.coverage,
    );
    return buildView(yearly, yearlyData.series, countryCodes);
  }, [indicator, yearlyIndicator, view, yearlyData, countryCodes, mode, windowYears, year]);
  const { indexes: bandIndexes, toggle: toggleBand, clear: clearBands } = useBandSelection(
    resolved?.lens ?? null,
  );
  const changeScope = useCallback(
    (changed: ViewChoice) => {
      const { iso3, compared, place, isPlaceOpen } = changed;
      if (hasCompared(changed)) clearBands();
      setChoice((current) => ({ ...current, iso3, compared, place, isPlaceOpen }));
    },
    [clearBands],
  );
  const scope = useScope(choice, countries, changeScope);
  const { compared, followView } = scope;
  const peerPicks = useMemo(
    () => readPeerPicks(compared, peers, countries),
    [compared, peers, countries],
  );
  const members = useMemo(
    () => (compared.length > 0 ? compared.map(({ iso3: code }) => code) : places.members),
    [compared, places.members],
  );
  const bands = useMemo<BandSelection>(
    () => ({
      indexes: bandIndexes,
      toggle: (index) => {
        toggleBand(index);
        setChoice(clearCompared);
      },
      clear: clearBands,
    }),
    [bandIndexes, toggleBand, clearBands],
  );
  const colours = useMemo(
    () => view && readColourScope(messages, view, bandIndexes, members, countries),
    [messages, view, bandIndexes, members, countries],
  );
  const isCountryOpen = iso3 !== null && (countries.size === 0 || countries.has(iso3));
  const openIso3 = isCountryOpen ? iso3 : null;
  const getYearFill = useMemo(() => {
    const comparedCodes = compared.map(({ iso3: code }) => code);
    const scopeFocus: MapFocus = { codes: members, bands: bandIndexes };
    return createGetYearFill(readYear, focusOnCountry(openIso3, comparedCodes, scopeFocus));
  }, [readYear, openIso3, compared, bandIndexes, members]);
  const getFill = getYearFill(year);
  const getDetail = useMemo(() => createGetDetail(messages, view), [messages, view]);
  const readCountry = useCallback(
    (code: string | null, shown: IndicatorView | null): SelectedCountry | null => {
      const country = code === null ? undefined : countries.get(code);
      if (!country || !shown || !source) return null;
      const countryView = buildCountryView(messages, shown, country.iso3, source);
      return {
        country,
        view: countryView,
        peers: peers?.[country.iso3] ?? null,
        arePeersPending,
        isHistoryPending: isChartPending,
      };
    },
    [messages, countries, peers, arePeersPending, source, isChartPending],
  );
  const selected = useMemo(() => readCountry(iso3, view), [readCountry, iso3, view]);
  const onlyIso3 = shownView === 'summary' && compared.length === 1 ? compared[0].iso3 : null;
  const onlyCountry = useMemo(
    () => readCountry(onlyIso3, yearlyView),
    [readCountry, onlyIso3, yearlyView],
  );
  const [isStripOpen, setIsStripOpen] = useState(() => keepsStripOpen(false, choice));
  const changeWindow = resolved?.changeWindow ?? null;
  const comparison = useMemo(() => {
    if (shownView !== 'time' || !view || !countryCodes || !source) return NO_ROWS;
    const codes = (colours?.lines ?? compared).map(({ iso3: code }) => code);
    return buildComparison(messages, { view, codes, changeWindow, countryCodes, source });
  }, [messages, shownView, compared, colours, view, changeWindow, countryCodes, source]);
  const peersPage = useMemo((): PeersPage | null => {
    const found = onlyCountry && readPeersScope(onlyCountry, pageList, countries);
    if (!found || !yearlyView || !countryCodes || !source) return null;
    const codes = found.lines.map(({ iso3: code }) => code);
    const request = {
      view: yearlyView,
      codes,
      changeWindow: yearlyView.lens.windowYears ?? changeWindow,
      countryCodes,
      source,
    };
    const { quarterly } = getHistoryCodes(yearlyView.lens.indicator);
    return {
      ...found,
      rows: buildComparison(messages, request),
      quarterlySeries: (quarterly !== null && source.allSeries.get(quarterly)) || null,
    };
  }, [messages, onlyCountry, pageList, countries, yearlyView, changeWindow, countryCodes, source]);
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
  const openPastYear = (chosen: number) => {
    if (chosen !== last) setIsStripOpen(true);
  };
  const yearControls: YearControls = {
    motion: playback.motion,
    goTo: (chosen) => {
      playback.goTo(chosen);
      openPastYear(chosen);
    },
    drag: (position) => {
      playback.drag(position);
      openPastYear(Math.round(position));
    },
    drop: playback.drop,
  };
  const togglePlay = () => {
    playback.toggle();
    setChoice((current) => openView(current, 'map'));
    setIsStripOpen(true);
  };
  const closeYears = () => {
    stop();
    setChoice(leaveYears);
    setIsStripOpen(false);
  };
  const openLink = useCallback(
    (opening: string) => {
      stop();
      const opened = parseViewLink(opening);
      if (hasCompared(opened)) clearBands();
      setChoice(opened);
      followView(opened);
      setIsStripOpen((shown) => keepsStripOpen(shown, opened));
    },
    [stop, followView, clearBands],
  );
  const selectedIso3 = selected?.country.iso3 ?? null;
  const link =
    resolved &&
    formatViewLink({
      lens: resolved.lens,
      pastYear: getPastYear(resolved),
      view: shownView,
      iso3: selectedIso3,
      changeWindow,
      compared: compared.map(({ iso3: code }) => code),
      place: places.isOpen || places.place !== WORLD_PLACE ? places.place : null,
      lineSet,
      pageList: peersPage?.pageList ?? pageList,
    });
  useViewAddress(isPickSettled ? link : null, playback.isPlaying, openLink);
  const closeSheet = useCallback(() => setChoice(closeSheets), []);
  const showView = (shown: ViewName) => {
    if (shown !== 'map') stop();
    setChoice((current) => openView(current, shown));
  };
  const editPeers = (edit: (slots: ComparedSlots) => ComparedSlots) => {
    if (onlyIso3 === null) return;
    const edited = edit(peersPage?.slots ?? toSlots([onlyIso3]));
    const isEmpty = listCompared(edited).length === 1 && !onlyCountry?.peers;
    const list = peersPage?.pageList.list ?? PEERS_LIST;
    setChoice((current) => ({
      ...current,
      pageList: isEmpty ? null : { iso3: onlyIso3, list, edited },
    }));
  };
  const hurryPlaces = () => getPlaceCodes(indicator).forEach(hurryFile);
  const hurry = useCallback(({ seriesCode }: Indicator) => hurryFile(seriesCode), [hurryFile]);
  const startBackground = useCallback(() => setIsMapDrawn(true), []);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView) return;
    const timer = setTimeout(loadRest, isMapDrawn ? 0 : MAP_WAIT_MS);
    return () => clearTimeout(timer);
  }, [hasView, isMapDrawn]);

  return {
    shownView,
    indicator,
    picked,
    isPickPending: hasView && !isPickSettled,
    view,
    yearlyView,
    windows: coverage?.windows ?? NO_WINDOWS,
    changeWindow,
    chosenYear,
    areYearsOnMap: isStripOpen && chosenYear !== null,
    playback,
    yearControls,
    facts: data?.facts ?? NO_FACTS,
    countries,
    selected,
    scope,
    places,
    members,
    lineSet,
    isPlaceShown: places.isOpen && !isCountryOpen,
    bands,
    colours,
    onlyCountry,
    peersPage,
    peerPicks,
    comparison,
    annualSeries: allSeries.get(getHistoryCodes(indicator).annual) ?? null,
    focusIso3: selectedIso3 ?? (compared.length > 0 ? scope.lastAdded : null),
    link,
    hasFailed,
    getFill,
    getYearFill,
    getDetail,
    startBackground,
    hurry,
    changeView,
    openView: showView,
    chooseLines: (chosen) => setChoice((current) => ({ ...current, lineSet: chosen })),
    togglePlay,
    closeYears,
    closeSheet,
    choosePlace: (place) => {
      if (place === WORLD_PLACE) clearBands();
      setChoice((current) => choosePlace(current, place));
    },
    openPlace: (place) => setChoice((current) => openPlace(current, place)),
    openCountry: (code) => setChoice((current) => openCountry(current, code)),
    leaveGroup: () => setChoice(leaveGroup),
    clearCountries: () => setChoice(clearCompared),
    closeComparison: () => {
      const before = beforeComparison.current;
      setChoice((current) => leaveComparison(current, before));
    },
    closePage: () => {
      const before = beforeComparison.current;
      setChoice((current) => closePage(current, before));
    },
    compareCountry: (country) => {
      scope.addCountry(country);
      setChoice(closeSheets);
    },
    openCountrySummary: (country, peerList) => {
      const opened = openCountrySummary(choice, country.iso3);
      stop();
      clearBands();
      setChoice({
        ...opened,
        pageList: { iso3: country.iso3, list: peerList, edited: null },
      });
      followView(opened);
    },
    choosePeerList: (list) => {
      if (onlyIso3 === null) return;
      setChoice((current) => ({ ...current, pageList: { iso3: onlyIso3, list, edited: null } }));
    },
    addPeer: (country) => editPeers((slots) => addToSlots(slots, country.iso3)),
    removePeer: (country) => editPeers((slots) => removeFromSlots(slots, country.iso3)),
    seePeersOverTime: () => {
      if (!peersPage) return;
      const opened = openOverTime(choice, peersPage.slots);
      stop();
      clearBands();
      setChoice(opened);
      followView(opened);
    },
    hurryPlaces,
    retry,
  };
}
