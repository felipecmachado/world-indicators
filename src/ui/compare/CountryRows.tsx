import type { ComparedCountry } from '../../app/useScope';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import type { ComparisonRow } from '../../indicators';
import { PendingPeriod } from '../pending/PendingFigure';
import type { Emphasise, OpenLine } from './emphasis';
import { FigureCell } from './FigureCell';

export interface CountryRowsProps {
  rows: readonly ComparisonRow[];
  compared: readonly ComparedCountry[];
  onEmphasise: Emphasise;
  onOpen: OpenLine;
}

export function CountryRows({ rows, compared, onEmphasise, onOpen }: CountryRowsProps) {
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
              onPointerEnter={() => onEmphasise(iso3)}
              onPointerLeave={() => onEmphasise(null)}
              onFocus={() => onEmphasise(iso3)}
              onBlur={() => onEmphasise(null)}
              onClick={({ shiftKey }) => onOpen(iso3, shiftKey)}
            >
              <th scope="row">
                <span className="compare-swatch" style={{ background: color }} />
                <button type="button">{getMapLabel(messages.language, country)}</button>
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
