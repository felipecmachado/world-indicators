import { describe, expect, it } from 'vitest';
import { GAP, MARGIN, placePanel, type Box, type Size } from './placePanel';

const SCREEN: Size = { width: 1440, height: 900 };
const PANEL: Size = { width: 440, height: 500 };
const LEGEND: Box = { left: 20, top: 600, right: 360, bottom: 880 };

describe('placePanel', () => {
  it('sits beside the legend, on the same base line', () => {
    expect(placePanel(LEGEND, PANEL, SCREEN, 'right')).toEqual({ left: 360 + GAP, top: 380 });
  });

  it('hangs from a button, from its left or its right edge', () => {
    const button: Box = { left: 600, top: 20, right: 650, bottom: 72 };
    expect(placePanel(button, PANEL, SCREEN, 'below')).toEqual({ left: 600, top: 72 + GAP });
    expect(placePanel(button, PANEL, SCREEN, 'below-end')).toEqual({ left: 210, top: 72 + GAP });
  });

  it('stays inside the window', () => {
    const corner: Box = { left: 1300, top: 800, right: 1344, bottom: 844 };
    expect(placePanel(corner, PANEL, SCREEN, 'below')).toEqual({
      left: 1440 - 440 - MARGIN,
      top: 900 - 500 - MARGIN,
    });
    const small: Size = { width: 400, height: 300 };
    expect(placePanel(LEGEND, PANEL, small, 'right')).toEqual({ left: MARGIN, top: MARGIN });
  });
});
