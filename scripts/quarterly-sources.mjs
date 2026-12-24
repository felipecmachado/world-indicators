import { hasEnded } from '../src/indicators/periods.ts';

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
  for (const { period, value } of sources.flat()) {
    if (!values.has(period)) values.set(period, value);
  }
  return values;
}

export function dropUnfinishedQuarters(rows, now) {
  return rows.filter(({ period }) => hasEnded(period, now));
}
