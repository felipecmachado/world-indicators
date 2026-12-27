import { useMessages, type Messages } from '../../i18n';
import type { StatusCount } from '../../indicators';
import './status.css';

export interface StatusCountsProps {
  counts: readonly StatusCount[];
}

export interface ColorCount {
  color: string;
  count: number;
}

export interface StatusBarProps {
  counts: readonly ColorCount[];
  missing: number;
}

export function describeStatusCounts(
  { statuses }: Messages,
  counts: readonly StatusCount[],
): string {
  return counts.map(({ status, count }) => `${statuses.names[status]}: ${count}`).join(', ');
}

export function StatusBar({ counts, missing }: StatusBarProps) {
  return (
    <div className="members-bar" aria-hidden="true">
      {counts.map(
        ({ color, count }) =>
          count > 0 && <span key={color} style={{ flexGrow: count, background: color }} />,
      )}
      {missing > 0 && <span data-part="missing" style={{ flexGrow: missing }} />}
    </div>
  );
}

export function StatusCounts({ counts }: StatusCountsProps) {
  const messages = useMessages();
  return (
    <ul className="status-list status-counts">
      {counts.map(({ status, color, count }) => (
        <li key={status}>
          <span className="status-swatch" style={{ background: color }} />
          <span>{messages.statuses.names[status]}</span>
          <strong>{count}</strong>
        </li>
      ))}
    </ul>
  );
}
