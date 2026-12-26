import { useMessages } from '../../i18n';
import { markEstimate, type ComparisonCell } from '../../indicators';
import { PendingFigure } from '../pending/PendingFigure';

export interface FigureCellProps {
  cell: ComparisonCell;
  isPending: boolean;
}

export function FigureCell({ cell, isPending }: FigureCellProps) {
  const messages = useMessages();
  const { text, period, isEstimate } = cell;
  if (isPending) {
    return (
      <td>
        <PendingFigure />
      </td>
    );
  }
  if (text === null) return <td className="compare-missing">{messages.noData}</td>;
  return (
    <td>
      {markEstimate(messages, text, isEstimate)}
      {period !== null && <small>{period}</small>}
    </td>
  );
}
