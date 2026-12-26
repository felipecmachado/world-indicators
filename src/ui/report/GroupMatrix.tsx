import { memo, type MouseEvent } from 'react';
import type { ReportCell } from '../../app/reportChoice';
import { useMessages } from '../../i18n';
import {
  getPlaceName,
  isComputedWorld,
  isPlaceId,
  isPowerId,
  PLACE_IDS,
  tallyVerdicts,
  type ChangeWindow,
  type Indicator,
  type PlaceId,
  type PlaceReport,
  type ReportTheme,
} from '../../indicators';
import { PendingFigure } from '../pending/PendingFigure';
import { SlowingMark, VerdictMark } from '../place/VerdictMark';
import { moveGridFocus } from './gridFocus';
import { IndicatorName } from './IndicatorName';
import { buildMatrixCell, describeChangeUnit } from './matrixCell';
import type { PlaceReportRow, ReportRows } from './reportRows';

export interface GroupMatrixProps {
  themes: readonly ReportTheme[];
  rows: ReportRows;
  isComplete: boolean;
  windowYears: ChangeWindow;
  onOpen: (cell: ReportCell) => void;
  onOpenPlace: (place: PlaceId) => void;
}

interface CellProps {
  report: PlaceReport;
  isTabStop: boolean;
}

interface MatrixRowProps {
  indicator: Indicator;
  row: PlaceReportRow | null;
  windowYears: ChangeWindow;
  themeSize: number | null;
  isTabStop: boolean;
}

interface PlaceHeadProps {
  place: PlaceId;
  reports: readonly PlaceReport[] | null;
  onOpen: (place: PlaceId) => void;
}

const THEME_ROW_SPAN = PLACE_IDS.length + 1;

function Cell({ report, isTabStop }: CellProps) {
  const messages = useMessages();
  const { kind, color, ink, text, isSlowing, description } = buildMatrixCell(messages, report);
  return (
    <td>
      <button
        type="button"
        className="matrix-cell"
        data-kind={kind}
        data-place={report.placeId}
        tabIndex={isTabStop ? 0 : -1}
        title={description}
        aria-label={description}
        style={color && ink ? { background: color, color: ink } : undefined}
      >
        {isSlowing && <SlowingMark />}
        <span>{text || (kind === 'no-change' ? '–' : '')}</span>
      </button>
    </td>
  );
}

const MatrixRow = memo(function MatrixRow(props: MatrixRowProps) {
  const { indicator, row, windowYears, themeSize, isTabStop } = props;
  const messages = useMessages();
  return (
    <tr data-indicator={indicator.id}>
      {themeSize !== null && (
        <th scope="rowgroup" className="report-theme" rowSpan={themeSize}>
          <span>{messages.categories[indicator.category]}</span>
        </th>
      )}
      <th scope="row" className="report-name">
        <IndicatorName
          indicator={indicator}
          isComputedWorld={row?.some(isComputedWorld) ?? false}
        />{' '}
        <small>{describeChangeUnit(messages, indicator, windowYears)}</small>
      </th>
      {row
        ? row.map((report, index) => (
            <Cell key={report.placeId} report={report} isTabStop={isTabStop && index === 0} />
          ))
        : PLACE_IDS.map((place) => (
            <td key={place} className="matrix-pending">
              <PendingFigure />
            </td>
          ))}
    </tr>
  );
});

function PlaceHead({ place, reports, onOpen }: PlaceHeadProps) {
  const messages = useMessages();
  const { places, report: words } = messages;
  const judged = reports && tallyVerdicts(reports).judged;
  return (
    <th scope="col" className={isPowerId(place) ? 'matrix-power' : undefined}>
      <button type="button" title={words.openPlace(place)} onClick={() => onOpen(place)}>
        {getPlaceName(messages, place)}
      </button>
      <span className="matrix-tally">
        {judged ? (
          <>
            <span title={places.counts.improving(judged.improving + judged.slowing, judged.slowing)}>
              <VerdictMark verdict="improving" />
              {judged.improving + judged.slowing}
              <span className="visually-hidden"> {places.verdicts.improving}</span>
            </span>
            <span title={places.counts.worsening(judged.worsening)}>
              <VerdictMark verdict="worsening" />
              {judged.worsening}
              <span className="visually-hidden"> {places.verdicts.worsening}</span>
            </span>
          </>
        ) : (
          <PendingFigure />
        )}
      </span>
    </th>
  );
}

export function GroupMatrix(props: GroupMatrixProps) {
  const { themes, rows, isComplete, windowYears, onOpen, onOpenPlace } = props;
  const messages = useMessages();
  const indicators = themes.flatMap((theme) => theme.indicators);
  const first = indicators.at(0)?.id;
  const getColumn = (index: number) =>
    isComplete ? indicators.flatMap(({ id }) => rows.get(id)?.[index] ?? []) : null;

  const openCell = ({ target }: MouseEvent<HTMLElement>) => {
    if (!(target instanceof Element)) return;
    const place = target.closest<HTMLElement>('[data-place]')?.dataset.place;
    const id = target.closest<HTMLElement>('tr')?.dataset.indicator;
    const indicator = indicators.find((item) => item.id === id);
    if (indicator && place && isPlaceId(place)) onOpen({ indicator, place });
  };

  return (
    <table
      className="report-table group-matrix"
      aria-label={messages.report.views.groups}
      onKeyDown={moveGridFocus}
    >
      <thead>
        <tr>
          <td className="report-theme" />
          <th scope="col" className="matrix-corner">
            {messages.report.underNames}
          </th>
          {PLACE_IDS.map((place, index) => (
            <PlaceHead key={place} place={place} reports={getColumn(index)} onOpen={onOpenPlace} />
          ))}
        </tr>
      </thead>
      {themes.map(({ category, indicators: listed }) => (
        <tbody key={category} onClick={openCell}>
          <tr className="report-theme-row">
            <th scope="rowgroup" colSpan={THEME_ROW_SPAN}>
              <span>{messages.categories[category]}</span>
            </th>
          </tr>
          {listed.map((indicator, index) => (
            <MatrixRow
              key={indicator.id}
              indicator={indicator}
              row={rows.get(indicator.id) ?? null}
              windowYears={windowYears}
              themeSize={index === 0 ? listed.length : null}
              isTabStop={indicator.id === first}
            />
          ))}
        </tbody>
      ))}
    </table>
  );
}
