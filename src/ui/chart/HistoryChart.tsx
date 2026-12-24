import { useMemo, useState } from 'react';
import {
  formatSeriesValue,
  getYear,
  type CountryHistories,
  type CountryHistory,
  type Indicator,
  type QuarterlyHistory,
} from '../../indicators';
import { buildChart, getQuarterLabels, getYearLabels, type Chart } from './chartScale';
import {
  describeAnnualPoint,
  describeChart,
  describeQuarter,
  findLastKnown,
  type FormatSeriesValue,
} from './describeHistory';
import { LineChart, type ReadChart } from './LineChart';
import './chart.css';

export type ChartFrequency = 'annual' | 'quarterly';

export interface HistoryChartProps {
  title: string;
  countryName: string;
  indicator: Indicator;
  histories: CountryHistories;
  defaultFrequency: ChartFrequency;
}

interface FrequencyChartProps {
  title: string;
  countryName: string;
  indicator: Indicator;
}

interface AnnualChartProps extends FrequencyChartProps {
  history: CountryHistory;
}

interface QuarterlyChartProps extends FrequencyChartProps {
  history: QuarterlyHistory;
}

interface FrequencySwitchProps {
  frequency: ChartFrequency;
  onChange: (frequency: ChartFrequency) => void;
}

const FREQUENCY_NAMES: Record<ChartFrequency, string> = {
  annual: 'Annual',
  quarterly: 'Quarterly',
};
const FREQUENCIES: readonly ChartFrequency[] = ['annual', 'quarterly'];
const QUARTERLY_NOTE =
  'National quarterly figures, not seasonally adjusted. Compare a quarter with the same quarter a year earlier.';

function describeTitle(title: string, { periods }: Chart): string {
  return `${title}, ${getYear(periods[0])}–${getYear(periods[periods.length - 1])}`;
}

function createFormat(indicator: Indicator): FormatSeriesValue {
  return (value) => formatSeriesValue(indicator, value);
}

function FrequencySwitch({ frequency, onChange }: FrequencySwitchProps) {
  return (
    <div className="chart-switch" role="group" aria-label="Chart frequency">
      {FREQUENCIES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === frequency}
          onClick={() => onChange(option)}
        >
          {FREQUENCY_NAMES[option]}
        </button>
      ))}
    </div>
  );
}

function AnnualChart({ title, countryName, indicator, history }: AnnualChartProps) {
  const chart = useMemo(() => buildChart(history), [history]);
  if (!chart) return null;

  const { country, world, periods } = chart;
  const format = createFormat(indicator);
  const read: ReadChart = (activeIndex) => {
    const isLatest = activeIndex === null;
    const period = periods[activeIndex ?? periods.length - 1];
    const countryPoint = isLatest ? findLastKnown(country) : country[activeIndex];
    const worldPoint = isLatest ? findLastKnown(world) : world[activeIndex];
    return {
      country: describeAnnualPoint(countryName, countryPoint, period, format),
      world: describeAnnualPoint('World', worldPoint, period, format),
      period,
    };
  };

  return (
    <>
      <h3 className="small-caps">{describeTitle(title, chart)}</h3>
      <LineChart
        chart={chart}
        axisLabels={getYearLabels(periods)}
        valueStyle={indicator.valueStyle}
        summary={describeChart(title, countryName, chart, format)}
        readerLabel={`Year shown for ${title}`}
        read={read}
      />
    </>
  );
}

function QuarterlyChart({ title, countryName, indicator, history }: QuarterlyChartProps) {
  const chart = useMemo(() => buildChart({ country: history.country, world: [] }), [history]);
  if (!chart) return null;

  const { country, periods } = chart;
  const format = createFormat(indicator);
  const read: ReadChart = (activeIndex) => {
    const index = activeIndex ?? periods.length - 1;
    return {
      country: describeQuarter(countryName, country[index], history.yearEarlier[index], format),
      world: null,
      period: null,
    };
  };

  return (
    <>
      <h3 className="small-caps">{describeTitle(title, chart)}</h3>
      <LineChart
        chart={chart}
        axisLabels={getQuarterLabels(periods)}
        valueStyle={indicator.valueStyle}
        summary={describeChart(title, countryName, chart, format)}
        readerLabel={`Quarter shown for ${title}`}
        read={read}
      />
      <p className="chart-note">{QUARTERLY_NOTE}</p>
    </>
  );
}

export function HistoryChart({ histories, defaultFrequency, ...chart }: HistoryChartProps) {
  const [chosen, setChosen] = useState(defaultFrequency);
  const { annual, quarterly } = histories;
  if (!annual && !quarterly) return null;

  const isQuarterly = quarterly !== null && (chosen === 'quarterly' || !annual);
  return (
    <section className="sheet-section chart">
      {annual && quarterly && <FrequencySwitch frequency={chosen} onChange={setChosen} />}
      {isQuarterly && <QuarterlyChart {...chart} history={quarterly} />}
      {!isQuarterly && annual && <AnnualChart {...chart} history={annual} />}
    </section>
  );
}
