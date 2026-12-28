import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { buildLedger, type IndicatorView, type LedgerEntry } from '../../indicators';
import { buildRankStrip, getRankOrder } from './rankTicks';

export interface RankStripProps {
  view: IndicatorView;
  iso3: string;
  name: string;
  countries: CountriesByCode;
}

export function RankStrip({ view, iso3, name, countries }: RankStripProps) {
  const messages = useMessages();
  const strip = buildRankStrip(view, buildLedger(messages, view), iso3);
  if (strip === null) return null;
  const nameEnd = (tied: readonly LedgerEntry[]) => {
    const [entry] = tied;
    const country = countries.get(entry.iso3);
    const who =
      tied.length === 1 && country
        ? getDisplayName(messages.language, country)
        : messages.headline.countCountries(tied.length);
    return `${who} ${entry.text}`;
  };
  return (
    <section className="rank-strip">
      <h3 className="small-caps">{messages.bar.standing(name, getRankOrder(view))}</h3>
      <div className="rank-ticks" aria-hidden="true">
        {strip.ticks.map(({ iso3: code, color, isMarked }) => (
          <span key={code} data-marked={isMarked} style={isMarked ? undefined : { background: color }} />
        ))}
      </div>
      <p className="rank-ends">
        <span>{nameEnd(strip.first)}</span>
        <span>{nameEnd(strip.last)}</span>
      </p>
    </section>
  );
}
