import { describe, expect, it } from 'vitest';
import { readTable, readUpdated } from './oecd.mjs';

const TABLE = {
  code: 'health-coverage',
  flow: 'DSD_HEALTH_PROT@DF_HEALTH_PROT',
  key: { MEASURE: 'HIC', INSURANCE_TYPE: 'COVGCMED' },
};
const HEADER = 'REF_AREA,MEASURE,INSURANCE_TYPE,TIME_PERIOD,OBS_VALUE,OBS_STATUS,OBS_STATUS2';
const YEARS = ['2022', '2023', '2024'];
const MAP_CODES = new Set(['MEX', 'ROU', 'USA']);

function read(...lines) {
  return readTable(TABLE, [HEADER, ...lines].join('\n'), YEARS, MAP_CODES);
}

describe('readTable', () => {
  it('keeps the figures of the map countries, in order, and leaves the gaps', () => {
    const { values } = read(
      'USA,HIC,COVGCMED,2024,39.2,A,',
      'USA,HIC,COVGCMED,2021,38.4,A,',
      'OECD,HIC,COVGCMED,2024,97,A,',
      'MEX,HIC,COVGCMED,2022,77.8,E,',
      'MEX,HIC,COVGCMED,2023,,M,',
    );
    expect(Object.entries(values)).toEqual([
      ['MEX', [77.8, null, null]],
      ['USA', [null, null, 39.2]],
    ]);
  });

  it('marks estimated, imputed and provisional figures, and breaks, in any status column', () => {
    const { estimates, breaks } = read(
      'MEX,HIC,COVGCMED,2022,77.8,E,B',
      'MEX,HIC,COVGCMED,2023,77.6,I,',
      'ROU,HIC,COVGCMED,2023,89,A,',
      'ROU,HIC,COVGCMED,2024,88.8,P,',
      'USA,HIC,COVGCMED,2024,39.2,D,',
    );
    expect(estimates).toEqual({ MEX: '110', ROU: '001' });
    expect(breaks).toEqual({ MEX: '100' });
  });

  it('rejects another series, a bad figure and a repeated year', () => {
    expect(() => read('USA,HIC,PHIN,2024,60,A,')).toThrow('row of another series');
    expect(() => read('USA,HIC,COVGCMED,2024,n/a,A,')).toThrow('bad value "n/a"');
    expect(() =>
      read('USA,HIC,COVGCMED,2024,39.2,A,', 'USA,HIC,COVGCMED,2024,39.3,A,'),
    ).toThrow('two figures for one year');
    expect(() => read('OECD,HIC,COVGCMED,2024,97,A,')).toThrow('no countries');
  });
});

describe('readUpdated', () => {
  it('reads the date of the data and not that of another table', () => {
    const text = [
      '<structure:ContentConstraint id="CR_A_OTHER" validFrom="2020-01-01T00:00:00Z">',
      '<structure:ContentConstraint id="CR_A_DSD_HEALTH_PROT@DF_HEALTH_PROT" agencyID="OECD.ELS.HD" validFrom="2026-11-12T15:48:37Z">',
    ].join('');
    expect(readUpdated(TABLE, text)).toBe('2026-11-12');
    expect(() => readUpdated(TABLE, '<message:Structure/>')).toThrow('no date of the last update');
  });
});
