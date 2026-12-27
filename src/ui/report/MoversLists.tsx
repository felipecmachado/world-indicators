import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  formatMemberChange,
  isEstimate,
  listMovers,
  markEstimate,
  type MemberReport,
  type PlaceReport,
} from '../../indicators';
import { ArrowIcon } from '../icons';

export interface MoversListsProps {
  world: PlaceReport;
  countries: CountriesByCode;
  onOpen: (iso3: string) => void;
  onOpenLedger: () => void;
}

interface MoverList {
  title: string;
  members: readonly MemberReport[];
}

export function MoversLists({ world, countries, onOpen, onOpenLedger }: MoversListsProps) {
  const messages = useMessages();
  const { movers, changeIn, allInLedger } = messages.report;
  const { indicator, windowYears } = world;
  const { goodDirection, valueStyle } = indicator.change;
  const { up, down } = listMovers(world);
  const lists: MoverList[] = {
    up: [
      { title: movers.better, members: up },
      { title: movers.worse, members: down },
    ],
    down: [
      { title: movers.better, members: down },
      { title: movers.worse, members: up },
    ],
    none: [
      { title: movers.rose, members: up },
      { title: movers.fell, members: down },
    ],
  }[goodDirection ?? 'none'];

  return (
    <div className="movers">
      {lists.map(
        ({ title, members }) =>
          members.length > 0 && (
            <section key={title} aria-label={title}>
              <p className="movers-head">
                <span>{title}</span>
                <span>{changeIn(messages.getChangeUnit(valueStyle, null).trim())}</span>
              </p>
              <ol>
                {members.map(({ iso3, change }) => {
                  const country = countries.get(iso3);
                  return (
                    country &&
                    change &&
                    windowYears !== null && (
                      <li key={iso3}>
                        <button type="button" onClick={() => onOpen(iso3)}>
                          <span>{getDisplayName(messages.language, country)}</span>
                          <span>
                            {markEstimate(
                              messages,
                              formatMemberChange(messages, indicator, windowYears, change),
                              isEstimate(change),
                            )}
                          </span>
                        </button>
                      </li>
                    )
                  );
                })}
              </ol>
            </section>
          ),
      )}
      <button type="button" className="report-link" onClick={onOpenLedger}>
        {allInLedger}
        <ArrowIcon />
      </button>
    </div>
  );
}
