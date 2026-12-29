import { useMemo, useState } from 'react';
import { useMessages } from '../../i18n';
import { ChevronIcon } from '../icons';
import {
  sortPlaceRows,
  toggleColumn,
  type PlaceCell,
  type PlaceColumn,
  type PlaceRow,
  type PlaceSort,
} from './placeRows';
import { VerdictWord } from './VerdictMark';

export interface PlaceTableProps {
  title: string;
  nameLabel: string;
  rows: readonly PlaceRow[];
  openingSort: PlaceSort | null;
  period: string | null;
  basePeriod: string | null;
  figureLabel: string;
  changeLabel: string;
  hasFigure: boolean;
  hasChange: boolean;
  onOpen: (id: string) => void;
}

interface ColumnHeadProps {
  column: PlaceColumn;
  label: string;
  sort: PlaceSort | null;
  onSort: (sort: PlaceSort) => void;
}

interface FigureCellProps {
  cell: PlaceCell | null;
  headPeriod: string | null;
}

type SortDirection = 'ascending' | 'descending' | 'none';

const LONG_TABLE_ROWS = 20;
const WIDE_ROW_LENGTH = 13;
const LONG_VERDICT_LENGTH = 18;

function getCellLength(cell: PlaceCell | null, headPeriod: string | null): number {
  if (!cell) return 0;
  return cell.text.length + (cell.period === headPeriod ? 0 : cell.period.length);
}

function getDirection(sort: PlaceSort | null, column: PlaceColumn): SortDirection {
  if (sort?.column !== column) return 'none';
  return sort.isDescending ? 'descending' : 'ascending';
}

function ColumnHead({ column, label, sort, onSort }: ColumnHeadProps) {
  return (
    <th scope="col" className={`place-${column}`} aria-sort={getDirection(sort, column)}>
      <button type="button" onClick={() => onSort(toggleColumn(sort, column))}>
        {label}
        <ChevronIcon />
      </button>
    </th>
  );
}

function FigureCell({ cell, headPeriod }: FigureCellProps) {
  const messages = useMessages();
  if (!cell) return <span aria-label={messages.noFigure}>–</span>;
  return (
    <>
      {cell.text}
      {cell.period !== headPeriod && <small>{cell.period}</small>}
    </>
  );
}

export function PlaceTable(props: PlaceTableProps) {
  const { title, nameLabel, rows, openingSort, period, basePeriod } = props;
  const { figureLabel, changeLabel, hasFigure, hasChange, onOpen } = props;
  const messages = useMessages();
  const [sort, setSort] = useState(openingSort);
  const { locale } = messages;
  const sorted = useMemo(() => sortPlaceRows(rows, sort, locale), [rows, sort, locale]);
  const isWide = rows.some(
    ({ figure, change }) =>
      getCellLength(figure, period) + getCellLength(change, basePeriod) > WIDE_ROW_LENGTH,
  );
  const hasLongVerdict = rows.some(
    ({ verdict }) =>
      verdict !== null && messages.places.verdicts[verdict].length > LONG_VERDICT_LENGTH,
  );
  const shared = { sort, onSort: setSort };

  return (
    <section className="sheet-section">
      <h3 className="small-caps">{title}</h3>
      <div className="place-scroll" data-long={rows.length > LONG_TABLE_ROWS}>
        <table
          className="place-table"
          aria-label={title}
          data-wide={isWide}
          data-long-verdict={hasLongVerdict}
        >
          <thead>
            <tr>
              <ColumnHead column="name" label={nameLabel} {...shared} />
              {hasFigure && <ColumnHead column="figure" label={figureLabel} {...shared} />}
              {hasChange && (
                <>
                  <ColumnHead column="change" label={changeLabel} {...shared} />
                  <ColumnHead column="verdict" label={messages.places.verdict} {...shared} />
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ id, name, figure, change, verdict }) => (
              <tr key={id}>
                <th scope="row">
                  <button type="button" onClick={() => onOpen(id)}>
                    {name}
                  </button>
                </th>
                {hasFigure && (
                  <td className="place-figure">
                    <FigureCell cell={figure} headPeriod={period} />
                  </td>
                )}
                {hasChange && (
                  <>
                    <td className="place-change">
                      <FigureCell cell={change} headPeriod={basePeriod} />
                    </td>
                    <td className="place-verdict">
                      <VerdictWord verdict={verdict} />
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
