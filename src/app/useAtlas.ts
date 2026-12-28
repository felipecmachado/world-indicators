import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Country, World } from '../data/types';
import {
  buildComparison,
  buildCountryView,
  buildNeighbourIndex,
  describeHeadline,
  getHeadline,
  getHistoryCodes,
  getMode,
  WORLD_PLACE,
  type ChangeWindow,
  type ComparisonRow,
  type CountryView,
  type Indicator,
  type IndicatorView,
  type PlaceId,
  type Series,
} from '../indicators';
import { useMessages, type Messages } from '../i18n';
import type { GetDetail } from '../map/WorldMap';
import type { GetFill } from '../map/mapLayers';
import { dimFill } from '../theme/fill';
import { politicalFill } from '../theme/palette';
import { readHash } from './address';
import { buildView, createDataBuilder, indexCountries, type CountriesByCode, type FactsById } from './atlasData';
import { getPlaceCodes, isHistoryPending } from './loadOrder';
import {
  backToPlace,
  choosePlace,
  closeSheets,
  collapsePanel,
  leaveGroup,
  openLedger,
} from './panelChoice';
import {
  openAllCountries,
  openCell,
  openCountry,
  type ReportCell,
  type ReportChoice,
  type ReportCountry,
  type ReportView,
} from './reportChoice';
import { createIsHighlighted } from './bandSelection';
import { useBandSelection, type BandSelection } from './useBandSelection';
import { usePanels, type Panels } from './usePanels';
import { usePlaces, type PlacesState } from './usePlaces';
import { usePlayback, type Playback } from './usePlayback';
import { useReport, type ChangeReport } from './useReport';
import { useSeries } from './useSeries';
import { useViewAddress } from './useViewAddress';
import {
  getPastYear,
  pickWindow,
  resolveView,
  type ChosenYear,
  type ViewChoice,
} from './viewChoice';
import { formatReportLink, formatViewLink, parseReportLink, parseViewLink } from './viewLink';
import { keepsStripOpen, leaveYears } from './yearStrip';

export type ChangeView = (change: Partial<Pick<ViewChoice, 'indicator' | 'mode' | 'windowYears'>>) => void;

export interface SelectedCountry {
  country: Country;
  view: CountryView;
  isHistoryPending: boolean;
}

export interface Atlas {
  indicator: Indicator;
  picked: Indicator;
  isPickPending: boolean;
  view: IndicatorView | null;
  windows: readonly ChangeWindow[];
  changeWindow: ChangeWindow | null;
  chosenYear: ChosenYear | null;
  areYearsOnMap: boolean;
  playback: Playback;
  facts: FactsById;
  countries: CountriesByCode;
  selected: SelectedCountry | null;
  panels: Panels;
  places: PlacesState;
  isPlaceShown: boolean;
  bands: BandSelection;
  comparison: readonly ComparisonRow[];
  annualSeries: Series | null;
  focusIso3: string | null;
  link: string | null;
  hasFailed: boolean;
  getFill: GetFill;
  getDetail: GetDetail;
  report: ReportChoice | null;
  reportWindows: readonly ChangeWindow[];
  hasReportFailed: boolean;
  startBackground: () => void;
  hurry: (indicator: Indicator) => void;
  changeView: ChangeView;
  chooseYear: (year: number) => void;
  togglePlay: () => void;
  closeYears: () => void;
  closeSheet: () => void;
  choosePlace: (place: PlaceId) => void;
  backToPlace: () => void;
  leaveGroup: () => void;
  hurryPlaces: () => void;
  openPlaceLedger: (closesSheet: boolean) => void;
  openWorldReport: () => void;
  openPlaceReport: () => void;
  changeReport: ChangeReport;
  closeReport: () => void;
  openReportCell: (cell: ReportCell) => void;
  openReportCountry: (country: ReportCountry) => void;
  openReportLedger: (indicator: Indicator) => void;
  retryReport: () => void;
  retry: () => void;
}

const NO_WINDOWS: readonly ChangeWindow[] = [];
const NO_ROWS: readonly ComparisonRow[] = [];
const NO_FACTS: FactsById = new Map();
const MAP_WAIT_MS = 5000;

