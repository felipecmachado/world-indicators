import { describe, expect, it, vi } from 'vitest';
import { getReliefShare } from './relief';

describe('getReliefShare', () => {
  it('fades the relief out once the image would look blurred', () => {
    vi.stubGlobal('window', { devicePixelRatio: 1 });
    const imageScale = 6144 / 1600;
    expect(getReliefShare(imageScale * 0.5, 6144)).toBe(1);
    expect(getReliefShare(imageScale * 1.7, 6144)).toBeGreaterThan(0);
    expect(getReliefShare(imageScale * 1.7, 6144)).toBeLessThan(1);
    expect(getReliefShare(imageScale * 4, 6144)).toBe(0);
    vi.unstubAllGlobals();
  });
});
