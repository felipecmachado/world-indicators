import { describe, expect, it } from 'vitest';
import {
  getEscapeStep,
  readShortcut,
  type KeyPress,
  type OpenParts,
  type ShortcutScope,
} from './shortcuts';

const FREE: KeyPress = { key: '', hasModifier: false, isTyping: false, isOnControl: false };
const MAP: ShortcutScope = { choosers: ['what', 'where', 'when'], hasYearsOnMap: true };
const CLOSED: OpenParts = {
  chooser: false,
  report: false,
  panel: false,
  page: false,
  colours: false,
};

function press(key: string, details: Partial<KeyPress> = {}, scope: ShortcutScope = MAP) {
  return readShortcut({ ...FREE, key, ...details }, scope);
}

describe('readShortcut', () => {
  it.each([
    ['/', 'what'],
    ['w', 'where'],
    ['W', 'where'],
    ['t', 'when'],
    ['T', 'when'],
    [' ', 'play'],
  ])('reads %j as %s', (key, shortcut) => {
    expect(press(key)).toBe(shortcut);
  });

  it('leaves the other keys alone', () => {
    expect(press('x')).toBeNull();
    expect(press('Enter')).toBeNull();
  });

  it('leaves a key alone with a modifier or in a text field', () => {
    expect(press('w', { hasModifier: true })).toBeNull();
    expect(press('/', { isTyping: true })).toBeNull();
    expect(press(' ', { isTyping: true })).toBeNull();
  });

  it('leaves Space to the button that has the focus, and to nothing else', () => {
    expect(press(' ', { isOnControl: true })).toBeNull();
    expect(press('t', { isOnControl: true })).toBe('when');
  });

  it('plays only while the years are on the map', () => {
    expect(press(' ', {}, { ...MAP, hasYearsOnMap: false })).toBeNull();
  });

  it('opens only the choosers that are on the page', () => {
    const report: ShortcutScope = { choosers: ['what'], hasYearsOnMap: false };
    expect(press('/', {}, report)).toBe('what');
    expect(press('w', {}, report)).toBeNull();
    expect(press('/', {}, { ...report, choosers: [] })).toBeNull();
  });
});

describe('getEscapeStep', () => {
  it('steps back from the chooser to the panel to the colours', () => {
    const open = { ...CLOSED, chooser: true, panel: true, colours: true };
    expect(getEscapeStep(open)).toBe('chooser');
    expect(getEscapeStep({ ...open, chooser: false })).toBe('panel');
    expect(getEscapeStep({ ...open, chooser: false, panel: false })).toBe('colours');
    expect(getEscapeStep(CLOSED)).toBeNull();
  });

  it('leaves the report before what is behind it, and the country before the full page', () => {
    expect(getEscapeStep({ ...CLOSED, report: true, panel: true })).toBe('report');
    expect(getEscapeStep({ ...CLOSED, panel: true, page: true })).toBe('panel');
    expect(getEscapeStep({ ...CLOSED, page: true, colours: true })).toBe('page');
  });
});
