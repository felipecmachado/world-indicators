import { WORLD_PLACE, type PlaceId } from '../indicators';
import {
  addToSlots,
  isFull,
  listCompared,
  removeFromSlots,
  toSlots,
  type ComparedSlots,
} from './comparison';
import { OPENING_VIEW, type ViewChoice, type ViewName } from './viewChoice';

export function openView(choice: ViewChoice, view: ViewName): ViewChoice {
  return { ...choice, view };
}

export function hasCompared({ compared }: ViewChoice): boolean {
  return listCompared(compared).length > 0;
}

function compare(choice: ViewChoice, compared: ViewChoice['compared']): ViewChoice {
  return { ...choice, compared, place: WORLD_PLACE, isPlaceOpen: false };
}

export function addCompared(choice: ViewChoice, iso3: string): ViewChoice | null {
  const { compared, iso3: opened } = choice;
  if (!hasCompared(choice)) return compare(choice, toSlots(opened === null ? [iso3] : [opened, iso3]));
  if (compared.includes(iso3)) return choice;
  return isFull(compared) ? null : compare(choice, addToSlots(compared, iso3));
}

export function addAllCompared(choice: ViewChoice, codes: readonly string[]): ViewChoice {
  return compare(choice, codes.reduce(addToSlots, choice.compared));
}

export function openOverTime(choice: ViewChoice, compared: ComparedSlots): ViewChoice {
  return { ...compare(choice, compared), view: 'time', iso3: null };
}

export function openCountrySummary(choice: ViewChoice, iso3: string): ViewChoice {
  return { ...compare(choice, toSlots([iso3])), view: 'summary', iso3: null };
}

export function removeCompared(choice: ViewChoice, iso3: string): ViewChoice {
  const compared = removeFromSlots(choice.compared, iso3);
  return { ...choice, compared: listCompared(compared).length > 0 ? compared : [] };
}

export function toggleCompared(choice: ViewChoice, iso3: string): ViewChoice | null {
  return choice.compared.includes(iso3)
    ? removeCompared(choice, iso3)
    : addCompared(choice, iso3);
}

export function clearCompared(choice: ViewChoice): ViewChoice {
  return { ...choice, compared: [] };
}

export function leaveComparison(choice: ViewChoice, before: ViewChoice | null): ViewChoice {
  const { view, place, iso3, isPlaceOpen } = before ?? OPENING_VIEW;
  return {
    ...clearCompared(choice),
    view: view === 'time' ? 'map' : view,
    place,
    iso3,
    isPlaceOpen,
  };
}

export function closePage(choice: ViewChoice, before: ViewChoice | null): ViewChoice {
  return openView(hasCompared(choice) ? leaveComparison(choice, before) : choice, 'map');
}

export function choosePlace(choice: ViewChoice, place: PlaceId): ViewChoice {
  const isChosen = place === choice.place && !hasCompared(choice);
  const isPlaceOpen = isChosen || choice.view === 'map';
  return { ...choice, place, compared: [], iso3: null, isPlaceOpen };
}

export function openPlace(choice: ViewChoice, place: PlaceId): ViewChoice {
  const chosen = place === choice.place ? choice : choosePlace(choice, place);
  return { ...chosen, iso3: null, isPlaceOpen: true };
}

export function openCountry(choice: ViewChoice, iso3: string): ViewChoice {
  return { ...choice, iso3 };
}

export function closeSheets(choice: ViewChoice): ViewChoice {
  return { ...choice, iso3: null, isPlaceOpen: false };
}

export function leaveGroup(choice: ViewChoice): ViewChoice {
  return { ...choice, place: WORLD_PLACE };
}
