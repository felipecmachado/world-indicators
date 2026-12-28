import type { MouseEvent } from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  getPlaceName,
  hasChange,
  hasGoodDirection,
  hasLevelMap,
  hasStatuses,
  isPlaceId,
  PLACE_SETS,
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type Period,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import { moveGridFocus } from './gridFocus';
import { FigureCells, MemberCell } from './ReportCells';

export interface PlacesTableProps {
  indicator: Indicator;
  reports: readonly PlaceReport[];
  windowYears: ChangeWindow | null;
  chosenYear: Period | null;
  onOpen: (place: PlaceId) => void;
}

const PLAIN_COLUMN_COUNT = 3;
const CHANGE_COLUMN_COUNT = 2;

function findShared(periods: readonly (Period | undefined)[]): Period | null {
  const known = new Set(periods.filter((period) => period !== undefined));
  return known.size === 1 ? [...known][0] : null;
}

function describePlaceRow(messages: Messages, name: string, indicator: Indicator): string {
  return messages.report.openOnMap(`${name}, ${messages.indicators[indicator.id].name}`);
}

function describeMembersHead(
  { report, statuses }: Messages,
  indicator: Indicator,
  hasMoves: boolean,
): string {
  if (hasStatuses(indicator)) return statuses.countriesByStatus;
  if (!hasMoves) return report.countriesByLevel;
  return hasGoodDirection(indicator) ? report.countriesJudged : report.countriesMoved;
}

export function PlacesTable(props: PlacesTableProps) {
  const { indicator, reports, windowYears, chosenYear, onOpen } = props;
  const messages = useMessages();
  const words = messages.report;
  const hasFigures = reports.some(({ method }) => method !== 'not-averaged');
  const hasLevels = hasFigures && hasLevelMap(indicator);
  const isMove = windowYears !== null && hasChange(indicator);
  const hasMoves = hasFigures && isMove;
  const columnCount =
    PLAIN_COLUMN_COUNT + Number(hasLevels) + (hasMoves ? CHANGE_COLUMN_COUNT : 0);
  const figureYear = findShared(reports.map(({ figure }) => figure?.period));
  const baseYear = findShared(reports.map(({ change }) => change?.basePeriod));

  const openRow = ({ target }: MouseEvent<HTMLTableElement>) => {
    const id =
      target instanceof Element &&
      target.closest<HTMLElement>('tr[data-place]')?.dataset.place;
    if (id && isPlaceId(id)) onOpen(id);
  };

  return (
    <table
      className="report-table place-report places-table"
      aria-label={messages.indicators[indicator.id].name}
      onClick={openRow}
      onKeyDown={moveGridFocus}
    >
      <thead>
        <tr>
          <td className="report-theme" />
          <th scope="col" className="report-name">
            {words.place}
          </th>
          {hasLevels && (
            <th scope="col" className="report-figure">
              {chosenYear === null
                ? words.nowIn(figureYear)
                : (figureYear ?? messages.places.latest)}
            </th>
          )}
          {hasMoves && windowYears !== null && (
            <>
              <th scope="col" className="report-change">
                {baseYear === null ? words.changeOver(windowYears) : words.changeSince(baseYear)}
              </th>
              <th scope="col" className="report-verdict">
                {messages.places.verdict}
              </th>
            </>
          )}
          <th scope="col" className="report-members">
            {describeMembersHead(messages, indicator, isMove)}
          </th>
        </tr>
      </thead>
      {PLACE_SETS.map(({ id, placeIds }) => (
        <tbody key={id}>
          <tr className="report-theme-row">
            <th scope="rowgroup" colSpan={columnCount}>
              {messages.places[id]}
            </th>
          </tr>
          {reports
            .filter(({ placeId }) => placeIds.includes(placeId))
            .map((report, index) => {
              const { placeId } = report;
              const name = getPlaceName(messages, placeId);
              return (
                <tr key={placeId} data-place={placeId}>
                  {index === 0 && (
                    <th scope="rowgroup" className="report-theme" rowSpan={placeIds.length}>
                      {messages.places[id]}
                    </th>
                  )}
                  <th scope="row" className="report-name">
                    <button
                      type="button"
                      tabIndex={placeId === WORLD_PLACE ? 0 : -1}
                      title={describePlaceRow(messages, name, indicator)}
                    >
                      {name}
                    </button>
                  </th>
                  {hasFigures && (
                    <FigureCells
                      report={report}
                      hasYear={figureYear === null}
                      hasLevel={hasLevels}
                      hasMove={hasMoves}
                    />
                  )}
                  <td className="report-members">
                    <MemberCell report={report} hasEstimates={false} />
                  </td>
                </tr>
              );
            })}
        </tbody>
      ))}
    </table>
  );
}
