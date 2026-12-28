import { useMessages } from '../../i18n';
import type { Period } from '../../indicators';
import type { PlaceCell, PlaceRow } from '../place/placeRows';
import { VerdictMark } from '../place/VerdictMark';

export interface FigureColumns {
  hasFigure: boolean;
  hasChange: boolean;
  figurePeriod: Period | null;
  changePeriod: Period | null;
}

export interface FiguresHeadProps {
  columns: FigureColumns;
}

export interface PlaceFiguresProps extends FiguresHeadProps {
  row: PlaceRow | null;
}

interface PlaceFigureProps {
  column: 'figure' | 'change';
  cell: PlaceCell | null;
  hasPeriod: boolean;
}

function PlaceFigure({ column, cell, hasPeriod }: PlaceFigureProps) {
  return (
    <span className="where-figure" data-column={column}>
      {cell?.text}
      {cell && hasPeriod && <small>{cell.period}</small>}
    </span>
  );
}

export function FiguresHead({ columns }: FiguresHeadProps) {
  const messages = useMessages();
  return (
    <p className="where-columns" aria-hidden="true">
      {columns.hasFigure && (
        <span className="where-figure" data-column="figure">
          {columns.figurePeriod ?? messages.places.latest}
        </span>
      )}
      {columns.hasChange && (
        <span className="where-figure" data-column="change">
          {columns.changePeriod === null
            ? messages.change
            : messages.bar.sinceHead(columns.changePeriod)}
        </span>
      )}
    </p>
  );
}

export function PlaceFigures({ row, columns }: PlaceFiguresProps) {
  const { places } = useMessages();
  const verdict = row?.verdict ?? null;
  return (
    <>
      {columns.hasFigure && (
        <PlaceFigure
          column="figure"
          cell={row?.figure ?? null}
          hasPeriod={columns.figurePeriod === null}
        />
      )}{' '}
      {columns.hasChange && (
        <>
          <PlaceFigure
            column="change"
            cell={row?.change ?? null}
            hasPeriod={columns.changePeriod === null}
          />
          {row && <VerdictMark verdict={verdict} />}
          {row && (
            <span className="visually-hidden">
              , {verdict ? places.verdicts[verdict] : places.noVerdict}
            </span>
          )}
        </>
      )}
    </>
  );
}
