import { describe, expect, it } from 'vitest';
import { dropUnfinishedQuarters, labelSurveys, mergeSources } from './quarterly-sources.mjs';

describe('mergeSources', () => {
  it('prefers the source with the newest quarter and fills the rest from the others', () => {
    const merged = mergeSources([
      { source: 'old', period: '2024-Q3', value: 5 },
      { source: 'old', period: '2024-Q4', value: 6 },
      { source: 'new', period: '2024-Q4', value: 7 },
      { source: 'new', period: '2025-Q1', value: 8 },
    ]);
    expect([...merged.values()].map(({ period, value }) => [period, value]).sort()).toEqual([
      ['2024-Q3', 5],
      ['2024-Q4', 7],
      ['2025-Q1', 8],
    ]);
  });

  it('prefers the longer source when both end in the same quarter', () => {
    const merged = mergeSources([
      { source: 'short', period: '2025-Q1', value: 1 },
      { source: 'long', period: '2024-Q4', value: 2 },
      { source: 'long', period: '2025-Q1', value: 3 },
    ]);
    expect(merged.get('2025-Q1').value).toBe(3);
  });
});

describe('labelSurveys', () => {
  it('tells the sources of a merged row apart, and says nothing about a single one', () => {
    const [old, newer] = [{ source: 'BA:432' }, { source: 'BA:2241' }];
    expect(labelSurveys([old, undefined, old, newer])).toBe('A-AB');
    expect(labelSurveys([old, undefined, old])).toBeNull();
  });
});

describe('dropUnfinishedQuarters', () => {
  it('keeps a quarter only once it is over', () => {
    const rows = [{ period: '2026-Q3' }, { period: '2026-Q4' }];
    expect(dropUnfinishedQuarters(rows, new Date('2026-12-23'))).toEqual([rows[0]]);
    expect(dropUnfinishedQuarters(rows, new Date('2027-01-01'))).toEqual(rows);
  });
});
