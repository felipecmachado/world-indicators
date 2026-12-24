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
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const toPercent = (value: number) =>
    EDGE_PERCENT + ((value - min) / span) * (100 - 2 * EDGE_PERCENT);
  const zeroPercent = toPercent(0);

  return {
    zeroPercent,
    place: (value) => {
      const end = toPercent(value);
      return {
        leftPercent: Math.min(zeroPercent, end),
        widthPercent: Math.abs(end - zeroPercent),
      };
    },
  };
}
