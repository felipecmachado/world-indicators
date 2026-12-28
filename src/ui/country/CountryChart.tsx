import type { SelectedCountry } from '../../app/useAtlas';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import { getSeriesTitle, hasStatuses, isQuarterly, type IndicatorView } from '../../indicators';
import { HistoryChart } from '../chart/HistoryChart';
import { StatusHistory } from '../status/StatusHistory';

export interface CountryChartProps {
  view: IndicatorView;
  selected: SelectedCountry;
}

export function CountryChart({ view, selected }: CountryChartProps) {
  const messages = useMessages();
  const { country, view: countryView, isHistoryPending } = selected;
  const { indicator } = view.lens;
  const name = getDisplayName(messages.language, country);
  const chosenYear = view.isLatest ? null : view.span.to;
  return hasStatuses(indicator) ? (
    <StatusHistory
      indicator={indicator}
      series={view.series}
      iso3={country.iso3}
      name={name}
      chosenYear={chosenYear}
    />
  ) : (
    <HistoryChart
      key={indicator.id}
      title={getSeriesTitle(messages, indicator)}
      countryName={name}
      indicator={indicator}
      histories={countryView.histories}
      isPending={isHistoryPending}
      chosenYear={chosenYear}
      judged={countryView.judged}
      defaultFrequency={isQuarterly(indicator) ? 'quarterly' : 'annual'}
    />
  );
}
