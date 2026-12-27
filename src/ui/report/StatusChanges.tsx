import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { listStatusChanges, type PlaceReport } from '../../indicators';
import { ArrowIcon } from '../icons';

export interface StatusChangesProps {
  world: PlaceReport;
  countries: CountriesByCode;
  onOpen: (iso3: string) => void;
  onOpenLedger: () => void;
}

const SHOWN_CHANGES = 5;

export function StatusChanges({ world, countries, onOpen, onOpenLedger }: StatusChangesProps) {
  const messages = useMessages();
  const { names, recentChanges, year, describeChange, noChanges } = messages.statuses;
  const { compare } = new Intl.Collator(messages.locale);
  const nameOf = (iso3: string) => {
    const country = countries.get(iso3);
    return country ? getDisplayName(messages.language, country) : iso3;
  };
  const codes = world.rows
    .map(({ iso3 }) => iso3)
    .toSorted((a, b) => compare(nameOf(a), nameOf(b)));
  const changes = listStatusChanges(world.indicator, world.series, codes).slice(0, SHOWN_CHANGES);

  return (
    <div className="movers">
      <section aria-label={recentChanges}>
        <p className="movers-head">
          <span>{recentChanges}</span>
          <span>{year}</span>
        </p>
        {changes.length === 0 && <p className="report-gaps">{noChanges}</p>}
        <ol>
          {changes.map(({ iso3, period, from, to }) => (
            <li key={`${iso3} ${period}`}>
              <button type="button" className="status-change" onClick={() => onOpen(iso3)}>
                <span>
                  {nameOf(iso3)}
                  <small>{describeChange(names[from], names[to])}</small>
                </span>
                <span>{period}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
      <button type="button" className="report-link" onClick={onOpenLedger}>
        {messages.report.allInLedger}
        <ArrowIcon />
      </button>
    </div>
  );
}
