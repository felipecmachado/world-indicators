import { VIEW_NAMES, type ViewName } from './viewChoice';

export type ChooserName = 'what' | 'where' | 'when';

export type Shortcut = ChooserName | ViewName | 'play';

export type EscapeStep = 'chooser' | 'panel' | 'picking' | 'colours' | 'countries';

export interface KeyPress {
  key: string;
  hasModifier: boolean;
  isTyping: boolean;
  isOnControl: boolean;
}

export interface ShortcutScope {
  choosers: readonly ChooserName[];
  hasYearsOnMap: boolean;
}

export type OpenParts = Record<EscapeStep, boolean>;

const CHOOSER_KEYS: Partial<Record<string, ChooserName>> = { '/': 'what', w: 'where', t: 'when' };
const PLAY_KEY = ' ';

export const VIEW_KEYS: Readonly<Record<ViewName, string>> = {
  map: '1',
  ranking: '2',
  time: '3',
  summary: '4',
};

const ESCAPE_ORDER: readonly EscapeStep[] = ['chooser', 'panel', 'picking', 'colours', 'countries'];

export function readShortcut(press: KeyPress, scope: ShortcutScope): Shortcut | null {
  if (press.hasModifier || press.isTyping) return null;
  if (press.key === PLAY_KEY) return scope.hasYearsOnMap && !press.isOnControl ? 'play' : null;
  const view = VIEW_NAMES.find((name) => VIEW_KEYS[name] === press.key);
  if (view) return view;
  const chooser = CHOOSER_KEYS[press.key.toLowerCase()];
  return chooser && scope.choosers.includes(chooser) ? chooser : null;
}

export function getEscapeStep(open: OpenParts): EscapeStep | null {
  return ESCAPE_ORDER.find((step) => open[step]) ?? null;
}
