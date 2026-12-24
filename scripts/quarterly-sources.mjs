import { hasEnded } from '../src/indicators/periods.ts';

const SURVEY_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NO_SURVEY = '-';

function getNewestPeriod(rows) {
  return rows.map(({ period }) => period).sort().at(-1);
}

function compareSources(a, b) {
  const [newestA, newestB] = [getNewestPeriod(a), getNewestPeriod(b)];
  if (newestA === newestB) return b.length - a.length;
  return newestA < newestB ? 1 : -1;
}

export function mergeSources(rows) {
  const sources = [...Map.groupBy(rows, ({ source }) => source).values()].sort(compareSources);
  const values = new Map();
  for (const row of sources.flat()) {
    if (!values.has(row.period)) values.set(row.period, row);
  }
  return values;
}

export function labelSurveys(entries) {
  const sources = [...new Set(entries.flatMap((entry) => entry?.source ?? []))];
  if (sources.length < 2) return null;
  return entries
    .map((entry) => (entry ? SURVEY_LABELS[sources.indexOf(entry.source)] : NO_SURVEY))
    .join('');
}

export function dropUnfinishedQuarters(rows, now) {
  return rows.filter(({ period }) => hasEnded(period, now));
}
