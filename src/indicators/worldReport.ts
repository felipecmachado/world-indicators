import { getBandIndex, getBands, type Band } from './bands';
import { createLevelLens, isOutput } from './lens';
import { hidesChange, isEstimate } from './measurements';
import type { MemberReport } from './placeMembers';
import type { MembersReport, PlaceReport } from './placeReport';
import { BLOC_IDS, POWER_IDS, REGION_IDS, WORLD_PLACE, type PlaceId } from './places';
import type { Indicator, PeriodValue } from './types';
import type { Verdict } from './verdict';

export type PlaceSetId = 'everyone' | 'blocs' | 'powers' | 'regions';

export interface PlaceSet {
  id: PlaceSetId;
  placeIds: readonly PlaceId[];
}

export type LineSet = Exclude<PlaceSetId, 'everyone'> | 'none';

export type CountryClusterId = Verdict | 'belowFloor';

export interface CountryCluster {
  id: CountryClusterId;
  members: readonly MemberReport[];
}

export interface Movers {
  up: readonly MemberReport[];
  down: readonly MemberReport[];
}

export interface LevelBand extends Band {
  count: number;
  members: readonly MemberReport[];
}

export interface LevelEntry {
  value: number;
  members: readonly MemberReport[];
}

export interface LevelEnds {
  highest: readonly LevelEntry[];
  lowest: readonly LevelEntry[];
}

export interface PlaceLine {
  placeId: PlaceId;
  history: readonly PeriodValue[];
}

export interface PlaceLines {
  isIndexed: boolean;
  lines: readonly PlaceLine[];
  notAveraged: readonly PlaceId[];
  missing: readonly PlaceId[];
  startless: readonly PlaceId[];
}

export const PLACE_SETS: readonly PlaceSet[] = [
  { id: 'everyone', placeIds: [WORLD_PLACE] },
  { id: 'blocs', placeIds: BLOC_IDS },
  { id: 'powers', placeIds: POWER_IDS },
  { id: 'regions', placeIds: REGION_IDS },
];

export const LINE_SETS: readonly LineSet[] = ['regions', 'blocs', 'powers', 'none'];

const JUDGED_CLUSTERS: readonly CountryClusterId[] = [
  'improving',
  'slowing',
  'steady',
  'worsening',
  'belowFloor',
];
const UNJUDGED_CLUSTERS: readonly CountryClusterId[] = ['rising', 'steady', 'falling', 'belowFloor'];
const MOVER_COUNT = 5;
const LEVEL_END_COUNT = 5;
const INDEX_START = 100;

function getSize({ change }: MemberReport): number {
  return Math.abs(change?.value ?? 0);
}

function getCluster({ change, verdict }: MemberReport): CountryClusterId | null {
  return change && hidesChange(change) ? 'belowFloor' : verdict;
}

export function hasGoodDirection({ change }: Indicator): boolean {
  return change.goodDirection !== null;
}

export function listCountryClusters({ indicator, rows }: MembersReport): CountryCluster[] {
  const ids = hasGoodDirection(indicator) ? JUDGED_CLUSTERS : UNJUDGED_CLUSTERS;
  const bySize = rows.toSorted((a, b) => {
    const [first, second] = [getSize(a), getSize(b)];
    return first === second ? 0 : second - first;
  });
  return ids
    .map((id): CountryCluster => ({
      id,
      members: bySize.filter((member) => getCluster(member) === id),
    }))
    .filter(({ members }) => members.length > 0);
}

export function listMovers({ rows }: MembersReport): Movers {
  const moved = rows.filter(
    ({ change, verdict }) => change !== null && verdict !== null && Number.isFinite(change.value),
  );
  const pick = (sign: number) =>
    moved
      .filter(({ change }) => (change?.value ?? 0) * sign > 0)
      .toSorted((a, b) => getSize(b) - getSize(a))
      .slice(0, MOVER_COUNT);
  return { up: pick(1), down: pick(-1) };
}

export function listLevelBands({ indicator, rows }: MembersReport): LevelBand[] {
  const { scale } = createLevelLens(indicator);
  const known = rows
    .filter(({ level }) => level !== null)
    .toSorted((a, b) => (a.level?.value ?? 0) - (b.level?.value ?? 0));
  return getBands(scale).map((band, index) => {
    const members = known.filter(
      ({ level }) => level && getBandIndex(level.value, scale.thresholds) === index,
    );
    return { ...band, count: members.length, members };
  });
}

function pickLevelEnd(entries: readonly LevelEntry[]): LevelEntry[] {
  const picked: LevelEntry[] = [];
  for (const { value, members } of entries) {
    const isListed = members.length <= LEVEL_END_COUNT - picked.length;
    const listed = members.map((member): LevelEntry => ({ value, members: [member] }));
    picked.push(...(isListed ? listed : [{ value, members }]));
    if (picked.length === LEVEL_END_COUNT) break;
  }
  return picked;
}

export function listLevelEnds({ rows }: MembersReport): LevelEnds {
  const observed = rows.filter(({ level }) => level !== null && !isEstimate(level));
  const values = [...new Set(observed.flatMap(({ level }) => level?.value ?? []))];
  const rising = values
    .toSorted((a, b) => a - b)
    .map((value): LevelEntry => ({
      value,
      members: observed.filter(({ level }) => level?.value === value),
    }));
  return { highest: pickLevelEnd(rising.toReversed()), lowest: pickLevelEnd(rising) };
}

export function listLinePlaces(lineSet: LineSet): PlaceId[] {
  const chosen = PLACE_SETS.find(({ id }) => id === lineSet);
  return [WORLD_PLACE, ...(chosen?.placeIds ?? [])];
}

function isNotAveraged({ method }: PlaceReport): boolean {
  return method === 'not-averaged';
}

function indexHistory(history: readonly PeriodValue[]): PeriodValue[] | null {
  const start = history.at(0)?.value;
  if (!start) return null;
  return history.map((entry) => ({
    ...entry,
    value: entry.value === null ? null : (entry.value / start) * INDEX_START,
  }));
}

export function buildPlaceLines(
  indicator: Indicator,
  reports: readonly PlaceReport[],
): PlaceLines {
  const isIndexed = isOutput(indicator);
  const known = reports.filter(({ figure }) => figure !== null);
  const unknown = reports.filter(({ figure }) => figure === null);
  const drawn = known.map(({ placeId, history }) => ({
    placeId,
    history: isIndexed ? indexHistory(history) : history,
  }));
  return {
    isIndexed,
    lines: drawn.flatMap(({ placeId, history }) => (history ? [{ placeId, history }] : [])),
    notAveraged: unknown.filter(isNotAveraged).map(({ placeId }) => placeId),
    missing: unknown.filter((report) => !isNotAveraged(report)).map(({ placeId }) => placeId),
    startless: drawn.filter(({ history }) => history === null).map(({ placeId }) => placeId),
  };
}
