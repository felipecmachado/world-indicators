import {
  CHANGE_WINDOWS,
  getMode,
  INDICATORS,
  isPlaceId,
  isQuarterly,
  REPORT_GROUPS,
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type IndicatorLens,
  type PlaceId,
  type ReportFilter,
} from '../indicators';
import { toSlots } from './comparison';
import { OPENING_REPORT, REPORT_WINDOW, type ReportChoice } from './reportChoice';
import { DEFAULT_WINDOW, OPENING_VIEW, type PanelName, type ViewChoice } from './viewChoice';

export interface LinkedView {
  lens: IndicatorLens;
  pastYear: number | null;
  iso3: string | null;
  panel: PanelName | null;
  isFullPage: boolean;
  changeWindow: ChangeWindow | null;
  compared: readonly string[];
  place: PlaceId | null;
}

type PanelView = Pick<ViewChoice, 'iso3' | 'panel' | 'isFullPage' | 'compared'>;

type PlaceView = Pick<ViewChoice, 'place' | 'isPlaceOpen'>;

const SEPARATOR = '-';
const CHANGE_WORD = 'change';
const LEDGER_WORD = 'ledger';
const COMPARE_WORD = 'vs';
const FULL_PAGE_WORD = 'full';
const REPORT_WORD = 'report';
const GROUPS_WORD = 'groups';
const SECTION_WORDS: readonly string[] = [COMPARE_WORD, LEDGER_WORD, 'panel'];
const YEAR = /^20\d{2}$/;
const COUNTRY = /^[a-z]{3}$/;

function listPanelWords({ panel, isFullPage, compared }: LinkedView): string[] {
  if (panel === null) return [];
  const words =
    panel === 'ledger'
      ? [LEDGER_WORD]
      : [COMPARE_WORD, ...compared.map((iso3) => iso3.toLowerCase())];
  return isFullPage ? [...words, FULL_PAGE_WORD] : words;
}

function getLinkedWindow({ lens, panel, changeWindow, place }: LinkedView): ChangeWindow | null {
  if (isQuarterly(lens.indicator)) return null;
  if (lens.windowYears !== null) return lens.windowYears;
  const hasChanges = panel === 'compare' || place !== null;
  return hasChanges && changeWindow !== DEFAULT_WINDOW ? changeWindow : null;
}

export function formatViewLink(view: LinkedView): string {
  const { lens, pastYear, iso3, place } = view;
  const { indicator } = lens;
  const window = getLinkedWindow(view);
  const words = [
    indicator.id,
    getMode(lens) === 'change' && CHANGE_WORD,
    window !== null && `${window}y`,
    pastYear !== null && `${pastYear}`,
    place,
    iso3?.toLowerCase(),
    ...listPanelWords(view),
  ];
  return words.filter(Boolean).join(SEPARATOR);
}

export function formatReportLink({ view, place, windowYears, filter }: ReportChoice): string {
  const isGroups = view === 'groups';
  const words = [
    ...(isGroups ? [GROUPS_WORD] : [REPORT_WORD, place]),
    `${windowYears}y`,
    filter !== 'all' && filter,
    isGroups && FULL_PAGE_WORD,
  ];
  return words.filter(Boolean).join(SEPARATOR);
}

function findWindow(words: readonly string[]): ChangeWindow | undefined {
  return CHANGE_WINDOWS.find((window) => words.includes(`${window}y`));
}

function findReportFilter(words: readonly string[]): ReportFilter {
  const text = `${SEPARATOR}${words.join(SEPARATOR)}${SEPARATOR}`;
  const named = REPORT_GROUPS.flatMap(({ id }) =>
    id !== 'recent' && text.includes(`${SEPARATOR}${id}${SEPARATOR}`) ? [id] : [],
  );
  return named.toSorted((a, b) => a.length - b.length).at(-1) ?? OPENING_REPORT.filter;
}

export function parseReportLink(link: string): ReportChoice | null {
  const [page, ...words] = link.toLowerCase().split(SEPARATOR);
  if (page !== REPORT_WORD && page !== GROUPS_WORD) return null;
  const isGroups = page === GROUPS_WORD;
  return {
    view: isGroups ? 'groups' : 'place',
    place: (isGroups ? undefined : words.find(isPlaceId)) ?? OPENING_REPORT.place,
    windowYears: findWindow(words) ?? REPORT_WINDOW,
    filter: findReportFilter(words),
  };
}

function findLinkedIndicator(link: string): Indicator | undefined {
  return INDICATORS.filter(({ id }) => `${link}${SEPARATOR}`.startsWith(`${id}${SEPARATOR}`))
    .toSorted((a, b) => a.id.length - b.id.length)
    .at(-1);
}

function takeUntilSection(words: string[]): string[] {
  const end = words.findIndex((word) => SECTION_WORDS.includes(word));
  return end === -1 ? words : words.slice(0, end);
}

function readCountry(word: string | undefined): string | null {
  return word !== undefined && COUNTRY.test(word) ? word.toUpperCase() : null;
}

function readPanel(iso3: string | null, words: string[]): PanelView {
  const section = words.find((word) => word === COMPARE_WORD || word === LEDGER_WORD);
  if (section === undefined) return { iso3, panel: null, isFullPage: false, compared: [] };
  const sectionWords = takeUntilSection(words.slice(words.indexOf(section) + 1));
  const isFullPage = sectionWords.includes(FULL_PAGE_WORD);
  if (section === LEDGER_WORD) return { iso3, panel: 'ledger', isFullPage, compared: [] };
  const compared = [iso3, ...sectionWords.map(readCountry)].filter((code) => code !== null);
  return { iso3: null, panel: 'compare', isFullPage, compared: toSlots(compared) };
}

function readPlace(words: string[], panel: PanelName | null): PlaceView {
  const place = words.find(isPlaceId);
  return { place: place ?? WORLD_PLACE, isPlaceOpen: place !== undefined && panel !== 'compare' };
}

export function parseViewLink(link: string): ViewChoice {
  if (parseReportLink(link) !== null) return OPENING_VIEW;
  const text = link.toLowerCase();
  const indicator = findLinkedIndicator(text);
  const allWords = text.slice(indicator?.id.length ?? 0).split(SEPARATOR).filter(Boolean);
  const words = takeUntilSection(allWords);
  const year = words.find((word) => YEAR.test(word));
  const isChange = indicator ? words.includes(CHANGE_WORD) : OPENING_VIEW.mode === 'change';
  const countryWord = words.filter((word) => !isPlaceId(word)).at(-1);
  const panelView = readPanel(readCountry(countryWord), allWords);
  return {
    indicator: indicator ?? OPENING_VIEW.indicator,
    mode: isChange ? 'change' : 'level',
    windowYears: findWindow(words) ?? DEFAULT_WINDOW,
    year: year === undefined ? null : Number(year),
    ...panelView,
    ...readPlace(words, panelView.panel),
  };
}
