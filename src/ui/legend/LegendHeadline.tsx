import { useMemo } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  describeLegendHeadline,
  type GroupId,
  type IndicatorView,
  type PlaceReport,
} from '../../indicators';

export interface LegendHeadlineProps {
  view: IndicatorView;
  group: GroupId | null;
  members: readonly string[];
  counted?: readonly string[];
  pressed: readonly number[];
  report: PlaceReport | null;
  countries: CountriesByCode;
}

export function LegendHeadline(props: LegendHeadlineProps) {
  const { view, group, members, counted, pressed, report, countries } = props;
  const messages = useMessages();
  const headline = useMemo(
    () =>
      describeLegendHeadline(messages, {
        view,
        group,
        members,
        counted,
        pressed,
        report,
        getName: (iso3) => {
          const country = countries.get(iso3);
          return country ? getDisplayName(messages.language, country) : iso3;
        },
      }),
    [messages, view, group, members, counted, pressed, report, countries],
  );
  if (headline === null) return null;
  const { lead, detail } = headline;
  return (
    <div className="legend-headline">
      <p>{lead}</p>
      {detail !== '' && <p className="legend-detail">{detail}</p>}
    </div>
  );
}
