import { useMessages, type Messages } from '../../i18n';
import {
  getFirstRank,
  getYear,
  hasChangeEnds,
  hasOwnPeriods,
  hasStatuses,
  isOutput,
  isQuarterly,
  type IndicatorView,
  type Series,
} from '../../indicators';
import { ChevronIcon } from '../icons';
import { PendingFigure } from '../pending/PendingFigure';
import { toggleSort, type LedgerSort, type SortKey } from './ledgerRows';

export interface LedgerHeadProps {
  view: IndicatorView;
  annualSeries: Series | null;
  sort: LedgerSort;
  hasFigures: boolean;
  hasWorldShare: boolean;
  onSort: (sort: LedgerSort) => void;
}

interface SortHeaderProps {
  column: SortKey;
  label: string;
  description?: string;
  sort: LedgerSort;
  onSort: (sort: LedgerSort) => void;
}

type SortDirection = 'ascending' | 'descending' | 'none';

function getDirection({ key, isDescending }: LedgerSort, column: SortKey): SortDirection {
  if (key !== column) return 'none';
  return isDescending ? 'descending' : 'ascending';
}

function SortHeader({ column, label, description, sort, onSort }: SortHeaderProps) {
  return (
    <th scope="col" className={`ledger-${column}`} aria-sort={getDirection(sort, column)}>
      <button
        type="button"
        aria-label={description}
        title={description}
        onClick={() => onSort(toggleSort(sort, column))}
      >
        {label}
        <ChevronIcon />
      </button>
    </th>
  );
}

function getMeasureLabel(messages: Messages, { lens }: IndicatorView): string {
  if (lens.windowYears !== null) {
    return messages.changeIn(messages.getChangeUnit(lens.valueStyle, null));
  }
  return isOutput(lens.indicator) ? messages.changeUnits[lens.valueStyle] : messages.modes.level;
}

export function LedgerHead(props: LedgerHeadProps) {
  const { view, annualSeries, sort, hasFigures, hasWorldShare, onSort } = props;
  const messages = useMessages();
  const { lens, span } = view;
  const isOwnPeriod = hasOwnPeriods(lens.indicator);
  const hasEnds = hasChangeEnds(view);
  const shared = { sort, onSort };

  if (hasStatuses(lens.indicator)) {
    const { status, sinceHead } = messages.statuses;
    return (
      <thead>
        <tr>
          <SortHeader column="country" label={messages.country} {...shared} />
          <SortHeader column="region" label={messages.region} {...shared} />
          <SortHeader column="measure" label={status} {...shared} />
          <SortHeader column="period" label={sinceHead} {...shared} />
        </tr>
      </thead>
    );
  }

  return (
    <thead>
      <tr>
        <SortHeader
          column="rank"
          label="#"
          description={messages.rankFrom[getFirstRank(view)]}
          {...shared}
        />
        <SortHeader column="country" label={messages.country} {...shared} />
        <SortHeader column="region" label={messages.region} {...shared} />
        {!hasEnds && isOwnPeriod && (
          <SortHeader
            column="period"
            label={isQuarterly(lens.indicator) ? messages.quarter : messages.year}
            {...shared}
          />
        )}
        {hasEnds && (
          <>
            <SortHeader
              column="from"
              label={isOwnPeriod || span.from === null ? messages.from : span.from}
              {...shared}
            />
            <SortHeader column="to" label={isOwnPeriod ? messages.to : span.to} {...shared} />
          </>
        )}
        <SortHeader column="measure" label={getMeasureLabel(messages, view)} {...shared} />
        {hasWorldShare && (
          <th scope="col" className="ledger-share">
            {messages.worldShare}
          </th>
        )}
        <th scope="col" className="ledger-history">
          {annualSeries ? (
            messages.sinceYear(`${getYear(annualSeries.periods[0])}`)
          ) : (
            <PendingFigure />
          )}
        </th>
        {hasFigures && (
          <th scope="col" className="ledger-figures">
            {messages.figures}
          </th>
        )}
      </tr>
    </thead>
  );
}
