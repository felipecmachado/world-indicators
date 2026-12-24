import { describe, expect, it } from 'vitest';
import { flattenWaterLine } from './waterLinePath';

describe('flattenWaterLine', () => {
  it('follows the relative curves of every subpath', () => {
    const lines = flattenWaterLine('M10,20q1,0 2,0 0,4 4,4M50,60q1,1 2,2', 0.04);
    expect(lines).toHaveLength(2);
    expect(lines[0][0]).toEqual([10, 20]);
    expect(lines[0][1]).toEqual([12, 20]);
    expect(lines[0].at(-1)).toEqual([16, 24]);
    expect(lines[0].length).toBeGreaterThan(4);
    expect(lines[1].at(-1)).toEqual([52, 62]);
  });

  it('drops subpaths without length', () => {
    expect(flattenWaterLine('M10,20q0,0 0,0', 0.04)).toEqual([]);
  });
});
