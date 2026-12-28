import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import { lowerFirst } from '../../i18n/lowerFirst';
import {
  getHeadline,
  isAmount,
  markEstimate,
  readCountryValues,
  type IndicatorView,
  type PeerNotes,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import { createBarScale } from './barScale';

export interface PeerTableProps {
  title: string;
  view: IndicatorView;
  iso3: string;
  codes: readonly string[];
  notes: PeerNotes;
  colors?: ReadonlyMap<string, string>;
  countries: CountriesByCode;
  onOpen: (country: Country, isAdding: boolean) => void;
}

export function PeerTable(props: PeerTableProps) {
  const { title, view, iso3, codes, notes, colors, countries, onOpen } = props;
  const messages = useMessages();
  const [own, ...peers] = readCountryValues(messages, view, [iso3, ...codes]);
  const headline = getHeadline(messages, view, iso3);
  const rows = [{ ...own, text: headline?.text ?? null }, ...peers];
  const scale = createBarScale(rows.flatMap(({ value }) => value ?? []));
  const renderName = (code: string) => {
    const match = countries.get(code);
    if (!match) return code;
    const name = getDisplayName(messages.language, match);
    if (code === iso3) return name;
    return (
      <button type="button" onClick={({ shiftKey }) => onOpen(match, shiftKey)}>
        {name}
      </button>
    );
  };
  const renderBar = (code: string, value: number) => {
    const { leftPercent, widthPercent } = scale.place(value);
    return (
      <span
        className="bar-fill"
        style={{
          left: `${leftPercent}%`,
          width: `${widthPercent}%`,
          background: toCssBackground(view.getFill(code)),
        }}
      />
    );
  };

  return (
    <table
      className="sheet-table peers"
      aria-label={title}
      data-wide-values={isAmount(view.lens.indicator)}
      data-keyed={colors !== undefined}
    >
      <tbody>
        {rows.map(({ iso3: code, value, text, isEstimate }) => (
          <tr key={code} data-selected={code === iso3}>
            <th scope="row">
              {colors && (
                <span className="compare-swatch" style={{ background: colors.get(code) }} />
              )}
              {renderName(code)}
              {notes.has(code) && <span className="row-note">{notes.get(code)}</span>}
            </th>
            <td>
              <div className="bar">
                {value !== null && renderBar(code, value)}
                <span className="bar-zero" style={{ left: `${scale.zeroPercent}%` }} />
              </div>
            </td>
            <td>
              {text === null ? (
                <em>{lowerFirst(messages.noData)}</em>
              ) : (
                markEstimate(messages, text, isEstimate)
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
