import type { ComparedCountry } from '../../app/usePanels';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { markEstimate, type ComparisonCell, type ComparisonRow } from '../../indicators';

export interface CompareTableProps {
  rows: readonly ComparisonRow[];
  compared: readonly ComparedCountry[];
}

interface CellProps {
  cell: ComparisonCell;
}

function Cell({ cell: { text, period, isEstimate } }: CellProps) {
  const messages = useMessages();
  if (text === null) return <td className="compare-missing">{messages.noData}</td>;
  return (
    <td>
      {markEstimate(messages, text, isEstimate)}
      {period !== null && <small>{period}</small>}
    </td>
  );
}

export function CompareTable({ rows, compared }: CompareTableProps) {
  const messages = useMessages();
  return (
    <div className="compare-figures">
      <table className="compare-table" aria-label={messages.comparedFigures}>
        <thead>
          <tr>
            <td />
            {compared.map(({ iso3, color, country }) => (
              <th key={iso3} scope="col">
                <span className="compare-swatch" style={{ background: color }} />
                {getMapLabel(messages.language, country)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, label, cells }) => (
            <tr key={id}>
              <th scope="row">{label}</th>
              {cells.map((cell) => (
                <Cell key={cell.iso3} cell={cell} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
