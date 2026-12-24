import { describe, expect, it } from 'vitest';
import { keepsTimelineOn, leaveTimeline } from './timelineChoice';
import { parseViewLink } from './viewLink';

describe('keepsTimelineOn', () => {
  it('turns the timeline on for a link with a year', () => {
    expect(keepsTimelineOn(false, parseViewLink('poverty-2012'))).toBe(true);
    expect(keepsTimelineOn(false, parseViewLink('unemployment-change-3y-2019-bra'))).toBe(true);
    expect(keepsTimelineOn(false, parseViewLink('unemployment-2019-vs-bra-arg'))).toBe(true);
  });

  it('leaves it as it is for a link without one', () => {
    expect(keepsTimelineOn(false, parseViewLink(''))).toBe(false);
    expect(keepsTimelineOn(false, parseViewLink('unemployment-change-3y-ledger'))).toBe(false);
    expect(keepsTimelineOn(true, parseViewLink('poverty'))).toBe(true);
  });
});

describe('leaveTimeline', () => {
  it('goes back to the latest year and keeps the rest', () => {
    const opened = parseViewLink('unemployment-change-5y-2019-bra-ledger');
    expect(leaveTimeline(opened)).toEqual(parseViewLink('unemployment-change-5y-bra-ledger'));
  });
});
