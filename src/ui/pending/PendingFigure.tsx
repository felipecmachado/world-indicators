import { useMessages } from '../../i18n';
import './pending.css';

export function PendingFigure() {
  const messages = useMessages();
  return (
    <span className="pending-figure">
      <span className="visually-hidden">{messages.loading}</span>
    </span>
  );
}

export function PendingPeriod() {
  return (
    <span className="pending-period" aria-hidden="true">
      , 0000
    </span>
  );
}
