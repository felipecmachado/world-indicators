import { useCallback, useMemo, type Ref } from 'react';
import type { ReportCell, ReportChoice } from '../../app/reportChoice';
import type { ChangeReport } from '../../app/useReport';
import { useMessages } from '../../i18n';
import {
  getPlaceName,
  isComputedWorld,
  isPowerId,
  listReportIndicators,
  listReportThemes,
  PLACE_IDS,
  WORLD_PLACE,
  type Indicator,
  type KindMark,
  type PlaceReports,
} from '../../indicators';
import '../bottom-panel/bottom-panel.css';
import { FullPage } from '../full-page/FullPage';
import { MarkIcon } from '../icons';
import { GroupMatrix } from './GroupMatrix';
import { MatrixKey } from './MatrixKey';
import { PlaceReportTable } from './PlaceReportTable';
import { ReportControls } from './ReportControls';
import { ReportSummary } from './ReportSummary';
import { useReportRows } from './useReportRows';
import './report.css';

export interface ReportPageProps {
  backButton: Ref<HTMLButtonElement>;
  report: ReportChoice;
  reports: PlaceReports | null;
  hasFailed: boolean;
  onChange: ChangeReport;
  onOpenCell: (cell: ReportCell) => void;
  onRetry: () => void;
  onBack: () => void;
}

interface ReportStatusProps {
  ready: number;
  total: number;
  hasFailed: boolean;
  onRetry: () => void;
}

interface ReportNotesProps {
  notes: readonly string[];
  indicators: readonly Indicator[];
  hasMemberKey: boolean;
}

type MemberPart = 'improving' | 'steady' | 'worsening' | 'rising' | 'falling';

const MEMBER_PARTS: readonly MemberPart[] = [
  'improving',
  'steady',
  'worsening',
  'rising',
  'falling',
];

function ReportStatus({ ready, total, hasFailed, onRetry }: ReportStatusProps) {
  const messages = useMessages();
  return (
    <div className="report-status">
      <p role="status">{messages.report.loading(ready, total)}</p>
      {hasFailed && (
        <p role="alert">
          {messages.dataFailed}{' '}
          <button type="button" className="place-action" onClick={onRetry}>
            {messages.tryAgain}
          </button>
        </p>
      )}
    </div>
  );
}

function listEstimateMarks(indicators: readonly Indicator[]): KindMark[] {
  const kinds = new Set(indicators.map(({ estimates }) => estimates));
  return [
    ...(kinds.has('some') ? (['some-estimates'] as const) : []),
    ...(kinds.has('marked') ? (['marked-estimates'] as const) : []),
    ...(kinds.has('all') ? (['estimates'] as const) : []),
  ];
}

function ReportNotes({ notes, indicators, hasMemberKey }: ReportNotesProps) {
  const messages = useMessages();
  return (
    <footer className="report-notes">
      <p>
        {notes.join(' ')}
        {listEstimateMarks(indicators).map((mark) => (
          <span key={mark} className="report-note-mark">
            <MarkIcon mark={mark} />
            {messages.kindDetails[mark]}.
          </span>
        ))}
      </p>
      {hasMemberKey && (
        <ul className="members-counts">
          {MEMBER_PARTS.map((part) => (
            <li key={part}>
              <span className="members-key" data-part={part} />
              {messages.places.verdicts[part]}
            </li>
          ))}
        </ul>
      )}
    </footer>
  );
}

export function ReportPage(props: ReportPageProps) {
  const { backButton, report, reports, hasFailed, onChange, onOpenCell, onRetry, onBack } = props;
  const { view, place, windowYears, filter } = report;
  const messages = useMessages();
  const words = messages.report;
  const isGroups = view === 'groups';
  const indicators = useMemo(() => listReportIndicators(filter), [filter]);
  const themes = useMemo(() => listReportThemes(indicators), [indicators]);
  const placeIds = useMemo(() => (isGroups ? PLACE_IDS : [place]), [isGroups, place]);
  const rows = useReportRows(reports, indicators, placeIds, windowYears);
  const shown = useMemo(
    () => indicators.flatMap(({ id }) => rows.get(id) ?? []),
    [indicators, rows],
  );
  const ready = shown.length / placeIds.length;
  const isComplete = ready === indicators.length;
  const openRow = useCallback(
    (indicator: Indicator) => onOpenCell({ indicator, place }),
    [onOpenCell, place],
  );
  const openPlace = useCallback(
    (opened: ReportChoice['place']) => onChange({ view: 'place', place: opened }),
    [onChange],
  );
  const notes = [
    isGroups ? words.clickCell : words.clickRow,
    ...(shown.some(isComputedWorld) ? [words.computedWorld] : []),
    ...(isGroups || place !== WORLD_PLACE ? [words.computedGroups] : []),
    ...(!isGroups && isPowerId(place) ? [messages.places.powerOrigins[place]] : []),
    words.quarterlyLeftOut,
  ];

  return (
    <FullPage
      backButton={backButton}
      label={`${words.title}: ${isGroups ? words.allGroups : getPlaceName(messages, place)}`}
      header={<ReportControls report={report} onChange={onChange} />}
      onBack={onBack}
    >
      <div key={view} className="report-scroll">
        {!isComplete && (
          <ReportStatus
            ready={ready}
            total={indicators.length}
            hasFailed={hasFailed}
            onRetry={onRetry}
          />
        )}
        {isGroups ? (
          <>
            <MatrixKey windowYears={windowYears} />
            <GroupMatrix
              themes={themes}
              rows={rows}
              isComplete={isComplete}
              windowYears={windowYears}
              onOpen={onOpenCell}
              onOpenPlace={openPlace}
            />
          </>
        ) : (
          <>
            {isComplete && reports && (
              <ReportSummary reports={reports} shown={shown} windowYears={windowYears} />
            )}
            <PlaceReportTable
              themes={themes}
              rows={rows}
              place={place}
              windowYears={windowYears}
              onOpen={openRow}
            />
          </>
        )}
        <ReportNotes notes={notes} indicators={indicators} hasMemberKey={!isGroups} />
      </div>
    </FullPage>
  );
}
