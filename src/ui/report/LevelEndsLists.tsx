import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { formatPlaceFigure, listLevelEnds, type LevelEnds } from '../../indicators';
import { ArrowIcon } from '../icons';
import type { MoversListsProps } from './MoversLists';

const ENDS: readonly (keyof LevelEnds)[] = ['highest', 'lowest'];

export function LevelEndsLists({ world, countries, onOpen, onOpenLedger }: MoversListsProps) {
  const messages = useMessages();
  const { levelEnds, countTied, allInLedger } = messages.report;
  const { indicator } = world;
  const ends = listLevelEnds(world);

  return (
    <div className="movers">
      {ENDS.map((end) => (
        <section key={end} aria-label={levelEnds[end]}>
          <p className="movers-head">
            <span>{levelEnds[end]}</span>
            <span>{messages.places.latest}</span>
          </p>
          <ol>
            {ends[end].map(({ value, members }) => {
              const { value: text } = formatPlaceFigure(messages, indicator, value);
              const [{ iso3, level }] = members;
              const country = countries.get(iso3);
              if (members.length > 1) {
                return (
                  <li key={value} className="movers-tied">
                    <span>{countTied(members.length)}</span>
                    <span>{text}</span>
                  </li>
                );
              }
              return (
                country && (
                  <li key={iso3}>
                    <button type="button" onClick={() => onOpen(iso3)}>
                      <span>{getDisplayName(messages.language, country)}</span>
                      <span>
                        {text} <small>{level?.period}</small>
                      </span>
                    </button>
                  </li>
                )
              );
            })}
          </ol>
        </section>
      ))}
      <button type="button" className="report-link" onClick={onOpenLedger}>
        {allInLedger}
        <ArrowIcon />
      </button>
    </div>
  );
}
