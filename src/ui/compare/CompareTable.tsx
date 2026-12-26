import type { ComparedCountry } from '../../app/usePanels';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import type { ComparisonRow } from '../../indicators';
import { PendingPeriod } from '../pending/PendingFigure';
import { FigureCell } from './FigureCell';

export interface CompareTableProps {
  rows: readonly ComparisonRow[];
  compared: readonly ComparedCountry[];
  onShowAll: () => void;
}

const MAX_COLUMNS = 4;

export function CompareTable({ rows, compared, onShowAll }: CompareTableProps) {
  const messages = useMessages();
  return (
    <div className="compare-side">
      <div className="compare-figures">
        <table
          className="compare-table"
          aria-label={messages.comparedFigures}
          aria-busy={rows.some(({ isPending }) => isPending)}
        >
          <thead>
            <tr>
              <td />
              {compared.slice(0, MAX_COLUMNS).map(({ iso3, color, country }) => (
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
                {cells.slice(0, MAX_COLUMNS).map((cell) => (
                  <FigureCell key={cell.iso3} cell={cell} isPending={isPending} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {compared.length > MAX_COLUMNS && (
        <button type="button" className="compare-all" onClick={onShowAll}>
          {messages.seeAllCountries(compared.length)}
        </button>
      )}
    </div>
  );
}
