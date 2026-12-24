export interface BarPlacement {
  leftPercent: number;
  widthPercent: number;
}

export interface BarScale {
  zeroPercent: number;
  place: (value: number) => BarPlacement;
}

const EDGE_PERCENT = 1;

export function createBarScale(values: readonly number[]): BarScale {
  const finite = values.filter(Number.isFinite);
  const min = Math.min(0, ...finite);
  const max = Math.max(0, ...finite);
  const span = max - min || 1;
  const toPercent = (value: number) =>
    EDGE_PERCENT + ((value - min) / span) * (100 - 2 * EDGE_PERCENT);
  const zeroPercent = toPercent(0);

  return {
    zeroPercent,
    place: (value) => {
      const end = toPercent(Math.min(value, max));
      return {
        leftPercent: Math.min(zeroPercent, end),
        widthPercent: Math.abs(end - zeroPercent),
      };
    },
  };
}
