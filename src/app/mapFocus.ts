export interface MapFocus {
  codes: readonly string[];
  bands: readonly number[];
}

export function focusOnCountry(
  opened: string | null,
  compared: readonly string[],
  scope: MapFocus,
): MapFocus {
  if (opened === null) return scope;
  return { codes: [...new Set([...compared, opened])], bands: [] };
}
