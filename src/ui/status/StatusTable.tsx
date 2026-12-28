import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describeSinceYear,
  findStatusSpan,
  getStatusColor,
  type Indicator,
  type Period,
  type Series,
  type StatusSpan,
} from '../../indicators';
import '../place/place.css';
import './status.css';

export interface StatusTableProps {
  title: string;
  indicator: Indicator;
  series: Series;
  year: Period;
  codes: readonly string[];
  selected: string | null;
  countries: CountriesByCode;
  onOpen: (country: Country, isAdding: boolean) => void;
}

interface StatusTableRow {
  country: Country;
  name: string;
  span: StatusSpan | null;
  position: number;
}

const LONG_TABLE_ROWS = 20;

export function StatusTable(props: StatusTableProps) {
  const { title, indicator, series, year, codes, selected, countries, onOpen } = props;
  const messages = useMessages();
  const { names, status, sinceHead } = messages.statuses;
  const { compare } = new Intl.Collator(messages.locale);
  const statuses = indicator.statuses ?? [];
  const rows = codes
    .flatMap((iso3): StatusTableRow[] => {
      const country = countries.get(iso3);
      if (!country) return [];
      const span = findStatusSpan(indicator, series, iso3, year);
      return [
        {
          country,
          name: getDisplayName(messages.language, country),
          span,
          position: span ? statuses.indexOf(span.status) : statuses.length,
        },
      ];
    })
    .sort(
      (a, b) =>
        Number(b.country.iso3 === selected) - Number(a.country.iso3 === selected) ||
        a.position - b.position ||
        compare(a.name, b.name),
    );

  return (
    <section className="sheet-section">
      <h3 className="small-caps">{title}</h3>
      <div className="place-scroll" data-long={rows.length > LONG_TABLE_ROWS}>
        <table className="place-table status-table" aria-label={title}>
          <thead>
            <tr>
              <th scope="col">{messages.country}</th>
              <th scope="col">{status}</th>
              <th scope="col">{sinceHead}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ country, name, span }) => (
              <tr key={country.iso3} data-selected={country.iso3 === selected}>
                <th scope="row">
                  {country.iso3 === selected ? (
                    name
                  ) : (
                    <button
                      type="button"
                      onClick={({ shiftKey }) => onOpen(country, shiftKey)}
                    >
                      {name}
                    </button>
                  )}
                </th>
                <td>
                  {span ? (
                    <span className="status-word">
                      <span
                        className="status-swatch"
                        style={{ background: getStatusColor(indicator, span.status) }}
                      />
                      {names[span.status]}
                    </span>
                  ) : (
                    <em>{messages.noData}</em>
                  )}
                </td>
                <td>{span && describeSinceYear(messages, span)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
