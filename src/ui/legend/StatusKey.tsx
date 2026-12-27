import { useMessages } from '../../i18n';
import type { StatusCount } from '../../indicators';
import '../status/status.css';

export interface StatusKeyProps {
  counts: readonly StatusCount[];
  pressed: readonly number[];
  onToggle: (index: number) => void;
}

export function StatusKey({ counts, pressed, onToggle }: StatusKeyProps) {
  const { statuses, highlightOnMap } = useMessages();
  return (
    <div className="legend-key legend-statuses" role="group" aria-label={highlightOnMap}>
      {counts.map(({ status, color, count }, index) => (
        <button
          key={status}
          type="button"
          className="legend-status"
          aria-pressed={pressed.includes(index)}
          onClick={() => onToggle(index)}
        >
          <span className="status-swatch" style={{ background: color }} />
          <span>{statuses.names[status]}</span>
          <strong>{count}</strong>
        </button>
      ))}
    </div>
  );
}
