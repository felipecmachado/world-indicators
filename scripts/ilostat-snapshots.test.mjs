import { describe, expect, it } from 'vitest';
import {
  hasEstimateNote,
  keepAfterLastBreak,
  keepAfterLastRecount,
  readAiExposure,
  sharePublicSector,
} from './ilostat-snapshots.mjs';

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

describe('readAiExposure', () => {
  it('counts gradients 1 to 4 and leaves out minimal exposure and the unclassified', () => {
    const years = readAiExposure([
      createRow('2024', 'GAI_GRADIENT_TOTAL', 200),
      createRow('2024', 'GAI_GRADIENT_1', 10),
      createRow('2024', 'GAI_GRADIENT_2', 20),
      createRow('2024', 'GAI_GRADIENT_3', 12),
      createRow('2024', 'GAI_GRADIENT_4', 8),
      createRow('2024', 'GAI_GRADIENT_5', 40),
      createRow('2024', 'GAI_GRADIENT_X', 110),
    ]);
    expect(years).toEqual([{ period: '2024', share: 25, unclassified: 55 }]);
  });

  it('has no figure for a year whose jobs are all unclassified, or with two surveys', () => {
    const years = readAiExposure([
      createRow('2024', 'GAI_GRADIENT_TOTAL', 200),
      createRow('2024', 'GAI_GRADIENT_1', 10, { source: 'BA:2' }),
      createRow('2025', 'GAI_GRADIENT_TOTAL', 200),
      createRow('2025', 'GAI_GRADIENT_X', 200),
    ]);
    expect(years).toEqual([]);
  });
});

describe('keepAfterLastRecount', () => {
  it('drops the years before the unclassified share jumped', () => {
    const years = [
      { period: '2010', share: 8.9, unclassified: 80 },
      { period: '2011', share: 37.6, unclassified: 43 },
      { period: '2012', share: 38, unclassified: 42 },
    ];
    expect(keepAfterLastRecount(years).map(({ period }) => period)).toEqual(['2011', '2012']);
  });

  it('keeps every year when it moves little', () => {
    const years = [
      { period: '2023', share: 36, unclassified: 43 },
      { period: '2024', share: 35.2, unclassified: 44 },
    ];
    expect(keepAfterLastRecount(years)).toEqual(years);
  });
});
