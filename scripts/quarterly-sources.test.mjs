import { describe, expect, it } from 'vitest';
import { dropUnfinishedQuarters, mergeSources } from './quarterly-sources.mjs';

describe('mergeSources', () => {
  it('prefers the source with the newest quarter and fills the rest from the others', () => {
    const merged = mergeSources([
      { source: 'old', period: '2024-Q3', value: 5 },
      { source: 'old', period: '2024-Q4', value: 6 },
      { source: 'new', period: '2024-Q4', value: 7 },
      { source: 'new', period: '2025-Q1', value: 8 },
    ]);
    expect(Object.fromEntries(merged)).toEqual({ '2024-Q3': 5, '2024-Q4': 7, '2025-Q1': 8 });
  });

  it('prefers the longer source when both end in the same quarter', () => {
    const merged = mergeSources([
      { source: 'short', period: '2025-Q1', value: 1 },
      { source: 'long', period: '2024-Q4', value: 2 },
      { source: 'long', period: '2025-Q1', value: 3 },
    ]);
    expect(merged.get('2025-Q1')).toBe(3);
  });
});

describe('dropUnfinishedQuarters', () => {
  it('keeps a quarter only once it is over', () => {
    const rows = [{ period: '2026-Q3' }, { period: '2026-Q4' }];
    expect(dropUnfinishedQuarters(rows, new Date('2026-12-23'))).toEqual([rows[0]]);
    expect(dropUnfinishedQuarters(rows, new Date('2027-01-01'))).toEqual(rows);
  });
});
