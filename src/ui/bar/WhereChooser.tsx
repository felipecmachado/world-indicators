import type { KeyboardEvent } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { PlacesState } from '../../app/usePlaces';
import type { ComparedCountry } from '../../app/useScope';
import type { Country } from '../../data/types';
import { useMessages, type Messages } from '../../i18n';
import {
  BLOC_IDS,
  getPlaceName,
  hasChange,
  hasLevelMap,
  POWER_IDS,
  REGION_IDS,
  WORLD_PLACE,
  type Period,
  type PlaceId,
} from '../../indicators';
import { buildGroupRow, type PlaceCell, type PlaceRow } from '../place/placeRows';
import { VerdictMark } from '../place/VerdictMark';
import { CountryPicks } from './CountryPicks';
import { getNextIndex } from '../listFocus';

export interface WhereChooserProps {
  places: PlacesState;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  isQuarterlyShown: boolean;
  isAskingCountry: boolean;
  onChoose: (place: PlaceId) => void;
  onToggleCountry: (country: Country) => void;
  onClearCountries: () => void;
  onClose: () => void;
}

interface PlaceSection {
  title: string | null;
  ids: readonly PlaceId[];
}

interface PlaceFigureProps {
  column: 'figure' | 'change';
  cell: PlaceCell | null;
  hasPeriod: boolean;
}

interface PlaceButtonProps {
  name: string;
  row: PlaceRow | null;
  columns: PlaceColumns;
  isChosen: boolean;
  onChoose: () => void;
}

interface PlaceColumns {
  hasFigure: boolean;
  hasChange: boolean;
  figurePeriod: Period | null;
  changePeriod: Period | null;
}

const ALL_PLACES: readonly PlaceId[] = [WORLD_PLACE, ...REGION_IDS, ...BLOC_IDS, ...POWER_IDS];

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

function PlaceFigure({ column, cell, hasPeriod }: PlaceFigureProps) {
  return (
    <span className="where-figure" data-column={column}>
      {cell?.text}
      {cell && hasPeriod && <small>{cell.period}</small>}
    </span>
  );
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
      <span className="where-name">{name}</span>{' '}
      {columns.hasFigure && (
        <PlaceFigure
          column="figure"
          cell={row?.figure ?? null}
          hasPeriod={columns.figurePeriod === null}
        />
      )}{' '}
      {columns.hasChange && (
        <>
          <PlaceFigure
            column="change"
            cell={row?.change ?? null}
            hasPeriod={columns.changePeriod === null}
          />
          {row && <VerdictMark verdict={verdict} />}
          {row && <span className="visually-hidden">, {word}</span>}
        </>
      )}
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
  const { places, countries, compared, isQuarterlyShown, isAskingCountry } = props;
  const { onChoose, onToggleCountry, onClearCountries, onClose } = props;
  const messages = useMessages();
  const { indicator, hasFailed } = places;
  const rows = new Map(
    ALL_PLACES.map((id): [PlaceId, PlaceRow | null] => {
      const report = places.getReport(id);
      return [id, report && buildGroupRow(messages, report)];
    }),
  );
  const isPending = !hasFailed && rows.get(WORLD_PLACE) === null;
  const shown = [...rows.values()];
  const columns: PlaceColumns = {
    hasFigure: hasLevelMap(indicator) && shown.some((row) => row?.figure),
    hasChange: hasChange(indicator) && shown.some((row) => row !== null),
    figurePeriod: findShared(shown.map((row) => row?.figure)),
    changePeriod: findShared(shown.map((row) => row?.change)),
  };
  const hasPicked = compared.length > 0;
  return (
    <>
      <CountryPicks
        countries={countries}
        compared={compared}
        isFirstStop={isAskingCountry || hasPicked}
        onToggle={onToggleCountry}
        onClear={onClearCountries}
      />
      <div className="where-places" onKeyDown={moveFocus}>
        {isPending && <p className="chooser-note">{messages.loadingData}</p>}
        <p className="where-columns" aria-hidden="true">
          {columns.hasFigure && (
            <span className="where-figure" data-column="figure">
              {columns.figurePeriod ?? messages.places.latest}
            </span>
          )}
          {columns.hasChange && (
            <span className="where-figure" data-column="change">
              {columns.changePeriod === null
                ? messages.change
                : messages.bar.sinceHead(columns.changePeriod)}
            </span>
          )}
        </p>
        {listSections(messages).map(({ title, ids }) => (
          <div key={ids[0]} role="group" aria-label={title ?? messages.places.names.world}>
            {title && <p className="where-title">{title}</p>}
            {ids.map((id) => (
              <PlaceButton
                key={id}
                name={getPlaceName(messages, id)}
                row={rows.get(id) ?? null}
                columns={columns}
                isChosen={id === places.place && !hasPicked}
                onChoose={() => onChoose(id)}
              />
            ))}
          </div>
        ))}
        {isQuarterlyShown && <p className="chooser-note">{messages.places.yearlyFigures}</p>}
      </div>
      {hasPicked && (
        <button type="button" className="chooser-show" onClick={onClose}>
          {messages.bar.show}
        </button>
      )}
    </>
  );
}
