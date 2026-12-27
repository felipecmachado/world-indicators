const PUBLIC_SECTOR = 'INS_SECTOR_PUB';
const ALL_SECTORS = 'INS_SECTOR_TOTAL';
const SHARE_DECIMALS = 4;
const NOTE_SEPARATOR = '_';
const ESTIMATE_NOTES = ['C15:6326', 'C15:6331', 'C15:6332', 'C15:6565'];

export function hasEstimateNote(notes) {
  return notes.split(NOTE_SEPARATOR).some((note) => ESTIMATE_NOTES.includes(note));
}

export function keepAfterLastBreak(rows) {
  const lastBreak = rows
    .filter(({ isBreak }) => isBreak)
    .map(({ period }) => period)
    .sort()
    .at(-1);
  return lastBreak === undefined ? rows : rows.filter(({ period }) => period >= lastBreak);
}

export function sharePublicSector(rows) {
  const shares = new Map();
  for (const [period, sectors] of Map.groupBy(rows, (row) => row.period)) {
    const [part, whole] = [PUBLIC_SECTOR, ALL_SECTORS].map(
      (sector) => sectors.find(({ classification }) => classification === sector),
    );
    if (!part || !whole?.value || part.source !== whole.source) continue;
    shares.set(period, Number(((part.value / whole.value) * 100).toFixed(SHARE_DECIMALS)));
  }
  return shares;
}
