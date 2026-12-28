export interface SavedSwitch {
  key: string;
  isOnByDefault: boolean;
}

export const LEGEND_SWITCH: SavedSwitch = { key: 'world-indicators.legend', isOnByDefault: true };
export const VISITED_SWITCH: SavedSwitch = { key: 'world-indicators.visited', isOnByDefault: false };

const ON = 'on';
const OFF = 'off';

export function readSavedSwitch({ key, isOnByDefault }: SavedSwitch): boolean {
  try {
    const saved = localStorage.getItem(key);
    return saved === ON || (saved !== OFF && isOnByDefault);
  } catch {
    return isOnByDefault;
  }
}

export function saveSwitch({ key }: SavedSwitch, isOn: boolean): void {
  try {
    localStorage.setItem(key, isOn ? ON : OFF);
  } catch {
    return;
  }
}

export function isFirstVisit(openingHash: string, hasVisited: boolean): boolean {
  return !hasVisited && openingHash === '';
}
