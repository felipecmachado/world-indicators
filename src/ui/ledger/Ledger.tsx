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
import type { Continent, Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  buildLedger,
  describeLedgerPeriod,
  getHistory,
  hasOwnPeriods,
  type IndicatorView,
  type Series,
} from '../../indicators';
import { BottomPanel } from '../bottom-panel/BottomPanel';
import { createBarScale } from '../country/barScale';
import { LedgerHead } from './LedgerHead';
import {
  buildRows,
  filterRows,
  RANK_SORT,
  REGIONS,
  sortRows,
  type LedgerRow,
  type LedgerSort,
} from './ledgerRows';
import { LedgerRowView } from './LedgerRowView';
import { buildSparkline, type Sparkline } from './sparkline';
import './ledger.css';

export interface LedgerProps {
  ref: Ref<HTMLElement>;
  view: IndicatorView;
  annualSeries: Series | null;
  countries: CountriesByCode;
  selectedIso3: string | null;
  onSelect: (country: Country) => void;
  onClose: () => void;
}

interface LedgerFiltersProps {
  continent: Continent | null;
  query: string;
  onChangeContinent: (continent: Continent | null) => void;
  onChangeQuery: (query: string) => void;
}

const ALL_REGIONS: readonly (Continent | null)[] = [null, ...REGIONS];

function LedgerFilters(props: LedgerFiltersProps) {
  const { continent, query, onChangeContinent, onChangeQuery } = props;
  const messages = useMessages();
  return (
    <>
      <div className="ledger-regions" role="group" aria-label={messages.chooseRegion}>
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

function buildSparklines(series: Series | null): ReadonlyMap<string, Sparkline> {
  if (!series) return new Map();
  return new Map(
    Object.keys(series.values).map((iso3) => [iso3, buildSparkline(getHistory(series, iso3))]),
  );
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
  const { ref, view, annualSeries, countries, selectedIso3, onSelect, onClose } = props;
  const messages = useMessages();
  const [sort, setSort] = useState<LedgerSort>(RANK_SORT);
  const [continent, setContinent] = useState<Continent | null>(null);
  const [query, setQuery] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const { indicator, windowYears } = view.lens;
  const isOwnPeriod = hasOwnPeriods(indicator);
  const hasFigures = view.series.source === 'ilo-modelled';
  const { language, locale } = messages;

  const allRows = useMemo(
    () => buildRows(messages, buildLedger(messages, view), countries),
    [messages, view, countries],
  );
  const scale = useMemo(() => createBarScale(allRows.map(({ value }) => value)), [allRows]);
  const sparklines = useMemo(() => buildSparklines(annualSeries), [annualSeries]);
  const isSortShown = windowYears === null ? sort.key !== 'from' && sort.key !== 'to' : sort.key !== 'period';
  const shownSort = isSortShown ? sort : RANK_SORT;
  const rows = useMemo(
    () => sortRows(filterRows(language, allRows, { continent, query }), shownSort, locale),
    [language, locale, allRows, continent, query, shownSort],
  );
  const ranked = rows.filter(({ isEstimate }) => !isEstimate);
  const estimates = rows.filter(({ isEstimate }) => isEstimate);
  const hasSelectedRow = rows.some(({ iso3 }) => iso3 === selectedIso3);
  const tabStop = hasSelectedRow ? selectedIso3 : rows.at(0)?.iso3;
  const name = messages.indicators[indicator.id].name;

  useEffect(() => {
    if (selectedIso3 === null) return;
    scroller.current?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedIso3, rows]);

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
      hasHistory={annualSeries !== null}
      hasFigures={hasFigures}
    />
  );

  return (
    <BottomPanel
      ref={ref}
      label={`${messages.ledger}: ${name}`}
      closeLabel={messages.closeLedger}
      onClose={onClose}
      header={
        <>
          <h2 id="ledger-title" className="bottom-panel-title">
            {name}, {describeLedgerPeriod(messages, view)}
          </h2>
          <LedgerFilters
            continent={continent}
            query={query}
            onChangeContinent={setContinent}
            onChangeQuery={setQuery}
          />
        </>
      }
    >
      <div ref={scroller} className="ledger-scroll">
        <table className="ledger-table" aria-labelledby="ledger-title" onKeyDown={moveFocus}>
          <LedgerHead
            view={view}
            annualSeries={annualSeries}
            sort={shownSort}
            hasFigures={hasFigures}
            onSort={setSort}
          />
          <tbody onClick={selectRow}>{ranked.map(renderRow)}</tbody>
          {estimates.length > 0 && (
            <tbody onClick={selectRow}>
              <tr className="ledger-group">
                <th scope="rowgroup" colSpan={2}>
                  {messages.unrankedEstimates}
                </th>
              </tr>
              {estimates.map(renderRow)}
            </tbody>
          )}
        </table>
        <p className="ledger-empty" role="status">
          {rows.length === 0 && messages.noCountryFound}
        </p>
      </div>
    </BottomPanel>
  );
}
