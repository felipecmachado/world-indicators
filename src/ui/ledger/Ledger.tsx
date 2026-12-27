import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { BandSelection } from '../../app/useBandSelection';
import type { Continent, Country } from '../../data/types';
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
import { BottomPanel } from '../bottom-panel/BottomPanel';
import type { PanelButtons } from '../bottom-panel/usePanelFocus';
import { BridgeKey } from '../chart/BridgeKey';
import { createBarScale } from '../country/barScale';
import { CloseIcon } from '../icons';
import { FullPage } from '../full-page/FullPage';
import { LedgerHead } from './LedgerHead';
import {
  buildRows,
  filterRows,
  keepBands,
  keepMembers,
  RANK_SORT,
  REGIONS,
  sortRows,
  STATUS_SORT,
  type LedgerRow,
  type LedgerSort,
} from './ledgerRows';
import { LedgerRowView } from './LedgerRowView';
import { buildSparkline, type Sparkline } from './sparkline';
import './ledger.css';

export interface LedgerProps {
  ref: Ref<HTMLElement>;
  buttons: PanelButtons;
  isFullPage: boolean;
  view: IndicatorView;
  annualSeries: Series | null;
  countries: CountriesByCode;
  selectedIso3: string | null;
  group: GroupId | null;
  members: readonly string[];
  bands: BandSelection;
  onLeaveGroup: () => void;
  onSelect: (country: Country) => void;
  onExpand: () => void;
  onBack: () => void;
  onClose: () => void;
}

interface LedgerRowGroup {
  group: LedgerGroup;
  title: string | null;
  rows: LedgerRow[];
}

interface GroupNoteProps {
  highlight: ReactNode;
  group: GroupId;
  onLeaveGroup: () => void;
}

interface LedgerFiltersProps {
  highlight: ReactNode;
  group: GroupId | null;
  onLeaveGroup: () => void;
  continent: Continent | null;
  query: string;
  onChangeContinent: (continent: Continent | null) => void;
  onChangeQuery: (query: string) => void;
}

const ALL_REGIONS: readonly (Continent | null)[] = [null, ...REGIONS];

function GroupNote({ highlight, group, onLeaveGroup }: GroupNoteProps) {
  const { places } = useMessages();
  return (
    <div className="ledger-regions ledger-group-note">
      {highlight}
      <span>{places.onlyLabels[group]}</span>
      <button type="button" className="ledger-chip" onClick={onLeaveGroup}>
        {places.showAllCountries}
      </button>
    </div>
  );
}

function LedgerFilters(props: LedgerFiltersProps) {
  const { highlight, group, continent, query, onChangeContinent, onChangeQuery, onLeaveGroup } = props;
  const messages = useMessages();
  return (
    <>
      {group ? (
        <GroupNote highlight={highlight} group={group} onLeaveGroup={onLeaveGroup} />
      ) : (
        <div className="ledger-regions" role="group" aria-label={messages.chooseRegion}>
          {highlight}
          {ALL_REGIONS.map((option) => (
            <button
              key={option}
              type="button"
              className="ledger-chip"
              aria-pressed={option === continent}
              onClick={() => onChangeContinent(option)}
            >
              {option === null ? messages.allRegions : messages.continents[option]}
            </button>
          ))}
        </div>
      )}
      <input
        type="search"
        className="panel-field"
        aria-label={messages.findCountry}
        placeholder={messages.findCountry}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={({ target }) => onChangeQuery(target.value)}
      />
    </>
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
  const { ref, buttons, isFullPage, view, annualSeries, countries, selectedIso3 } = props;
  const { group, members, bands, onLeaveGroup, onSelect, onExpand, onBack, onClose } = props;
  const messages = useMessages();
  const [sort, setSort] = useState<LedgerSort>(RANK_SORT);
  const [continent, setContinent] = useState<Continent | null>(null);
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
    () => keepMembers(buildRows(messages, buildLedger(messages, view), countries), group, members),
    [messages, view, countries, group, members],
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
  const shownContinent = group ? null : continent;
  const openingSort = isStatus ? STATUS_SORT : RANK_SORT;
  const shownSort = isSortShown && sort.key !== 'rank' ? sort : openingSort;
  const rows = useMemo(
    () => sortRows(filterRows(language, shownRows, { continent: shownContinent, query }), shownSort, locale),
    [language, locale, shownRows, shownContinent, query, shownSort],
  );
  const hasSelectedRow = rows.some(({ iso3 }) => iso3 === selectedIso3);
  const tabStop = hasSelectedRow ? selectedIso3 : rows.at(0)?.iso3;
  const name = messages.indicators[indicator.id].name;

  useEffect(() => {
    if (selectedIso3 === null) return;
    scroller.current?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedIso3, rows, isFullPage]);

  const selectRow = (event: MouseEvent<HTMLElement>) => {
    const iso3 = event.target instanceof Element && event.target.closest('tr')?.dataset.iso3;
    const country = iso3 && countries.get(iso3);
    if (country) onSelect(country);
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

  const label = `${messages.ledger}: ${name}`;
  const header = (
    <>
      <h2 id="ledger-title" className="bottom-panel-title">
        {name}, {describeLedgerPeriod(messages, view)}
      </h2>
      <LedgerFilters
        highlight={
          bands.indexes.length > 0 && (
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
          )
        }
        continent={shownContinent}
        group={group}
        query={query}
        onChangeContinent={setContinent}
        onLeaveGroup={onLeaveGroup}
        onChangeQuery={setQuery}
      />
    </>
  );
  const table = (
    <>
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
            <tbody key={group} onClick={selectRow}>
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
      {rows.some(({ isEuroAreaFigure }) => isEuroAreaFigure) && (
        <p className="ledger-key">{messages.euroAreaShare}</p>
      )}
      {rows.some(({ iso3 }) => sparklines.get(iso3)?.bridgePath) && (
        <div className="ledger-key">
          <BridgeKey text={messages.bridgedYears} />
        </div>
      )}
    </>
  );

  if (isFullPage) {
    return (
      <FullPage backButton={buttons.backButton} label={label} header={header} onBack={onBack}>
        {table}
      </FullPage>
    );
  }
  return (
    <BottomPanel
      ref={ref}
      expandButton={buttons.expandButton}
      label={label}
      closeLabel={messages.closeLedger}
      header={header}
      onExpand={onExpand}
      onClose={onClose}
    >
      {table}
    </BottomPanel>
  );
}