function createGetFill(
  view: IndicatorView | null,
  bandIndexes: readonly number[],
  members: readonly string[],
): GetFill {
  const getFill: GetFill = view ? ({ iso3 }) => view.getFill(iso3) : politicalFill;
  const isHighlighted = createIsHighlighted(view, bandIndexes, members);
  if (isHighlighted === null) return getFill;
  return (country) => (isHighlighted(country.iso3) ? getFill(country) : dimFill(getFill(country)));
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
  const reportState = useReport();
  const { report: chosenReport, close: closeReport, followLink: followReport } = reportState;
  const series = useSeries(choice, chosenReport);
  const { allSeries, failed, retry, loadAhead, loadRest, hurry: hurryFile } = series;
  const [isMapDrawn, setIsMapDrawn] = useState(false);
  const topology = world?.topology;
  const { indicator: picked, mode, windowYears, year, iso3 } = choice;
  const hasFailed = failed.has(picked.seriesCode);
  const isPickSettled = hasFailed || allSeries.has(picked.seriesCode);
  const [settled, setSettled] = useState(picked);
  if (isPickSettled && settled !== picked) setSettled(picked);
  const indicator = isPickSettled || !allSeries.has(settled.seriesCode) ? picked : settled;

  const countries = useMemo<CountriesByCode>(
    () => (topology ? indexCountries(topology) : new Map()),
    [topology],
  );
  const neighbours = useMemo(() => topology && buildNeighbourIndex(topology), [topology]);
  const buildData = useMemo(() => topology && createDataBuilder(topology), [topology]);
  const data = useMemo(() => buildData?.(allSeries), [buildData, allSeries]);
  const countryCodes = data?.countryCodes;
  const source = data?.figures;
  const indicatorData = data?.byIndicator.get(indicator.id);
  const coverage = indicatorData?.coverage;
  const shownSeries = indicatorData?.series;
  const resolved = useMemo(
    () => (coverage ? resolveView({ indicator, mode, windowYears, year }, coverage) : null),
    [coverage, indicator, mode, windowYears, year],
  );
  const view = useMemo(
    () =>
      resolved && shownSeries && countryCodes
        ? buildView(resolved, shownSeries, countryCodes)
        : null,
    [resolved, shownSeries, countryCodes],
  );
  const isChartPending = isHistoryPending(
    indicator,
    (code) => allSeries.has(code) || failed.has(code),
  );
  const places = usePlaces({ choice, indicator, countries, data, allSeries, failed });
  const { members } = places;
  const reportWindows = data?.byIndicator.get(places.indicator.id)?.coverage.windows ?? NO_WINDOWS;
  const report = useMemo(
    () =>
      chosenReport?.view === 'indicator'
        ? {
            ...chosenReport,
            windowYears:
              pickWindow(reportWindows, chosenReport.windowYears) ?? chosenReport.windowYears,
          }
        : chosenReport,
    [chosenReport, reportWindows],
  );
  const bands = useBandSelection(resolved?.lens ?? null);
  const { indexes: bandIndexes } = bands;
  const getFill = useMemo(
    () => createGetFill(view, bandIndexes, members),
    [view, bandIndexes, members],
  );
  const getDetail = useMemo(() => createGetDetail(messages, view), [messages, view]);
  const selected = useMemo<SelectedCountry | null>(() => {
    const country = iso3 === null ? undefined : countries.get(iso3);
    if (!country || !view || !neighbours || !source) return null;
    const countryView = buildCountryView(messages, view, country.iso3, neighbours, source);
    return { country, view: countryView, isHistoryPending: isChartPending };
  }, [messages, iso3, countries, view, neighbours, source, isChartPending]);
  const changePanels = useCallback(
    ({ iso3, panel, isFullPage, compared, place, isPlaceOpen }: ViewChoice) =>
      setChoice((current) => ({
        ...current,
        iso3,
        panel,
        isFullPage,
        compared,
        place,
        isPlaceOpen,
      })),
    [],
  );
  const panels = usePanels(choice, countries, changePanels);
  const { panel, isFullPage, compared, followView } = panels;
  const [isStripOpen, setIsStripOpen] = useState(() => keepsStripOpen(false, choice));
  const changeWindow = resolved?.changeWindow ?? null;
  const comparison = useMemo(() => {
    if (panel !== 'compare' || !view || !countryCodes || !source) return NO_ROWS;
    const codes = compared.map(({ iso3: code }) => code);
    return buildComparison(messages, { view, codes, changeWindow, countryCodes, source });
  }, [messages, panel, compared, view, changeWindow, countryCodes, source]);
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
      if (chosen !== last) setIsStripOpen(true);
    },
    [stop, showYear, last],
  );
  const togglePlay = () => {
    playback.toggle();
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
      const linked = parseReportLink(opening);
      if (linked?.view === 'indicator') {
        setChoice((current) => ({ ...current, indicator: opened.indicator }));
      }
      if (followReport(opening)) return;
      setChoice(opened);
      followView(opened);
      setIsStripOpen((shown) => keepsStripOpen(shown, opened));
    },
    [stop, followReport, followView],
  );
  const selectedIso3 = selected?.country.iso3 ?? null;
  const mapLink =
    resolved &&
    formatViewLink({
      lens: resolved.lens,
      pastYear: getPastYear(resolved),
      iso3: selectedIso3,
      panel,
      isFullPage,
      changeWindow,
      compared: compared.map(({ iso3: code }) => code),
      place: places.isOpen || places.place !== WORLD_PLACE ? places.place : null,
    });
  const link = report ? formatReportLink(report, picked) : mapLink;
  useViewAddress(report || isPickSettled ? link : null, playback.isPlaying, openLink);
  const closeSheet = useCallback(() => setChoice(closeSheets), []);
  const openPlace = useCallback(
    (place: PlaceId) => setChoice((current) => choosePlace(current, place)),
    [],
  );
  const openPlaceLedger = (closesSheet: boolean) =>
    setChoice((current) => openLedger(closesSheet ? closeSheets(current) : current));
  const openReport = (view: ReportView, place: PlaceId) => {
    stop();
    setChoice(collapsePanel);
    const isChangeShown = resolved !== null && getMode(resolved.lens) === 'change';
    reportState.open(view, place, isChangeShown || places.isOpen ? places.windowYears : null);
  };
  const leaveReport = useCallback(
    (open: (current: ViewChoice, windowYears: ChangeWindow) => ViewChoice) => {
      if (!report) return;
      setChoice((current) => open(current, report.windowYears));
      closeReport();
    },
    [report, closeReport],
  );
  const openReportCell = useCallback(
    (cell: ReportCell) =>
      leaveReport((current, windowYears) => openCell(current, cell, windowYears)),
    [leaveReport],
  );
  const openReportCountry = useCallback(
    (country: ReportCountry) =>
      leaveReport((current, windowYears) => openCountry(current, country, windowYears)),
    [leaveReport],
  );
  const openReportLedger = useCallback(
    (listed: Indicator) =>
      leaveReport((current, windowYears) => openAllCountries(current, listed, windowYears)),
    [leaveReport],
  );
  const isCountryOpen = iso3 !== null && (countries.size === 0 || countries.has(iso3));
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
    indicator,
    picked,
    isPickPending: hasView && !isPickSettled,
    view,
    windows: coverage?.windows ?? NO_WINDOWS,
    changeWindow,
    chosenYear,
    areYearsOnMap: isStripOpen && chosenYear !== null,
    playback,
    facts: data?.facts ?? NO_FACTS,
    countries,
    selected,
    panels,
    places,
    isPlaceShown: places.isOpen && !isCountryOpen,
    bands,
    comparison,
    annualSeries: allSeries.get(getHistoryCodes(indicator).annual) ?? null,
    focusIso3: panel === 'compare' ? panels.lastAdded : selectedIso3,
    link,
    hasFailed,
    getFill,
    getDetail,
    report,
    reportWindows,
    hasReportFailed: failed.size > 0,
    startBackground,
    hurry,
    changeView,
    chooseYear,
    togglePlay,
    closeYears,
    closeSheet,
    choosePlace: openPlace,
    backToPlace: () => setChoice(backToPlace),
    leaveGroup: () => setChoice(leaveGroup),
    hurryPlaces,
    openPlaceLedger,
    openWorldReport: () => openReport('indicator', WORLD_PLACE),
    openPlaceReport: () => openReport('place', places.place),
    changeReport: reportState.change,
    closeReport,
    openReportCell,
    openReportCountry,
    openReportLedger,
    retryReport: loadAhead,
    retry,
  };
}
