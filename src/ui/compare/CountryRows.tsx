import type { ComparedCountry } from '../../app/usePanels';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import type { ComparisonRow } from '../../indicators';
import { PendingPeriod } from '../pending/PendingFigure';
import type { Emphasise } from './emphasis';
import { FigureCell } from './FigureCell';

export interface CountryRowsProps {
  rows: readonly ComparisonRow[];
  compared: readonly ComparedCountry[];
  onEmphasise: Emphasise;
}

export function CountryRows({ rows, compared, onEmphasise }: CountryRowsProps) {
  const messages = useMessages();
  return (
    <div className="country-rows">
      <table
        aria-label={messages.comparedFigures}
        aria-busy={rows.some(({ isPending }) => isPending)}
      >
        <thead>
          <tr>
            <th scope="col">{messages.country}</th>
            {rows.map(({ id, label, isPending }) => (
              <th key={id} scope="col">
                {label}
                {isPending && <PendingPeriod />}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {compared.map(({ iso3, color, country }, index) => (
            <tr
              key={iso3}
              tabIndex={0}
              onPointerEnter={() => onEmphasise(iso3)}
              onPointerLeave={() => onEmphasise(null)}
              onFocus={() => onEmphasise(iso3)}
              onBlur={() => onEmphasise(null)}
            >
              <th scope="row">
                <span className="compare-swatch" style={{ background: color }} />
                {getMapLabel(messages.language, country)}
              </th>
              {rows.map(({ id, cells, isPending }) => (
                <FigureCell key={id} cell={cells[index]} isPending={isPending} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
