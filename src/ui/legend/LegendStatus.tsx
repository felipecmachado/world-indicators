import { useMessages } from '../../i18n';
import './legend.css';

export interface LegendStatusProps {
  name: string;
  hasFailed: boolean;
  onRetry: () => void;
}

export function LegendStatus({ name, hasFailed, onRetry }: LegendStatusProps) {
  const messages = useMessages();
  return (
    <section className="legend panel" aria-label={messages.legend}>
      <div className="legend-body">
        <h2 className="legend-title">{name}</h2>
        <p className="legend-unit" role={hasFailed ? 'alert' : 'status'}>
          {hasFailed ? messages.dataFailed : messages.loadingData}
        </p>
      </div>
      {hasFailed && (
        <button type="button" className="legend-toggle" onClick={onRetry}>
          {messages.tryAgain}
        </button>
      )}
    </section>
  );
}
