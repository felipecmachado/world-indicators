export interface Flag {
  x: number;
  width: number;
}

export const FLAG_GAP = 16;
export const FLAG_SWATCH_SIZE = 10;

export function placeFlags(flags: readonly Flag[], room: number): number[] | null {
  const needed = flags.reduce((sum, { width }) => sum + width, FLAG_GAP * (flags.length - 1));
  if (needed > room) return null;
  const lefts: number[] = [];
  let start = 0;
  for (const { x, width } of flags) {
    const left = Math.max(start, x - FLAG_SWATCH_SIZE / 2);
    lefts.push(left);
    start = left + width + FLAG_GAP;
  }
  let end = room;
  for (let index = flags.length - 1; index >= 0; index -= 1) {
    lefts[index] = Math.min(lefts[index], end - flags[index].width);
    end = lefts[index] - FLAG_GAP;
  }
  return lefts;
}
