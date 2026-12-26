import { useMessages, type Messages } from '../../i18n';
import {
  describeMemberCounts,
  describePlaceSpan,
  isPowerId,
  isRegionId,
  WORLD_PLACE,
  type MemberCounts,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';

export interface MembersBarProps {
  report: PlaceReport;
}

type BarPart = 'improving' | 'steady' | 'worsening' | 'rising' | 'falling' | 'noOutput' | 'missing';

const JUDGED_PARTS: readonly BarPart[] = ['improving', 'steady', 'worsening'];
const UNJUDGED_PARTS: readonly BarPart[] = ['rising', 'steady', 'falling'];
const EXTRA_PARTS: readonly BarPart[] = ['noOutput', 'missing'];

function listParts(hasGoodDirection: boolean, members: MemberCounts): BarPart[] {
  return [
    ...(hasGoodDirection ? JUDGED_PARTS : UNJUDGED_PARTS),
    ...EXTRA_PARTS.filter((part) => members[part] > 0),
  ];
}

function countWho({ places }: Messages, placeId: PlaceId, count: number): string {
  if (placeId === WORLD_PLACE || isRegionId(placeId)) return places.countRegionMembers(count);
  return isPowerId(placeId) ? places.countPowers(count) : places.countBlocMembers(count);
}

export function MembersBar({ report }: MembersBarProps) {
  const messages = useMessages();
  const { placeId, indicator, members } = report;
  const { change } = indicator;
  const who = countWho(messages, placeId, members.of);
  const parts = listParts(change.goodDirection !== null, members);
  const labels = describeMemberCounts(messages, change, members);

  return (
    <section className="sheet-section members-section">
      <h3 className="small-caps">{`${who} ${describePlaceSpan(messages, report)}`.trim()}</h3>
      <div className="members-bar" aria-hidden="true">
        {parts.map(
          (part) =>
            members[part] > 0 && (
              <span key={part} data-part={part} style={{ flexGrow: members[part] }} />
            ),
        )}
      </div>
      <ul className="members-counts">
        {parts.map((part, index) => (
          <li key={part}>
            <span className="members-key" data-part={part} />
            {labels[index]}
          </li>
        ))}
      </ul>
    </section>
  );
}
