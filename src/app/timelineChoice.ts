import type { ViewChoice } from './viewChoice';

export function keepsTimelineOn(isOn: boolean, opened: ViewChoice): boolean {
  return isOn || opened.year !== null;
}

export function leaveTimeline(choice: ViewChoice): ViewChoice {
  return { ...choice, year: null };
}
