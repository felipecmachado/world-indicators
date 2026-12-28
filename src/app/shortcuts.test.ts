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
  panel: false,
  picking: false,
  colours: false,
  countries: false,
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
    ['1', 'map'],
    ['2', 'ranking'],
    ['3', 'time'],
    ['4', 'summary'],
    [' ', 'play'],
  ])('reads %j as %s', (key, shortcut) => {
    expect(press(key)).toBe(shortcut);
  });

  it('leaves the other keys alone', () => {
    expect(press('x')).toBeNull();
    expect(press('5')).toBeNull();
    expect(press('Enter')).toBeNull();
  });

  it('leaves a key alone with a modifier or in a text field', () => {
    expect(press('w', { hasModifier: true })).toBeNull();
    expect(press('/', { isTyping: true })).toBeNull();
    expect(press('2', { isTyping: true })).toBeNull();
    expect(press('2', { hasModifier: true })).toBeNull();
    expect(press(' ', { isTyping: true })).toBeNull();
  });

  it('leaves Space to the button that has the focus, and to nothing else', () => {
    expect(press(' ', { isOnControl: true })).toBeNull();
    expect(press('t', { isOnControl: true })).toBe('when');
  });

  it('plays only while the years are on the map', () => {
    expect(press(' ', {}, { ...MAP, hasYearsOnMap: false })).toBeNull();
  });

  it('opens only the choosers that are ready', () => {
    const loading: ShortcutScope = { choosers: ['what', 'where'], hasYearsOnMap: false };
    expect(press('w', {}, loading)).toBe('where');
    expect(press('t', {}, loading)).toBeNull();
    expect(press('4', {}, loading)).toBe('summary');
  });
});

describe('getEscapeStep', () => {
  it('steps back from the chooser to the panel, the picking, the colours and the picked countries', () => {
    const open: OpenParts = { chooser: true, panel: true, picking: true, colours: true, countries: true };
    const onMap: OpenParts = { ...open, chooser: false, panel: false };
    expect(getEscapeStep(open)).toBe('chooser');
    expect(getEscapeStep({ ...open, chooser: false })).toBe('panel');
    expect(getEscapeStep(onMap)).toBe('picking');
    expect(getEscapeStep({ ...onMap, picking: false })).toBe('colours');
    expect(getEscapeStep({ ...CLOSED, countries: true })).toBe('countries');
    expect(getEscapeStep(CLOSED)).toBeNull();
  });
});
