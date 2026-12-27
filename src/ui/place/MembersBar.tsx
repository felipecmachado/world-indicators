import { useMessages, type Messages } from '../../i18n';
import {
  countStatuses,
  describeMemberCounts,
  describePlaceSpan,
  hasChange,
  hasStatuses,
  isPowerId,
  isRegionId,
  listLevelBands,
  WORLD_PLACE,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import { StatusBar, StatusCounts } from '../status/StatusCounts';
import { LevelCounts } from './LevelCounts';

export interface MembersBarProps {
  report: PlaceReport;
}

function countWho({ places }: Messages, placeId: PlaceId, count: number): string {
  if (placeId === WORLD_PLACE || isRegionId(placeId)) return places.countRegionMembers(count);
  return isPowerId(placeId) ? places.countPowers(count) : places.countBlocMembers(count);
}

function MemberStatuses({ report }: MembersBarProps) {
  const messages = useMessages();
  const { placeId, indicator, members, rows } = report;
  const { year, of, missing } = members;
  const counts = countStatuses(indicator, rows.map(({ level }) => level?.value ?? null));
  const when = year === null ? '' : messages.inPeriod(year);
  return (
    <section className="sheet-section members-section">
      <h3 className="small-caps">{`${countWho(messages, placeId, of)} ${when}`.trim()}</h3>
      <StatusBar counts={counts} missing={missing} />
      <StatusCounts counts={counts} />
      {missing > 0 && <p className="members-counts">{messages.places.counts.missing(missing)}</p>}
    </section>
  );
}

function MemberLevels({ report }: MembersBarProps) {
  const messages = useMessages();
  const { placeId, members } = report;
  const { of, estimates, missing } = members;
  const { counts } = messages.places;
  const bands = listLevelBands(report);
  return (
    <section className="sheet-section members-section">
      <h3 className="small-caps">{countWho(messages, placeId, of)}</h3>
      <StatusBar counts={bands} missing={missing} />
      <LevelCounts indicator={report.indicator} bands={bands} />
      <ul className="members-counts">
        {estimates > 0 && <li>{counts.estimates(estimates)}</li>}
        {missing > 0 && <li>{counts.missing(missing)}</li>}
      </ul>
    </section>
  );
}

export function MembersBar({ report }: MembersBarProps) {
  const messages = useMessages();
  const { placeId, indicator, members } = report;
  if (hasStatuses(indicator)) return <MemberStatuses report={report} />;
  if (!hasChange(indicator)) return <MemberLevels report={report} />;
  const who = countWho(messages, placeId, members.of);
  const counts = describeMemberCounts(messages, indicator, members);

  return (
    <section className="sheet-section members-section">
      <h3 className="small-caps">{`${who} ${describePlaceSpan(messages, report)}`.trim()}</h3>
      <div className="members-bar" aria-hidden="true">
        {counts.map(
          ({ part }) =>
            part !== 'estimates' &&
            members[part] > 0 && (
              <span key={part} data-part={part} style={{ flexGrow: members[part] }} />
            ),
        )}
      </div>
      <ul className="members-counts">
        {counts.map(({ part, text }) => (
          <li key={part}>
            {part !== 'estimates' && <span className="members-key" data-part={part} />}
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
