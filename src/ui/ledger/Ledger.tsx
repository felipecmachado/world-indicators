import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { BandSelection } from '../../app/useBandSelection';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages, type Messages } from '../../i18n';
import {
  buildLedger,
  describeLedgerPeriod,
  formatFloor,
  getHistory,
  hasChangeEnds,
  hasOwnPeriods,
  hasProduced,
  hasMarkedEstimates,
  hasStatuses,
  getOutputKind,
  isOutput,
  LEDGER_GROUPS,
  type GroupId,
  type Indicator,
  type IndicatorView,
  type LedgerGroup,
  type Series,
} from '../../indicators';
import { BridgeKey } from '../chart/BridgeKey';
import { ComparedChips } from '../compare/ComparedChips';
import { CountryPicker } from '../compare/CountryPicker';
import { createBarScale } from '../country/barScale';
import { CloseIcon } from '../icons';
import { ViewFrame } from '../views/ViewFrame';
import { LedgerHead } from './LedgerHead';
import {
  buildRows,
  filterRows,
  keepBands,
  keepMembers,
  RANK_SORT,
  sortRows,
  STATUS_SORT,
  type LedgerRow,
  type LedgerSort,
} from './ledgerRows';
import { LedgerRowView } from './LedgerRowView';
import { buildSparkline, type Sparkline } from './sparkline';
import '../compare/compare-page.css';
import '../views/views.css';
import './ledger.css';

export interface LedgerProps {
  ref: Ref<HTMLElement>;
  view: IndicatorView;
  annualSeries: Series | null;
  countries: CountriesByCode;
  selectedIso3: string | null;
  group: GroupId | null;
  members: readonly string[];
  compared: readonly ComparedCountry[];
  bands: BandSelection;
  onLeaveGroup: () => void;
  onAdd: (country: Country) => void;
  onRemove: (country: Country) => void;
  onPick: (country: Country, isAdding: boolean) => void;
  onSeeOverTime: () => void;
}

interface LedgerRowGroup {
  group: LedgerGroup;
  title: string | null;
  rows: LedgerRow[];
}

interface GroupNoteProps {
  group: GroupId;
  onLeaveGroup: () => void;
}

function GroupNote({ group, onLeaveGroup }: GroupNoteProps) {
  const { places } = useMessages();
  return (
    <div className="ledger-group-note">
      <span>{places.onlyLabels[group]}</span>
      <button type="button" className="ledger-chip" onClick={onLeaveGroup}>
        {places.showAllCountries}
      </button>
    </div>
  );
}

function buildSparklines(
  series: Series | null,
  isOutputSeries: boolean,
): ReadonlyMap<string, Sparkline> {
  if (!series) return new Map();
  return new Map(
    Object.keys(series.values).flatMap((iso3): [string, Sparkline][] => {
      const history = getHistory(series, iso3);
      return isOutputSeries && !hasProduced(history) ? [] : [[iso3, buildSparkline(history)]];
    }),
  );
}

function groupRows(
  messages: Messages,
  indicator: Indicator,
  rows: readonly LedgerRow[],
): LedgerRowGroup[] {
  const kind = getOutputKind(indicator);
  const titles: Record<LedgerGroup, string | null> = {
    ranked: null,
    estimate: messages.unrankedEstimates(hasMarkedEstimates(indicator)),
    floored: messages.unrankedFloored(formatFloor(messages, indicator)),
    started: messages.unrankedStarted[kind],
    none: messages.unrankedNoOutput[kind],
  };
  return LEDGER_GROUPS.map((group) => ({
    group,
    title: titles[group],
    rows: rows.filter((row) => row.group === group),
  })).filter(({ rows: { length } }) => length > 0);
}

function moveFocus(event: KeyboardEvent<HTMLTableElement>): void {
  const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>('tbody button')];
  const index = buttons.findIndex((button) => button === event.target);
  if (index === -1) return;
  const targets: Partial<Record<string, number>> = {
    ArrowUp: Math.max(0, index - 1),
    ArrowDown: Math.min(buttons.length - 1, index + 1),
    Home: 0,
    End: buttons.length - 1,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  buttons[target].focus();
}

