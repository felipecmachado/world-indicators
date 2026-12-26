import { useMessages, type Messages } from '../../i18n';
import {
  describeMemberCounts,
  describePlaceSpan,
  isPowerId,
  isRegionId,
  WORLD_PLACE,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';

export interface MembersBarProps {
  report: PlaceReport;
}

function countWho({ places }: Messages, placeId: PlaceId, count: number): string {
  if (placeId === WORLD_PLACE || isRegionId(placeId)) return places.countRegionMembers(count);
  return isPowerId(placeId) ? places.countPowers(count) : places.countBlocMembers(count);
}

export function MembersBar({ report }: MembersBarProps) {
  const messages = useMessages();
  const { placeId, indicator, members } = report;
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
