export const SHEET_WIDTH_KEY = 'world-indicators.sheet-width';
export const DEFAULT_SHEET_WIDTH = 396;
export const MIN_SHEET_WIDTH = 300;
export const MAX_SHEET_WIDTH = 760;

const KEY_STEP = 24;

export function limitSheetWidth(width: number): number {
  return Math.round(Math.max(MIN_SHEET_WIDTH, Math.min(width, MAX_SHEET_WIDTH)));
}

export function stepSheetWidth(width: number, key: string): number | null {
  if (key === 'ArrowLeft') return limitSheetWidth(width + KEY_STEP);
  if (key === 'ArrowRight') return limitSheetWidth(width - KEY_STEP);
  if (key === 'Home') return MIN_SHEET_WIDTH;
  if (key === 'End') return MAX_SHEET_WIDTH;
  return null;
}

export function readSheetWidth(): number {
  try {
    const saved = Number.parseFloat(localStorage.getItem(SHEET_WIDTH_KEY) ?? '');
    return Number.isFinite(saved) ? limitSheetWidth(saved) : DEFAULT_SHEET_WIDTH;
  } catch {
    return DEFAULT_SHEET_WIDTH;
  }
}

export function saveSheetWidth(width: number): void {
  try {
    localStorage.setItem(SHEET_WIDTH_KEY, String(width));
  } catch {
    return;
  }
}
