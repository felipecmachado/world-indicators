import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IndicatorId } from '../indicators';
import { addRecentId, readRecentIds, RECENT_KEY, saveRecentIds } from './recentIndicators';

function stubStorage(): Map<string, string> {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  });
  return entries;
}

describe('addRecentId', () => {
  it('keeps the last five, the newest first and none twice', () => {
    const opened: IndicatorId[] = ['gdp', 'inflation', 'poverty', 'gdp', 'atms', 'savings', 'trade'];
    const recent = opened.reduce<IndicatorId[]>((ids, id) => addRecentId(ids, id), []);
    expect(recent).toEqual(['trade', 'savings', 'atms', 'gdp', 'poverty']);
  });
});

describe('saved recent indicators', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('start empty and come back as they were saved', () => {
    const entries = stubStorage();
    expect(readRecentIds()).toEqual([]);
    saveRecentIds(['gdp', 'inflation']);
    expect(readRecentIds()).toEqual(['gdp', 'inflation']);
    expect([...entries.keys()]).toEqual([RECENT_KEY]);
  });

  it.each([
    ['nonsense', []],
    ['{"gdp":1}', []],
    ['["gdp","unicorns",7,"gdp","atms"]', ['gdp', 'atms']],
  ])('read %s as %j', (saved, ids) => {
    stubStorage().set(RECENT_KEY, saved);
    expect(readRecentIds()).toEqual(ids);
  });

  it('do without storage when the frame forbids it', () => {
    const refuse = () => {
      throw new DOMException('denied', 'SecurityError');
    };
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse });
    expect(readRecentIds()).toEqual([]);
    expect(() => saveRecentIds(['gdp'])).not.toThrow();
  });
});