export function Ledger(props: LedgerProps) {
  const { ref, view, annualSeries, countries, selectedIso3, group, members, compared } = props;
  const { bands, onLeaveGroup, onAdd, onRemove, onPick, onSeeOverTime } = props;
  const messages = useMessages();
  const [sort, setSort] = useState<LedgerSort>(RANK_SORT);
  const [query, setQuery] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const { indicator, windowYears } = view.lens;
  const isOwnPeriod = hasOwnPeriods(indicator);
  const hasFigures = view.series.source === 'ilo-modelled';
  const hasOutput = isOutput(indicator);
  const isStatus = hasStatuses(indicator);
  const hasWorldShare = hasOutput && windowYears === null;
  const { language, locale } = messages;

  const allRows = useMemo(
    () => keepMembers(buildRows(messages, buildLedger(messages, view), countries), members),
    [messages, view, countries, members],
  );
  const shownRows = useMemo(
    () => keepBands(allRows, bands.indexes, view.getBandIndex),
    [allRows, view, bands.indexes],
  );
  const scale = useMemo(() => createBarScale(allRows.map(({ value }) => value)), [allRows]);
  const sparklines = useMemo(
    () => buildSparklines(isStatus ? null : annualSeries, hasOutput),
    [annualSeries, hasOutput, isStatus],
  );
  const isSortShown = hasChangeEnds(view)
    ? sort.key !== 'period'
    : sort.key !== 'from' && sort.key !== 'to';
  const openingSort = isStatus ? STATUS_SORT : RANK_SORT;
  const shownSort = isSortShown && sort.key !== 'rank' ? sort : openingSort;
  const rows = useMemo(
    () => sortRows(filterRows(language, shownRows, compared.length > 0 ? '' : query), shownSort, locale),
    [language, locale, shownRows, compared, query, shownSort],
  );
  const hasSelectedRow = rows.some(({ iso3 }) => iso3 === selectedIso3);
  const tabStop = hasSelectedRow ? selectedIso3 : rows.at(0)?.iso3;
  const name = messages.indicators[indicator.id].name;
  const ranked = new Set(allRows.map(({ iso3 }) => iso3));
  const withoutData = compared
    .filter(({ iso3 }) => !ranked.has(iso3))
    .map(({ country }) => getDisplayName(language, country));

  useEffect(() => {
    if (selectedIso3 === null) return;
    scroller.current?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedIso3, rows]);

  const selectRow = (event: MouseEvent<HTMLElement>) => {
    const iso3 = event.target instanceof Element && event.target.closest('tr')?.dataset.iso3;
    const country = iso3 && countries.get(iso3);
    if (country) onPick(country, event.shiftKey);
  };

  const keepText = (event: MouseEvent) => {
    if (event.shiftKey) event.preventDefault();
  };

  const renderRow = (row: LedgerRow) => (
    <LedgerRowView
      key={row.iso3}
      row={row}
      fill={view.getFill(row.iso3)}
      scale={scale}
      sparkline={sparklines.get(row.iso3) ?? null}
      isOwnPeriod={isOwnPeriod}
      isSelected={row.iso3 === selectedIso3}
      isTabStop={row.iso3 === tabStop}
      hasFigures={hasFigures}
      hasWorldShare={hasWorldShare}
    />
  );

  return (
    <ViewFrame
      ref={ref}
      label={`${messages.bar.views.ranking}: ${name}`}
      header={
        <>
          <h2 id="ledger-title" className="page-heading">
            {name}, {describeLedgerPeriod(messages, view)}
          </h2>
          {bands.indexes.length > 0 && (
            <button
              type="button"
              className="ledger-chip ledger-highlight"
              aria-pressed="true"
              title={messages.clearHighlight}
              onClick={bands.clear}
            >
              {messages.onlyHighlighted}
              <CloseIcon />
            </button>
          )}
          {group && <GroupNote group={group} onLeaveGroup={onLeaveGroup} />}
          {compared.length > 0 ? (
            <>
              <ComparedChips compared={compared} onRemove={onRemove}>
                <CountryPicker countries={countries} compared={compared} onPick={onAdd} />
              </ComparedChips>
              <button type="button" className="view-action" onClick={onSeeOverTime}>
                {messages.bar.seeOverTime}
              </button>
            </>
          ) : (
            <input
              type="search"
              className="panel-field ledger-find"
              aria-label={messages.findCountry}
              placeholder={messages.findCountry}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={({ target }) => setQuery(target.value)}
            />
          )}
        </>
      }
    >
      <div ref={scroller} className="ledger-scroll">
        <table
          className="ledger-table"
          aria-labelledby="ledger-title"
          data-wide-values={hasWorldShare}
          data-statuses={isStatus}
          onKeyDown={moveFocus}
        >
          <LedgerHead
            view={view}
            annualSeries={annualSeries}
            sort={shownSort}
            hasFigures={hasFigures}
            hasWorldShare={hasWorldShare}
            onSort={setSort}
          />
          {groupRows(messages, indicator, rows).map(({ group, title, rows: groupedRows }) => (
            <tbody key={group} onMouseDown={keepText} onClick={selectRow}>
              {title !== null && (
                <tr className="ledger-group">
                  <th scope="rowgroup" colSpan={2}>
                    {title}
                  </th>
                </tr>
              )}
              {groupedRows.map(renderRow)}
            </tbody>
          ))}
        </table>
        <p className="ledger-empty" role="status">
          {rows.length === 0 && messages.noCountryFound}
        </p>
      </div>
      {withoutData.length > 0 && (
        <p className="view-gap">
          {messages.noData}: {withoutData.join(', ')}
        </p>
      )}
      {rows.some(({ isEuroAreaFigure }) => isEuroAreaFigure) && (
        <p className="ledger-key">{messages.euroAreaShare}</p>
      )}
      {rows.some(({ iso3 }) => sparklines.get(iso3)?.bridgePath) && (
        <div className="ledger-key">
          <BridgeKey text={messages.bridgedYears} />
        </div>
      )}
    </ViewFrame>
  );
}
