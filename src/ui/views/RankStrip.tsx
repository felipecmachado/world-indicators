import type { CountriesByCode } from '../../app/atlasData';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName, getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { buildLedger, type IndicatorView, type LedgerEntry } from '../../indicators';
import { useTextWidth } from '../chart/useTextWidth';
import { useElementSize } from '../compare/useElementSize';
import '../compare/compare.css';
import { FLAG_SWATCH_SIZE, placeFlags } from './flagLayout';
import { buildRankStrip, getRankOrder, type RankMark } from './rankTicks';

export interface RankStripProps {
  view: IndicatorView;
  iso3: string;
  name: string;
  lines: readonly ComparedCountry[];
  countries: CountriesByCode;
}

interface RankFlagsProps {
  iso3: string;
  marks: readonly RankMark[];
  lines: readonly ComparedCountry[];
}

interface RankFlag extends RankMark {
  color: string;
  label: string;
  isMain: boolean;
}

const FLAG_FONT_SIZE = 13.5;
const REGULAR = 400;
const BOLD = 600;
const SWATCH_SPACE = FLAG_SWATCH_SIZE + 5;
const LEADER_TOP = 19;
const LEADER_BOTTOM = 31;

function RankFlags({ iso3, marks, lines }: RankFlagsProps) {
  const messages = useMessages();
  const measure = useTextWidth();
  const { ref, size } = useElementSize();
  const flags = marks.flatMap((mark): RankFlag[] => {
    const line = lines.find((compared) => compared.iso3 === mark.iso3);
    if (!line) return [];
    const label = `${getMapLabel(messages.language, line.country)} ${mark.text}`;
    return [{ ...mark, color: line.color, label, isMain: mark.iso3 === iso3 }];
  });
  const xOf = ({ percent }: RankFlag) => (percent / 100) * size.width;
  const lefts = placeFlags(
    flags.map((flag) => ({
      x: xOf(flag),
      width: Math.ceil(
        SWATCH_SPACE + measure(flag.label, FLAG_FONT_SIZE, flag.isMain ? BOLD : REGULAR),
      ),
    })),
    size.width,
  );
  return (
    <div ref={ref} className="rank-flags" data-placed={lefts !== null}>
      {lefts !== null && (
        <svg aria-hidden="true">
          {flags.map((flag, index) => (
            <path
              key={flag.iso3}
              d={`M${lefts[index] + FLAG_SWATCH_SIZE / 2} ${LEADER_TOP}L${xOf(flag)} ${LEADER_BOTTOM}`}
            />
          ))}
        </svg>
      )}
      <ul>
        {flags.map(({ iso3: code, color, label, isMain }, index) => (
          <li
            key={code}
            data-main={isMain}
            style={lefts === null ? undefined : { left: lefts[index] }}
          >
            <span className="compare-swatch" style={{ background: color }} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RankStrip({ view, iso3, name, lines, countries }: RankStripProps) {
  const messages = useMessages();
  const entries = buildLedger(messages, view);
  const hasPeers = lines.length > 1;
  const codes = hasPeers ? lines.map((line) => line.iso3) : [iso3];
  const strip = buildRankStrip(view, entries, codes);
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
  const colorOf = (code: string) => lines.find((line) => line.iso3 === code)?.color;
  const estimates = lines.filter((line) =>
    entries.some((entry) => entry.iso3 === line.iso3 && entry.group === 'estimate'),
  );
  return (
    <section className="rank-strip">
      <h3 className="small-caps">{messages.bar.standing(name, getRankOrder(view), hasPeers)}</h3>
      {hasPeers && <RankFlags iso3={iso3} marks={strip.marks} lines={lines} />}
      <div className="rank-ticks" aria-hidden="true">
        {strip.ticks.map(({ iso3: code, color }) => (
          <span key={code} style={{ background: color }} />
        ))}
        {strip.marks.map(({ iso3: code, percent }) => (
          <span
            key={`mark ${code}`}
            data-mark={code === iso3 ? 'main' : 'peer'}
            style={{ left: `${percent}%`, background: colorOf(code) }}
          />
        ))}
      </div>
      <p className="rank-ends">
        <span>{nameEnd(strip.first)}</span>
        <span>{nameEnd(strip.last)}</span>
      </p>
      {estimates.length > 0 && (
        <p className="rank-note">
          {messages.peers.notOnStrip(
            estimates.map(({ country }) => getDisplayName(messages.language, country)),
          )}
        </p>
      )}
    </section>
  );
}
