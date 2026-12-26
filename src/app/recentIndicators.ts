import { findIndicator, type IndicatorId } from '../indicators';

export const RECENT_KEY = 'world-indicators.recent';
export const MAX_RECENT = 5;

function parseIds(text: string | null): IndicatorId[] {
  const saved: unknown = JSON.parse(text ?? '[]');
  if (!Array.isArray(saved)) return [];
  const ids = saved.flatMap((id) => (typeof id === 'string' && findIndicator(id)?.id) || []);
  return [...new Set(ids)].slice(0, MAX_RECENT);
}

export function readRecentIds(): IndicatorId[] {
  try {
    return parseIds(localStorage.getItem(RECENT_KEY));
  } catch {
    return [];
  }
}

export function saveRecentIds(ids: readonly IndicatorId[]): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids));
  } catch {
    return;
  }
}

export function addRecentId(ids: readonly IndicatorId[], opened: IndicatorId): IndicatorId[] {
  return [opened, ...ids.filter((id) => id !== opened)].slice(0, MAX_RECENT);
}
