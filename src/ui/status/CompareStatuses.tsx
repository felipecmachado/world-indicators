import type { ComparedCountry } from '../../app/useScope';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { getStatusColor, type IndicatorView } from '../../indicators';
import type { Emphasise, OpenLine } from '../compare/emphasis';
import { StatusStrip, StatusYears } from './StatusStrip';

export interface CompareStatusesProps {
  view: IndicatorView;
  compared: readonly ComparedCountry[];
  emphasised: string | null;
  onEmphasise: Emphasise;
  onOpen: OpenLine;
}

export function CompareStatuses(props: CompareStatusesProps) {
  const { view, compared, emphasised, onEmphasise, onOpen } = props;
  const messages = useMessages();
  const { lens, series, isLatest, span } = view;
  const { indicator } = lens;
  const { periods } = series;
  return (
    <div className="compare-history">
      <h3 className="small-caps">
        {messages.indicators[indicator.id].name}, {periods[0]}–{periods.at(-1)}
      </h3>
      <div className="status-compare">
        {compared.map(({ iso3, country }) => {
          const name = getMapLabel(messages.language, country);
          return (
            <div
              key={iso3}
              className="status-compare-row"
              data-faded={emphasised !== null && emphasised !== iso3}
              onPointerEnter={() => onEmphasise(iso3)}
              onPointerLeave={() => onEmphasise(null)}
            >
              <button
                type="button"
                className="status-compare-name"
                onClick={({ shiftKey }) => onOpen(iso3, shiftKey)}
              >
                {name}
              </button>
              <StatusStrip
                indicator={indicator}
                series={series}
                iso3={iso3}
                name={name}
                chosenYear={isLatest ? null : span.to}
              />
            </div>
          );
        })}
        <div className="status-compare-row">
          <StatusYears periods={periods} />
        </div>
        <ul className="status-list">
          {indicator.statuses?.map((status) => (
            <li key={status}>
              <span
                className="status-swatch"
                style={{ background: getStatusColor(indicator, status) }}
              />
              {messages.statuses.names[status]}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
