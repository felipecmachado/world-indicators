export type ComparedSlots = readonly (string | null)[];

export const MAX_COMPARED = 10;

export function listCompared(slots: ComparedSlots): string[] {
  return slots.flatMap((iso3) => (iso3 === null ? [] : [iso3]));
}

export function toSlots(codes: readonly string[]): ComparedSlots {
  return [...new Set(codes)].slice(0, MAX_COMPARED);
}

export function isFull(slots: ComparedSlots): boolean {
  return listCompared(slots).length >= MAX_COMPARED;
}

export function addToSlots(slots: ComparedSlots, iso3: string): ComparedSlots {
  if (slots.includes(iso3) || isFull(slots)) return slots;
  const free = slots.indexOf(null);
  return free === -1 ? [...slots, iso3] : slots.with(free, iso3);
}

export function removeFromSlots(slots: ComparedSlots, iso3: string): ComparedSlots {
  return slots.map((other) => (other === iso3 ? null : other));
}
