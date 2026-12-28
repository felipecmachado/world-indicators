import type { ComparedCountry } from '../../app/useScope';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import type { ComparisonRow } from '../../indicators';
import { PendingPeriod } from '../pending/PendingFigure';
import { FigureCell } from './FigureCell';

export interface CompareTableProps {
  rows: readonly ComparisonRow[];
  compared: readonly ComparedCountry[];
}

export function CompareTable({ rows, compared }: CompareTableProps) {
  const messages = useMessages();
  return (
    <div className="compare-side">
      <table
        className="compare-table"
        aria-label={messages.comparedFigures}
        aria-busy={rows.some(({ isPending }) => isPending)}
      >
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
          {rows.map(({ id, label, cells, isPending }) => (
            <tr key={id}>
              <th scope="row">
                {label}
                {isPending && <PendingPeriod />}
              </th>
              {cells.map((cell) => (
                <FigureCell key={cell.iso3} cell={cell} isPending={isPending} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
