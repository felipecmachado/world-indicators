import type { GetFill } from './mapLayers';

export interface FillBlend {
  fills: readonly [GetFill, GetFill];
  share: number;
}

export interface FillLeg {
  from: GetFill;
  to: GetFill;
  share: number;
}

export function createFillBlend(getFill: GetFill): FillBlend {
  return { fills: [getFill, getFill], share: 0 };
}

export function restFill({ fills, share }: FillBlend, getFill: GetFill): FillBlend {
  const [first, second] = fills;
  return share < 0.5
    ? { fills: [getFill, second], share: 0 }
    : { fills: [first, getFill], share: 1 };
}

export function moveFill({ fills }: FillBlend, { from, to, share }: FillLeg): FillBlend {
  const [first, second] = fills;
  const isInPlace = first === from || second === to;
  const isSwapped = !isInPlace && (second === from || first === to);
  return isSwapped
    ? { fills: [to, from], share: 1 - share }
    : { fills: [from, to], share };
}

export function getNearestFill({ fills, share }: FillBlend): GetFill {
  return fills[share < 0.5 ? 0 : 1];
}
