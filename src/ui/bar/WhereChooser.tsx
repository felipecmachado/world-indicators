import { useState, type KeyboardEvent } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { PeerPicks } from '../../app/peerPicks';
import type { BandSelection } from '../../app/useBandSelection';
import type { PlacesState } from '../../app/usePlaces';
import type { ComparedCountry } from '../../app/useScope';
import type { Country } from '../../data/types';
import { useMessages, type Messages } from '../../i18n';
import {
  BLOC_IDS,
  getPlaceName,
  hasChange,
  hasLevelMap,
  isQuarterly,
  POWER_IDS,
  REGION_IDS,
  WORLD_PLACE,
  type IndicatorView,
  type Period,
  type PlaceId,
} from '../../indicators';
import { getNextIndex } from '../listFocus';
import { buildGroupRow, buildMemberRows, type PlaceCell, type PlaceRow } from '../place/placeRows';
import { ColourPicks } from './ColourPicks';
import { CountryPicks } from './CountryPicks';
import { FiguresHead, PlaceFigures, type FigureColumns } from './PlaceFigures';

export interface WhereChooserProps {
  view: IndicatorView | null;
  places: PlacesState;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  peerPicks: PeerPicks | null;
  bands: BandSelection;
  isAskingCountry: boolean;
  onChoose: (place: PlaceId) => void;
  onToggleCountry: (country: Country) => void;
  onAddCountries: (codes: readonly string[]) => void;
  onClearCountries: () => void;
  onClose: () => void;
}

type WhereTab = 'places' | 'countries' | 'colours';

interface PlaceSection {
  title: string | null;
  ids: readonly PlaceId[];
}

interface PlaceButtonProps {
  name: string;
  row: PlaceRow | null;
  columns: FigureColumns;
  isChosen: boolean;
  onChoose: () => void;
}

const ALL_PLACES: readonly PlaceId[] = [WORLD_PLACE, ...REGION_IDS, ...BLOC_IDS, ...POWER_IDS];
const TABS: readonly WhereTab[] = ['places', 'countries', 'colours'];

function listSections({ places }: Messages): PlaceSection[] {
  return [
    { title: null, ids: [WORLD_PLACE] },
    { title: places.regions, ids: REGION_IDS },
    { title: places.blocs, ids: BLOC_IDS },
    { title: places.powers, ids: POWER_IDS },
  ];
}

function findShared(cells: readonly (PlaceCell | null | undefined)[]): Period | null {
  const periods = new Set(cells.flatMap((cell) => (cell ? [cell.period] : [])));
  return periods.size === 1 ? [...periods][0] : null;
}

function findColumns(
  { indicator }: PlacesState,
  rows: readonly (PlaceRow | null)[],
): FigureColumns {
  return {
    hasFigure: hasLevelMap(indicator) && rows.some((row) => row?.figure),
    hasChange: hasChange(indicator) && rows.some((row) => row !== null),
    figurePeriod: findShared(rows.map((row) => row?.figure)),
    changePeriod: findShared(rows.map((row) => row?.change)),
  };
}

function pickTab(isAskingCountry: boolean, hasPicked: boolean, hasColours: boolean): WhereTab {
  if (isAskingCountry || hasPicked) return 'countries';
  return hasColours ? 'colours' : 'places';
}

function PlaceButton({ name, row, columns, isChosen, onChoose }: PlaceButtonProps) {
  const { places } = useMessages();
  const verdict = row?.verdict ?? null;
  const word = verdict ? places.verdicts[verdict] : places.noVerdict;
  return (
    <button
      type="button"
      className="where-option"
      aria-current={isChosen}
      title={row && columns.hasChange ? word : undefined}
      onClick={onChoose}
    >
      <span className="where-name">{name}</span> <PlaceFigures row={row} columns={columns} />
    </button>
  );
}

function moveFocus(event: KeyboardEvent<HTMLElement>): void {
  const options = [...event.currentTarget.querySelectorAll<HTMLElement>('.where-option')];
  const current = options.findIndex((option) => option === document.activeElement);
  const next = current === -1 ? null : getNextIndex(event.key, current, options.length);
  if (next === null) return;
  event.preventDefault();
  options[next].focus();
}

export function WhereChooser(props: WhereChooserProps) {
  const { view, places, countries, compared, peerPicks, bands, isAskingCountry } = props;
  const { onChoose, onToggleCountry, onAddCountries, onClearCountries, onClose } = props;
  const messages = useMessages();
  const { bar } = messages;
  const hasPicked = compared.length > 0;
  const hasColours = bands.indexes.length > 0;
  const [tab, setTab] = useState(() => pickTab(isAskingCountry, hasPicked, hasColours));
  const world = places.getReport(WORLD_PLACE);
  const rows = new Map(
    ALL_PLACES.map((id): [PlaceId, PlaceRow | null] => {
      const report = places.getReport(id);
      return [id, report && buildGroupRow(messages, report)];
    }),
  );
  const isPending = !places.hasFailed && world === null;
  const columns = findColumns(places, [...rows.values()]);
  const countryColumns = findColumns(
    places,
    world ? buildMemberRows(messages, world, countries) : [],
  );
  const isQuarterlyShown = view !== null && isQuarterly(view.lens.indicator);
  return (
    <div className="where-frame">
      <div className="where-tabs" role="group" aria-label={bar.whereTabs}>
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === tab}
            onClick={() => setTab(name)}
          >
            {bar[name]}
          </button>
        ))}
      </div>
      <div className="where-parts" data-tab={tab}>
        <section className="where-part" data-part="places" aria-label={bar.placesTitle}>
          <h3 className="small-caps">{bar.placesTitle}</h3>
          <div className="where-places" onKeyDown={moveFocus}>
            {isPending && <p className="chooser-note">{messages.loadingData}</p>}
            <FiguresHead columns={columns} />
            {listSections(messages).map(({ title, ids }) => (
              <div key={ids[0]} role="group" aria-label={title ?? messages.places.names.world}>
                {title && <p className="where-title">{title}</p>}
                {ids.map((id) => (
                  <PlaceButton
                    key={id}
                    name={getPlaceName(messages, id)}
                    row={rows.get(id) ?? null}
                    columns={columns}
                    isChosen={id === places.place && !hasPicked && !(id === WORLD_PLACE && hasColours)}
                    onChoose={() => onChoose(id)}
                  />
                ))}
              </div>
            ))}
          </div>
        </section>
        <CountryPicks
          countries={countries}
          compared={compared}
          peerPicks={peerPicks}
          world={world}
          columns={countryColumns}
          isFirstStop={isAskingCountry || hasPicked}
          onToggle={onToggleCountry}
          onAdd={onAddCountries}
          onClear={onClearCountries}
        />
        {view && <ColourPicks view={view} members={places.members} bands={bands} />}
      </div>
      {isQuarterlyShown && <p className="chooser-note">{messages.places.yearlyFigures}</p>}
      {(hasPicked || hasColours) && (
        <button type="button" className="chooser-show" onClick={onClose}>
          {bar.show}
        </button>
      )}
    </div>
  );
}
