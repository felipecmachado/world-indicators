import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_SHEET_WIDTH,
  limitSheetWidth,
  MAX_SHEET_WIDTH,
  MIN_SHEET_WIDTH,
  readSheetWidth,
  saveSheetWidth,
  SHEET_WIDTH_KEY,
  stepSheetWidth,
} from './sheetWidth';

function stubStorage(saved: string | null): Map<string, string> {
  const entries = new Map(saved === null ? [] : [[SHEET_WIDTH_KEY, saved]]);
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  });
  return entries;
}

afterEach(() => vi.unstubAllGlobals());

describe('the width of the sheet', () => {
  it('stays between the narrowest and the widest', () => {
    expect(limitSheetWidth(10)).toBe(MIN_SHEET_WIDTH);
    expect(limitSheetWidth(450.4)).toBe(450);
    expect(limitSheetWidth(5000)).toBe(MAX_SHEET_WIDTH);
  });

  it('follows the arrow keys, Home and End', () => {
    expect(stepSheetWidth(400, 'ArrowLeft')).toBeGreaterThan(400);
    expect(stepSheetWidth(400, 'ArrowRight')).toBeLessThan(400);
    expect(stepSheetWidth(MIN_SHEET_WIDTH, 'ArrowRight')).toBe(MIN_SHEET_WIDTH);
    expect(stepSheetWidth(400, 'Home')).toBe(MIN_SHEET_WIDTH);
    expect(stepSheetWidth(400, 'End')).toBe(MAX_SHEET_WIDTH);
    expect(stepSheetWidth(400, 'a')).toBeNull();
  });

  it('is read back as it was saved', () => {
    stubStorage(null);
    saveSheetWidth(520);
    expect(readSheetWidth()).toBe(520);
  });

  it('is the usual one when nothing valid is saved', () => {
    stubStorage(null);
    expect(readSheetWidth()).toBe(DEFAULT_SHEET_WIDTH);
    stubStorage('wide');
    expect(readSheetWidth()).toBe(DEFAULT_SHEET_WIDTH);
  });

  it('works without storage', () => {
    const refuse = () => {
      throw new Error('refused');
    };
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse });
    expect(readSheetWidth()).toBe(DEFAULT_SHEET_WIDTH);
    expect(() => saveSheetWidth(500)).not.toThrow();
  });
});
