import { useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { PeerPicks } from '../../app/peerPicks';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import { searchCountries } from '../../data/searchCountries';
import { splitMatch } from '../../data/splitMatch';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import { lowerFirst } from '../../i18n/lowerFirst';
import { findStatusSpan, getStatusColor, hasStatuses, type PlaceReport } from '../../indicators';
import { ComparedChips } from '../compare/ComparedChips';
import { CompareIcon } from '../icons';
import { getNextIndex } from '../listFocus';
import { buildMemberRows, type PlaceRow } from '../place/placeRows';
import { FiguresHead, PlaceFigures, type FigureColumns } from './PlaceFigures';

export interface CountryPicksProps {
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  peerPicks: PeerPicks | null;
  world: PlaceReport | null;
  columns: FigureColumns;
  isFirstStop: boolean;
  onToggle: (country: Country) => void;
  onAdd: (codes: readonly string[]) => void;
  onClear: () => void;
}

interface PeersOfferProps {
  peerPicks: PeerPicks;
  onAdd: (codes: readonly string[]) => void;
}

interface CountryNameProps {
  name: string;
  query: string;
}

interface CountryFiguresProps {
  iso3: string;
  world: PlaceReport;
  row: PlaceRow | null;
  columns: FigureColumns;
}

function CountryName({ name, query }: CountryNameProps) {
  const found = splitMatch(name, query);
  return (
    <span className="where-name" title={name}>
      {found ? (
        <>
          {found.before}
          <mark>{found.match}</mark>
          {found.after}
        </>
      ) : (
        name
      )}
    </span>
  );
}

function CountryFigures({ iso3, world, row, columns }: CountryFiguresProps) {
  const messages = useMessages();
  const { indicator, series, members } = world;
  const noData = <span className="where-none">{lowerFirst(messages.noData)}</span>;
  if (hasStatuses(indicator)) {
    const span = members.year === null ? null : findStatusSpan(indicator, series, iso3, members.year);
    if (!span) return noData;
    return (
      <span className="where-none">
        <span
          className="status-swatch"
          style={{ background: getStatusColor(indicator, span.status) }}
        />{' '}
        {messages.statuses.names[span.status]}
      </span>
    );
  }
  return row?.figure || row?.change ? <PlaceFigures row={row} columns={columns} /> : noData;
}

function PeersOffer({ peerPicks, onAdd }: PeersOfferProps) {
  const { peers: words, language } = useMessages();
  const { country, peers } = peerPicks;

  const add = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    currentTarget.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true });
    onAdd(peers);
  };

  return (
    <button type="button" className="where-peers" onClick={add}>
      <CompareIcon />
      <span>{words.pickPeers(getDisplayName(language, country))}</span>{' '}
      <small>{words.countPeers(peers.length)}</small>
    </button>
  );
}

export function CountryPicks(props: CountryPicksProps) {
  const { countries, compared, peerPicks, world, columns, isFirstStop } = props;
  const { onToggle, onAdd, onClear } = props;
  const messages = useMessages();
  const { bar } = messages;
  const [query, setQuery] = useState('');
  const [stop, setStop] = useState<string | null>(null);
  const isSearching = query.trim() !== '';
  const results = useMemo(
    () => searchCountries(messages, [...countries.values()], query),
    [messages, countries, query],
  );
  const rows = useMemo(
    () => new Map(world && buildMemberRows(messages, world, countries).map((row) => [row.id, row])),
    [messages, world, countries],
  );
  const picked = new Set(compared.map(({ iso3 }) => iso3));
  const tabStop = results.some(({ iso3 }) => iso3 === stop) ? stop : results.at(0)?.iso3;

  const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
    const { currentTarget, key, target } = event;
    const boxes = [...currentTarget.querySelectorAll<HTMLElement>('[type="checkbox"]')];
    const current = boxes.findIndex((box) => box === target);
    if (current === -1) {
      if (key === 'Enter' && isSearching && results.length > 0) onToggle(results[0]);
      if (key !== 'ArrowDown') return;
    }
    const next = current === -1 ? 0 : getNextIndex(key, current, boxes.length);
    if (next === null) return;
    event.preventDefault();
    boxes.at(next)?.focus();
  };

  return (
    <section
      className="where-part"
      data-part="countries"
      aria-label={bar.countriesTitle}
      onKeyDown={moveFocus}
    >
      <div className="where-head">
        <h3 className="small-caps">{bar.countriesTitle}</h3>
        {compared.length > 0 && (
          <>
            <span role="status">{bar.countPicked(compared.length)}</span>
            <button type="button" onClick={onClear}>
              {bar.clearPicked}
            </button>
          </>
        )}
      </div>
      {compared.length > 0 && <ComparedChips compared={compared} onRemove={onToggle} />}
      {peerPicks?.isOffered && <PeersOffer peerPicks={peerPicks} onAdd={onAdd} />}
      <input
        type="search"
        className="panel-field"
        data-first-stop={isFirstStop}
        aria-label={messages.findCountry}
        placeholder={messages.findCountry}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={({ target }) => setQuery(target.value)}
      />
      <p className="chooser-note">{bar.pickedNote}</p>
      <div className="where-places where-countries">
        <FiguresHead columns={columns} />
        {results.map((country) => {
          const { iso3 } = country;
          return (
            <label key={iso3} className="where-option">
              <span className="where-check">
                <input
                  type="checkbox"
                  checked={picked.has(iso3)}
                  tabIndex={iso3 === tabStop ? 0 : -1}
                  onChange={() => onToggle(country)}
                  onFocus={() => setStop(iso3)}
                />
                <CountryName name={getDisplayName(messages.language, country)} query={query} />
              </span>{' '}
              {world && (
                <CountryFigures
                  iso3={iso3}
                  world={world}
                  row={rows.get(iso3) ?? null}
                  columns={columns}
                />
              )}
            </label>
          );
        })}
      </div>
      {results.length === 0 && (
        <p className="chooser-note" role="status">
          {messages.noCountryFound}
        </p>
      )}
    </section>
  );
}
