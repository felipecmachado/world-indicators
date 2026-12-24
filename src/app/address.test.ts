import { describe, expect, it } from 'vitest';
import { getShareBase } from './address';

const TOP_WINDOW = { isFramed: false, address: 'https://example.org/map/#poverty' };
const FRAME = { isFramed: true, address: 'https://frame.example.org/' };

describe('getShareBase', () => {
  it('prefers the address set at build time', () => {
    expect(getShareBase('https://example.com/atlas#x', FRAME)).toBe('https://example.com/atlas');
    expect(getShareBase('https://example.com/atlas', TOP_WINDOW)).toBe('https://example.com/atlas');
  });

  it('uses the address of the page when it is the top window', () => {
    expect(getShareBase(undefined, TOP_WINDOW)).toBe('https://example.org/map/');
    expect(getShareBase('', TOP_WINDOW)).toBe('https://example.org/map/');
  });

  it('has nothing to share from inside a frame', () => {
    expect(getShareBase(undefined, FRAME)).toBeNull();
  });
});
