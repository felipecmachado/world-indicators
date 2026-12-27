import { useMessages, type Messages } from '../../i18n';
import {
  getStatusColor,
  getYear,
  listStatusRuns,
  NO_DATA_FILL,
  type Indicator,
  type Period,
  type Series,
  type StatusRun,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import './status.css';

export interface StatusStripProps {
  indicator: Indicator;
  series: Series;
  iso3: string;
  name: string;
  chosenYear: Period | null;
}

export interface StatusYearsProps {
  periods: readonly Period[];
}

const TICK_YEARS = 5;

export function getRunBackground(indicator: Indicator, { status }: StatusRun): string {
  return toCssBackground(
    status === null
      ? NO_DATA_FILL
      : { color: getStatusColor(indicator, status), pattern: 'solid' },
  );
}

export function describeRun({ statuses, noData }: Messages, run: StatusRun): string {
  const name = run.status === null ? noData : statuses.names[run.status];
  const text = statuses.describeRun(name, run.from, run.to);
  if (run.isStartUnconfirmed) return `${text} (${statuses.startNotConfirmed})`;
  return run.isEndUnconfirmed ? `${text} (${statuses.endNotConfirmed})` : text;
}

export function StatusStrip({ indicator, series, iso3, name, chosenYear }: StatusStripProps) {
  const messages = useMessages();
  const runs = listStatusRuns(indicator, series, iso3);
  const chosenIndex = chosenYear === null ? -1 : series.periods.indexOf(chosenYear);
  const text = runs.map((run) => describeRun(messages, run)).join('; ');

  return (
    <div className="status-strip" role="img" aria-label={`${name}: ${text}.`}>
      {runs.map((run) => (
        <span
          key={run.from}
          title={describeRun(messages, run)}
          style={{ flexGrow: run.years, background: getRunBackground(indicator, run) }}
        />
      ))}
      {chosenIndex >= 0 && (
        <i
          style={{
            left: `${(chosenIndex / series.periods.length) * 100}%`,
            width: `${100 / series.periods.length}%`,
          }}
        />
      )}
    </div>
  );
}

export function StatusYears({ periods }: StatusYearsProps) {
  return (
    <div className="status-years" aria-hidden="true">
      {periods.map(
        (period, index) =>
          getYear(period) % TICK_YEARS === 0 && (
            <span key={period} style={{ left: `${((index + 0.5) / periods.length) * 100}%` }}>
              {period}
            </span>
          ),
      )}
    </div>
  );
}
