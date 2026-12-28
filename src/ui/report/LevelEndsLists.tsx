import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { formatPlaceFigure, listLevelEnds, type LevelEnds } from '../../indicators';
import type { MoversListsProps } from './MoversLists';

const ENDS: readonly (keyof LevelEnds)[] = ['highest', 'lowest'];

export function LevelEndsLists({ report, countries, onOpen }: MoversListsProps) {
  const messages = useMessages();
  const { levelEnds, countTied } = messages.report;
  const { indicator } = report;
  const ends = listLevelEnds(report);

  return (
    <div className="movers">
      {ENDS.filter((end) => ends[end].length > 0).map((end) => (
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
                    <button type="button" onClick={({ shiftKey }) => onOpen(iso3, shiftKey)}>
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
    </div>
  );
}
