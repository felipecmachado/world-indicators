export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface FinderPlace {
  top: number;
  left: number;
}

const MARGIN = 18;
const GAP = 14;

export function placeFinder(
  field: Box,
  bar: Box,
  finderWidth: number,
  screenWidth: number,
): FinderPlace {
  const centered = bar.left + (bar.width - finderWidth) / 2;
  const last = screenWidth - MARGIN - finderWidth;
  return {
    top: field.top + field.height + GAP,
    left: Math.max(MARGIN, Math.min(centered, last)),
  };
}
