export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Position {
  left: number;
  top: number;
}

export type PanelSide = 'right' | 'below' | 'below-end';

export const GAP = 12;
export const MARGIN = 20;

function keepInside(start: number, size: number, available: number): number {
  return Math.max(MARGIN, Math.min(start, available - size - MARGIN));
}

export function placePanel(anchor: Box, panel: Size, screen: Size, side: PanelSide): Position {
  const starts: Record<PanelSide, Position> = {
    right: { left: anchor.right + GAP, top: anchor.bottom - panel.height },
    below: { left: anchor.left, top: anchor.bottom + GAP },
    'below-end': { left: anchor.right - panel.width, top: anchor.bottom + GAP },
  };
  const { left, top } = starts[side];
  return {
    left: keepInside(left, panel.width, screen.width),
    top: keepInside(top, panel.height, screen.height),
  };
}
