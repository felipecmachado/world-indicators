import { describe, expect, it } from 'vitest';
import { getNextIndex, listTools, type ToolName, type ToolsState } from './toolList';

const CLOSED: ToolsState = { isTimelineOn: false, hasYears: true, panel: null, isReportOpen: false };

function getToolsOn(state: ToolsState): ToolName[] {
  return listTools(state)
    .filter(({ isOn }) => isOn)
    .map(({ name }) => name);
}

describe('listTools', () => {
  it('lists the timeline, the ledger, the comparison and the report, all off at first', () => {
    expect(listTools(CLOSED).map(({ name }) => name)).toEqual([
      'timeline',
      'ledger',
      'compare',
      'report',
    ]);
    expect(getToolsOn(CLOSED)).toEqual([]);
  });

  it('follows the open panel, one at a time, next to the timeline', () => {
    expect(getToolsOn({ ...CLOSED, panel: 'ledger' })).toEqual(['ledger']);
    expect(getToolsOn({ ...CLOSED, panel: 'compare' })).toEqual(['compare']);
    expect(getToolsOn({ ...CLOSED, isTimelineOn: true, panel: 'compare' })).toEqual([
      'timeline',
      'compare',
    ]);
  });

  it('shows the panel behind the report as off', () => {
    expect(getToolsOn({ ...CLOSED, panel: 'ledger', isReportOpen: true })).toEqual(['report']);
  });

  it('has no timeline for an indicator without years', () => {
    const [timeline] = listTools({ ...CLOSED, isTimelineOn: true, hasYears: false });
    expect(timeline).toEqual({ name: 'timeline', isOn: false, isAvailable: false });
  });
});

describe('getNextIndex', () => {
  it.each([
    ['ArrowDown', 0, 1],
    ['ArrowDown', 2, 0],
    ['ArrowUp', 1, 0],
    ['ArrowUp', 0, 2],
    ['ArrowUp', -1, 2],
    ['ArrowDown', -1, 0],
    ['Home', 2, 0],
    ['End', 0, 2],
  ])('moves with %s from %i to %i', (key, from, to) => {
    expect(getNextIndex(key, from, 3)).toBe(to);
  });

  it('ignores the other keys', () => {
    expect(getNextIndex('a', 0, 3)).toBeNull();
  });
});
