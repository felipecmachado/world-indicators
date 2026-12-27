const PUBLIC_SECTOR = 'INS_SECTOR_PUB';
const ALL_SECTORS = 'INS_SECTOR_TOTAL';
const EXPOSED_CLASSES = ['GAI_GRADIENT_1', 'GAI_GRADIENT_2', 'GAI_GRADIENT_3', 'GAI_GRADIENT_4'];
const UNCLASSIFIED = 'GAI_GRADIENT_X';
const ALL_OCCUPATIONS = 'GAI_GRADIENT_TOTAL';
const MAX_UNCLASSIFIED_STEP = 15;
const SHARE_DECIMALS = 4;
const NOTE_SEPARATOR = '_';
const ESTIMATE_NOTES = ['C15:6326', 'C15:6331', 'C15:6332', 'C15:6565'];

function toShare(part, whole) {
  return Number(((part / whole) * 100).toFixed(SHARE_DECIMALS));
}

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
    shares.set(period, toShare(part.value, whole.value));
  }
  return shares;
}

export function readAiExposure(rows) {
  const years = [];
  for (const [period, classes] of Map.groupBy(rows, (row) => row.period)) {
    const exposed = classes.filter(({ classification }) => EXPOSED_CLASSES.includes(classification));
    const rest = classes.find(({ classification }) => classification === UNCLASSIFIED);
    const whole = classes.find(({ classification }) => classification === ALL_OCCUPATIONS);
    if (exposed.length === 0 || !whole?.value) continue;
    if (classes.some(({ source }) => source !== whole.source)) continue;
    const people = exposed.reduce((sum, { value }) => sum + value, 0);
    years.push({
      period,
      share: toShare(people, whole.value),
      unclassified: toShare(rest?.value ?? 0, whole.value),
    });
  }
  return years.toSorted((a, b) => (a.period < b.period ? -1 : 1));
}

export function keepAfterLastRecount(years) {
  const lastRecount = years.findLastIndex(
    ({ unclassified }, index) =>
      index > 0 && Math.abs(unclassified - years[index - 1].unclassified) >= MAX_UNCLASSIFIED_STEP,
  );
  return years.slice(Math.max(lastRecount, 0));
}
