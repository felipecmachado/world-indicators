import {
  CHANGE_WINDOWS,
  getMode,
  INDICATORS,
  isPlaceId,
  isQuarterly,
  LINE_SETS,
  PEERS_LIST,
  PLACE_IDS,
  REPORT_GROUPS,
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type IndicatorLens,
  type LineSet,
  type OtherPeerListId,
  type PlaceId,
  type ReportFilter,
} from '../indicators';
import { listCompared, toSlots } from './comparison';
import type { PageList } from './pageList';
import { OPENING_REPORT, REPORT_WINDOW, type ReportChoice } from './reportChoice';
import {
  DEFAULT_WINDOW,
  OPENING_LINES,
  OPENING_VIEW,
  VIEW_NAMES,
  type ViewChoice,
  type ViewName,
} from './viewChoice';

export interface LinkedView {
  lens: IndicatorLens;
  pastYear: number | null;
  view: ViewName;
  iso3: string | null;
  changeWindow: ChangeWindow | null;
  compared: readonly string[];
  place: PlaceId | null;
  lineSet: LineSet;
  pageList: PageList | null;
}

interface IndicatorReportLink {
  indicator: Indicator;
  report: ReportChoice;
}

interface LinkWords {
  shown: readonly string[];
  compared: readonly string[];
  peers: readonly string[];
  isOldComparison: boolean;
}

const SEPARATOR = '-';
const CHANGE_WORD = 'change';
const COMPARED_WORD = 'picked';
const PEERS_WORD = 'peers';
const NO_PEERS_WORD = 'empty';
const OLD_RANKING_WORD = 'ledger';
const OLD_COMPARE_WORD = 'vs';
const OLD_FULL_PAGE_WORD = 'full';
const REPORT_WORD = 'report';
const GROUPS_WORD = 'groups';
const EVERYWHERE_WORD = 'everywhere';
const END_WORD = 'panel';
const NAMED_WORDS: readonly string[] = [
  ...PLACE_IDS,
  ...VIEW_NAMES,
  ...LINE_SETS,
  OLD_RANKING_WORD,
  OLD_FULL_PAGE_WORD,
];
const LIST_WORDS: Record<OtherPeerListId, string> = {
  neighbours: 'neighbours',
  similar: 'similar',
  continent: 'continent',
  g20: 'ing20',
  g7: 'ing7',
  eu: 'ineu',
  brics: 'inbrics',
  greatpowers: 'ingreatpowers',
  middlepowers: 'inmiddlepowers',
  emergingpowers: 'inemergingpowers',
};
const YEAR = /^20\d{2}$/;
const COUNTRY = /^[a-z]{3}$/;

export function hasLineSet({ view, place, compared }: Pick<LinkedView, 'view' | 'place' | 'compared'>): boolean {
  const isWorld = (place ?? WORLD_PLACE) === WORLD_PLACE && compared.length === 0;
  return isWorld && (view === 'time' || view === 'summary');
}

function getLinkedWindow({ lens, view, changeWindow, place }: LinkedView): ChangeWindow | null {
  if (isQuarterly(lens.indicator)) return null;
  if (lens.windowYears !== null) return lens.windowYears;
  const hasChanges = view === 'time' || view === 'summary' || place !== null;
  return hasChanges && changeWindow !== DEFAULT_WINDOW ? changeWindow : null;
}

function listPeerWords({ view, compared, pageList }: LinkedView): string[] {
  const isShown = view === 'summary' && compared.length === 1 && pageList?.iso3 === compared[0];
  if (!isShown) return [];
  const { iso3, list, edited } = pageList;
  const listWords = list === PEERS_LIST ? [] : [LIST_WORDS[list]];
  if (edited === null) return listWords.length > 0 ? [PEERS_WORD, ...listWords] : [];
  const codes = listCompared(edited).filter((code) => code !== iso3);
  if (codes.length === 0) return [PEERS_WORD, NO_PEERS_WORD];
  return [PEERS_WORD, ...listWords, ...codes.map((code) => code.toLowerCase())];
}

