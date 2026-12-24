export interface SavedSwitch {
  key: string;
  isOnByDefault: boolean;
}

export const TIMELINE_SWITCH: SavedSwitch = {
  key: 'world-indicators.timeline',
  isOnByDefault: false,
};
export const LEGEND_SWITCH: SavedSwitch = { key: 'world-indicators.legend', isOnByDefault: true };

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
