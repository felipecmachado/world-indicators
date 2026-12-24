import { useMessages } from '../../i18n';
import { markEstimate, type ComparisonCell } from '../../indicators';

export interface FigureCellProps {
  cell: ComparisonCell;
}

export function FigureCell({ cell: { text, period, isEstimate } }: FigureCellProps) {
  const messages = useMessages();
  if (text === null) return <td className="compare-missing">{messages.noData}</td>;
  return (
    <td>
      {markEstimate(messages, text, isEstimate)}
      {period !== null && <small>{period}</small>}
    </td>
  );
}
