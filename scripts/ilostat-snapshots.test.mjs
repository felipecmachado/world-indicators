import { describe, expect, it } from 'vitest';
import { hasEstimateNote, keepAfterLastBreak, sharePublicSector } from './ilostat-snapshots.mjs';

function createRow(period, classification, value, details = {}) {
  return { period, classification, value, source: 'BA:1', isBreak: false, ...details };
}

describe('hasEstimateNote', () => {
  it('finds a note that says the figure is an estimate, alone or among others', () => {
    expect(hasEstimateNote('C15:6331')).toBe(true);
    expect(hasEstimateNote('C15:6330_C15:6565')).toBe(true);
    expect(hasEstimateNote('C15:6327')).toBe(false);
    expect(hasEstimateNote('')).toBe(false);
  });
});

describe('keepAfterLastBreak', () => {
  it('drops the figures before the last break and keeps the one that carries it', () => {
    const rows = [
      createRow('2018', 'INS_SECTOR_PUB', 5),
      createRow('2019', 'INS_SECTOR_PUB', 6, { isBreak: true }),
      createRow('2021', 'INS_SECTOR_TOTAL', 40, { isBreak: true }),
      createRow('2022', 'INS_SECTOR_PUB', 8),
    ];
    expect(keepAfterLastBreak(rows).map(({ period }) => period)).toEqual(['2021', '2022']);
  });

  it('keeps a series without a break whole', () => {
    const rows = [createRow('2018', 'INS_SECTOR_PUB', 5), createRow('2022', 'INS_SECTOR_PUB', 8)];
    expect(keepAfterLastBreak(rows)).toBe(rows);
  });
});

describe('sharePublicSector', () => {
  it('divides the public sector by all the people employed in the same year', () => {
    const shares = sharePublicSector([
      createRow('2021', 'INS_SECTOR_PUB', 642.833),
      createRow('2021', 'INS_SECTOR_TOTAL', 7679.474),
      createRow('2021', 'INS_SECTOR_PRI', 7036.641),
    ]);
    expect([...shares]).toEqual([['2021', 8.3708]]);
  });

  it('gives no share to a year without one of the two, or with two surveys', () => {
    const shares = sharePublicSector([
      createRow('2020', 'INS_SECTOR_PUB', 10),
      createRow('2021', 'INS_SECTOR_TOTAL', 100),
      createRow('2022', 'INS_SECTOR_PUB', 10),
      createRow('2022', 'INS_SECTOR_TOTAL', 100, { source: 'BA:2' }),
    ]);
    expect(shares.size).toBe(0);
  });
});
