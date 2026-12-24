import './legend.css';

export interface LegendStatusProps {
  name: string;
  hasFailed: boolean;
  onRetry: () => void;
}

export function LegendStatus({ name, hasFailed, onRetry }: LegendStatusProps) {
  return (
    <section className="legend panel" aria-label="Legend">
      <div className="legend-body">
        <h2 className="legend-title">{name}</h2>
        <p className="legend-unit" role={hasFailed ? 'alert' : 'status'}>
          {hasFailed ? 'The indicator data could not be loaded.' : 'Loading the indicator data…'}
        </p>
      </div>
      {hasFailed && (
        <button type="button" className="legend-toggle" onClick={onRetry}>
          Try again
        </button>
      )}
    </section>
  );
}
