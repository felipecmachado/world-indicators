import type { Messages } from '../../i18n';
import { hasChange, hasStatuses, type PlaceReport } from '../../indicators';

export function describeNoLine(
  { report }: Messages,
  { indicator, method }: PlaceReport,
): string | null {
  if (!hasChange(indicator) && !hasStatuses(indicator)) return report.noChangeLine;
  return method === 'not-averaged' ? report.noAverageLine : null;
}
