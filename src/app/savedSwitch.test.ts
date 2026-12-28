import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEGEND_SWITCH, readSavedSwitch, saveSwitch, type SavedSwitch } from './savedSwitch';

const OFF_SWITCH: SavedSwitch = { key: 'world-indicators.test', isOnByDefault: false };

function stubStorage(): Map<string, string> {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  });
  return entries;
}

function refuseStorage(): void {
  const refuse = () => {
    throw new DOMException('denied', 'SecurityError');
  };
  vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse });
}

describe('saved switches', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('start as their default says, with the legend open', () => {
    stubStorage();
    expect(readSavedSwitch(OFF_SWITCH)).toBe(false);
    expect(readSavedSwitch(LEGEND_SWITCH)).toBe(true);
  });

  it.each([OFF_SWITCH, LEGEND_SWITCH])('come back as they were saved: $key', (saved) => {
    const entries = stubStorage();
    saveSwitch(saved, true);
    expect(readSavedSwitch(saved)).toBe(true);
    saveSwitch(saved, false);
    expect(readSavedSwitch(saved)).toBe(false);
    expect([...entries.keys()]).toEqual([saved.key]);
  });

  it('ignore a word they do not know', () => {
    const entries = stubStorage();
    entries.set(OFF_SWITCH.key, 'maybe');
    entries.set(LEGEND_SWITCH.key, 'maybe');
    expect(readSavedSwitch(OFF_SWITCH)).toBe(false);
    expect(readSavedSwitch(LEGEND_SWITCH)).toBe(true);
  });

  it('do without storage when the frame forbids it', () => {
    refuseStorage();
    expect(readSavedSwitch(OFF_SWITCH)).toBe(false);
    expect(readSavedSwitch(LEGEND_SWITCH)).toBe(true);
    expect(() => saveSwitch(LEGEND_SWITCH, false)).not.toThrow();
  });
});
