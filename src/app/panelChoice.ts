import { WORLD_PLACE, type PlaceId } from '../indicators';
import { addToSlots, isFull, removeFromSlots, toSlots } from './comparison';
import type { ViewChoice } from './viewChoice';

export function openComparison(choice: ViewChoice, added: string | null = null): ViewChoice {
  const started = [choice.iso3, added].filter((iso3) => iso3 !== null);
  return {
    ...choice,
    panel: 'compare',
    iso3: null,
    isPlaceOpen: false,
    compared: started.length > 0 ? toSlots(started) : choice.compared,
  };
}

export function openLedger(choice: ViewChoice): ViewChoice {
  return { ...choice, panel: 'ledger' };
}

export function closePanel(choice: ViewChoice): ViewChoice {
  return { ...choice, panel: null, isFullPage: false };
}

export function expandPanel(choice: ViewChoice): ViewChoice {
  return choice.panel === null ? choice : { ...choice, isFullPage: true };
}

export function collapsePanel(choice: ViewChoice): ViewChoice {
  return { ...choice, isFullPage: false };
}

export function removeCompared(choice: ViewChoice, iso3: string): ViewChoice {
  return { ...choice, compared: removeFromSlots(choice.compared, iso3) };
}

export function toggleCompared(choice: ViewChoice, iso3: string): ViewChoice | null {
  const { compared } = choice;
  if (compared.includes(iso3)) return removeCompared(choice, iso3);
  return isFull(compared) ? null : { ...choice, compared: addToSlots(compared, iso3) };
}

export function choosePlace(choice: ViewChoice, place: PlaceId): ViewChoice {
  const uncompared = choice.panel === 'compare' ? closePanel(choice) : choice;
  return { ...uncompared, place, isPlaceOpen: true, iso3: null };
}

export function closeSheets(choice: ViewChoice): ViewChoice {
  return { ...choice, iso3: null, isPlaceOpen: false };
}

export function backToPlace(choice: ViewChoice): ViewChoice {
  return { ...choice, iso3: null, isPlaceOpen: true };
}

export function leaveGroup(choice: ViewChoice): ViewChoice {
  return { ...choice, place: WORLD_PLACE };
}

export function clearPlace(choice: ViewChoice): ViewChoice {
  return { ...leaveGroup(choice), isPlaceOpen: false };
}
