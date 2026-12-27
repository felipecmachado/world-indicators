import { useMessages } from '../../i18n';
import { listStatusRuns } from '../../indicators';
import {
  describeRun,
  getRunBackground,
  StatusStrip,
  StatusYears,
  type StatusStripProps,
} from './StatusStrip';

export function StatusHistory(props: StatusStripProps) {
  const { indicator, series, iso3 } = props;
  const messages = useMessages();
  const { periods } = series;
  return (
    <section className="sheet-section">
      <h3 className="small-caps">
        {messages.statuses.statusByYear}, {periods[0]}–{periods.at(-1)}
      </h3>
      <StatusStrip {...props} />
      <StatusYears periods={periods} />
      <ul className="status-list">
        {listStatusRuns(indicator, series, iso3).map((run) => (
          <li key={run.from}>
            <span
              className="status-swatch"
              style={{ background: getRunBackground(indicator, run) }}
            />
            {describeRun(messages, run)}
          </li>
        ))}
      </ul>
    </section>
  );
}
