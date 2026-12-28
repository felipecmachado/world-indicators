import { describe, expect, it } from 'vitest';
import { parseViewLink } from './viewLink';
import { keepsStripOpen, leaveYears } from './yearStrip';

describe('keepsStripOpen', () => {
  it('puts the years on the map for a link with a year', () => {
    expect(keepsStripOpen(false, parseViewLink('poverty-2012'))).toBe(true);
    expect(keepsStripOpen(false, parseViewLink('unemployment-change-3y-2019-bra'))).toBe(true);
    expect(keepsStripOpen(false, parseViewLink('unemployment-2019-vs-bra-arg'))).toBe(true);
  });

  it('leaves them as they are for a link without one', () => {
    expect(keepsStripOpen(false, parseViewLink(''))).toBe(false);
    expect(keepsStripOpen(false, parseViewLink('unemployment-change-3y-ledger'))).toBe(false);
    expect(keepsStripOpen(true, parseViewLink('poverty'))).toBe(true);
  });
});

describe('leaveYears', () => {
  it('goes back to the latest year and keeps the rest', () => {
    const opened = parseViewLink('unemployment-change-5y-2019-bra-ledger');
    expect(leaveYears(opened)).toEqual(parseViewLink('unemployment-change-5y-bra-ledger'));
  });
});
