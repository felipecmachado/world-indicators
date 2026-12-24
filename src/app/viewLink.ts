import {
  CHANGE_WINDOWS,
  getMode,
  INDICATORS,
  isQuarterly,
  type Indicator,
  type IndicatorLens,
} from '../indicators';
import { toSlots } from './comparison';
import { DEFAULT_WINDOW, OPENING_VIEW, type PanelName, type ViewChoice } from './viewChoice';

export interface LinkedView {
  lens: IndicatorLens;
  pastYear: number | null;
  iso3: string | null;
  panel: PanelName | null;
  compared: readonly string[];
}

type PanelView = Pick<ViewChoice, 'iso3' | 'panel' | 'compared'>;

const SEPARATOR = '-';
const CHANGE_WORD = 'change';
const LEDGER_WORD = 'ledger';
const COMPARE_WORD = 'vs';
const SECTION_WORDS: readonly string[] = [COMPARE_WORD, LEDGER_WORD, 'panel'];
const YEAR = /^20\d{2}$/;
const COUNTRY = /^[a-z]{3}$/;

function listPanelWords({ panel, compared }: LinkedView): string[] {
  if (panel === 'ledger') return [LEDGER_WORD];
  return panel === 'compare' ? [COMPARE_WORD, ...compared.map((iso3) => iso3.toLowerCase())] : [];
}

export function formatViewLink(view: LinkedView): string {
  const { lens, pastYear, iso3 } = view;
  const { indicator, windowYears } = lens;
  const words = [
    indicator.id,
    getMode(lens) === 'change' && CHANGE_WORD,
    windowYears !== null && !isQuarterly(indicator) && `${windowYears}y`,
    pastYear !== null && `${pastYear}`,
    iso3?.toLowerCase(),
    ...listPanelWords(view),
  ];
  return words.filter(Boolean).join(SEPARATOR);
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
  if (section !== COMPARE_WORD) return { iso3, panel: section ? 'ledger' : null, compared: [] };
  const codes = takeUntilSection(words.slice(words.indexOf(COMPARE_WORD) + 1)).map(readCountry);
  const compared = [iso3, ...codes].filter((code) => code !== null);
  return { iso3: null, panel: 'compare', compared: toSlots(compared) };
}

export function parseViewLink(link: string): ViewChoice {
  const text = link.toLowerCase();
  const indicator = findLinkedIndicator(text);
  const allWords = text.slice(indicator?.id.length ?? 0).split(SEPARATOR).filter(Boolean);
  const words = takeUntilSection(allWords);
  const year = words.find((word) => YEAR.test(word));
  const isChange = indicator ? words.includes(CHANGE_WORD) : OPENING_VIEW.mode === 'change';
  return {
    indicator: indicator ?? OPENING_VIEW.indicator,
    mode: isChange ? 'change' : 'level',
    windowYears: CHANGE_WINDOWS.find((window) => words.includes(`${window}y`)) ?? DEFAULT_WINDOW,
    year: year === undefined ? null : Number(year),
    ...readPanel(readCountry(words.at(-1)), allWords),
  };
}
