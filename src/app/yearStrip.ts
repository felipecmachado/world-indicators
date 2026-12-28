import type { ViewChoice } from './viewChoice';

export function keepsStripOpen(isOpen: boolean, opened: ViewChoice): boolean {
  return isOpen || opened.year !== null;
}

export function leaveYears(choice: ViewChoice): ViewChoice {
  return { ...choice, year: null };
}