export function formatViewLink(linked: LinkedView): string {
  const { lens, pastYear, view, iso3, place, compared, lineSet } = linked;
  const { indicator } = lens;
  const window = getLinkedWindow(linked);
  const words = [
    indicator.id,
    getMode(lens) === 'change' && CHANGE_WORD,
    window !== null && `${window}y`,
    pastYear !== null && `${pastYear}`,
    place,
    iso3?.toLowerCase(),
    view !== OPENING_VIEW.view && view,
    hasLineSet(linked) && lineSet !== OPENING_LINES && lineSet,
    ...(compared.length > 0 ? [COMPARED_WORD, ...compared.map((code) => code.toLowerCase())] : []),
    ...listPeerWords(linked),
  ];
  return words.filter(Boolean).join(SEPARATOR);
}

export function formatReportLink(
  { view, place, windowYears, filter, lineSet }: ReportChoice,
  indicator: Indicator,
): string {
  const years = `${windowYears}y`;
  const shownFilter = filter !== 'all' && filter;
  const shownLines = lineSet !== OPENING_REPORT.lineSet && lineSet;
  const words = {
    indicator: [EVERYWHERE_WORD, indicator.id, years, shownLines],
    place: [REPORT_WORD, place, years, shownFilter],
    groups: [GROUPS_WORD, years, shownFilter, OLD_FULL_PAGE_WORD],
  };
  return words[view].filter(Boolean).join(SEPARATOR);
}

function findLineSet(words: readonly string[]): LineSet {
  return LINE_SETS.find((lineSet) => words.includes(lineSet)) ?? OPENING_LINES;
}

function findWindow(words: readonly string[]): ChangeWindow | undefined {
  return CHANGE_WINDOWS.find((window) => words.includes(`${window}y`));
}

function findReportFilter(words: readonly string[]): ReportFilter {
  const text = `${SEPARATOR}${words.join(SEPARATOR)}${SEPARATOR}`;
  const named = REPORT_GROUPS.flatMap(({ id }) =>
    text.includes(`${SEPARATOR}${id}${SEPARATOR}`) ? [id] : [],
  );
  return named.toSorted((a, b) => a.length - b.length).at(-1) ?? OPENING_REPORT.filter;
}

function findLinkedIndicator(link: string): Indicator | undefined {
  return INDICATORS.filter(({ id }) => `${link}${SEPARATOR}`.startsWith(`${id}${SEPARATOR}`))
    .toSorted((a, b) => a.id.length - b.id.length)
    .at(-1);
}

function parseIndicatorReport(link: string): IndicatorReportLink {
  const text = link.slice(EVERYWHERE_WORD.length + SEPARATOR.length);
  const indicator = findLinkedIndicator(text);
  const words = text.slice(indicator?.id.length ?? 0).split(SEPARATOR);
  return {
    indicator: indicator ?? OPENING_VIEW.indicator,
    report: {
      ...OPENING_REPORT,
      view: 'indicator',
      windowYears: findWindow(words) ?? REPORT_WINDOW,
      lineSet: findLineSet(words),
    },
  };
}

export function parseReportLink(link: string): ReportChoice | null {
  const text = link.toLowerCase();
  const [page, ...words] = text.split(SEPARATOR);
  if (page === EVERYWHERE_WORD) return parseIndicatorReport(text).report;
  if (page !== REPORT_WORD && page !== GROUPS_WORD) return null;
  const isGroups = page === GROUPS_WORD;
  return {
    ...OPENING_REPORT,
    view: isGroups ? 'groups' : 'place',
    place: (isGroups ? undefined : words.find(isPlaceId)) ?? OPENING_REPORT.place,
    windowYears: findWindow(words) ?? REPORT_WINDOW,
    filter: findReportFilter(words),
  };
}

function readCountry(word: string | undefined): string | null {
  return word !== undefined && COUNTRY.test(word) ? word.toUpperCase() : null;
}

