import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  getComparisonPeriod,
  isEstimate,
  isOutput,
  markEstimate,
  selectClosestNeighbours,
  type CountryView,
  type Headline,
  type IndicatorView,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import { createBarScale } from './barScale';

export interface NeighbourTableProps {
  view: IndicatorView;
  country: CountryView;
  headline: Headline;
  countries: CountriesByCode;
  onOpen: (country: Country, isAdding: boolean) => void;
}

const MAX_NEIGHBOURS = 5;

export function NeighbourTable(props: NeighbourTableProps) {
  const { view, country, headline, countries, onOpen } = props;
  const messages = useMessages();
  const hasOutput = isOutput(view.lens.indicator);
  const neighbours = selectClosestNeighbours(
    country.neighbours,
    headline.value,
    MAX_NEIGHBOURS,
    hasOutput && view.lens.windowYears === null,
  );
  if (neighbours.length === 0) return null;

  const { iso3, measurement } = country;
  const { value, text } = headline;
  const rows = [{ iso3, value, text, isEstimate: measurement !== null && isEstimate(measurement) }, ...neighbours];
  const scale = createBarScale(rows.map((row) => row.value));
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

  return (
    <section className="sheet-section">
      <h3 className="small-caps" id="neighbours-title">
        {messages.neighbours}, {getComparisonPeriod(messages, view)}
      </h3>
      <table
        className="sheet-table neighbours"
        aria-labelledby="neighbours-title"
        data-wide-values={hasOutput}
      >
        <tbody>
          {rows.map((row) => {
            const { leftPercent, widthPercent } = scale.place(row.value);
            return (
              <tr key={row.iso3} data-selected={row.iso3 === iso3}>
                <th scope="row">{renderName(row.iso3)}</th>
                <td>
                  <div className="bar">
                    <span
                      className="bar-fill"
                      style={{
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`,
                        background: toCssBackground(view.getFill(row.iso3)),
                      }}
                    />
                    <span className="bar-zero" style={{ left: `${scale.zeroPercent}%` }} />
                  </div>
                </td>
                <td>{markEstimate(messages, row.text, row.isEstimate)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