function readPageList(iso3: string, words: readonly string[]): PageList | null {
  const named = Object.keys(LIST_WORDS) as OtherPeerListId[];
  const list = named.find((id) => words.includes(LIST_WORDS[id])) ?? PEERS_LIST;
  const codes = words.map(readCountry).filter((code) => code !== null);
  if (codes.length > 0 || words.includes(NO_PEERS_WORD)) {
    return { iso3, list, edited: toSlots([iso3, ...codes]) };
  }
  return list === PEERS_LIST ? null : { iso3, list, edited: null };
}

function cutAt(words: readonly string[], word: string): [readonly string[], readonly string[]] {
  const end = words.indexOf(word);
  return end === -1 ? [words, []] : [words.slice(0, end), words.slice(end + 1)];
}

function splitWords(text: string): LinkWords {
  const [words] = `${text}${SEPARATOR}`.split(`${SEPARATOR}${END_WORD}${SEPARATOR}`);
  const [all, peers] = cutAt(words.split(SEPARATOR).filter(Boolean), PEERS_WORD);
  const start = all.findIndex((word) => word === COMPARED_WORD || word === OLD_COMPARE_WORD);
  if (start === -1) return { shown: all, compared: [], peers, isOldComparison: false };
  return {
    shown: all.slice(0, start),
    compared: all.slice(start + 1),
    peers,
    isOldComparison: all[start] === OLD_COMPARE_WORD,
  };
}

function readView({ shown, isOldComparison }: LinkWords): ViewName {
  if (isOldComparison) return 'time';
  if (shown.includes(OLD_RANKING_WORD)) return 'ranking';
  return VIEW_NAMES.find((view) => shown.includes(view)) ?? OPENING_VIEW.view;
}

function openReport({ view, place, windowYears, lineSet }: ReportChoice, indicator: Indicator): ViewChoice {
  return {
    ...OPENING_VIEW,
    indicator,
    view: 'summary',
    windowYears,
    place: view === 'place' ? place : WORLD_PLACE,
    lineSet,
  };
}

export function parseViewLink(link: string): ViewChoice {
  const text = link.toLowerCase();
  const report = parseReportLink(text);
  if (report !== null) {
    const isOneIndicator = report.view === 'indicator';
    return openReport(
      report,
      isOneIndicator ? parseIndicatorReport(text).indicator : OPENING_VIEW.indicator,
    );
  }
  const indicator = findLinkedIndicator(text);
  const words = splitWords(text.slice(indicator?.id.length ?? 0));
  const { shown, isOldComparison } = words;
  const view = readView(words);
  const year = shown.find((word) => YEAR.test(word));
  const isChange = indicator ? shown.includes(CHANGE_WORD) : OPENING_VIEW.mode === 'change';
  const country = readCountry(shown.filter((word) => !NAMED_WORDS.includes(word)).at(-1));
  const codes = words.compared.map(readCountry);
  const compared = toSlots(
    [isOldComparison ? country : null, ...codes].filter((iso3) => iso3 !== null),
  );
  const only = compared.length === 1 ? compared[0] : null;
  const place = shown.find(isPlaceId);
  const isWorldNamed = place === WORLD_PLACE;
  const hasGroup = place !== undefined && !isWorldNamed && compared.length === 0;
  return {
    indicator: indicator ?? OPENING_VIEW.indicator,
    mode: isChange ? 'change' : 'level',
    windowYears: findWindow(shown) ?? DEFAULT_WINDOW,
    year: year === undefined ? null : Number(year),
    view,
    iso3: isOldComparison ? null : country,
    compared,
    place: hasGroup ? place : WORLD_PLACE,
    isPlaceOpen: isWorldNamed ? !isOldComparison : hasGroup && view === 'map',
    lineSet: findLineSet(shown),
    pageList: view === 'summary' && only !== null ? readPageList(only, words.peers) : null,
  };
}
