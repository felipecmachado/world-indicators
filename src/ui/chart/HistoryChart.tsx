import { useMemo, useState } from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  formatFigure,
  getAxisUnit,
  getYear,
  type AxisUnit,
  type CountryHistories,
  type CountryHistory,
  type Indicator,
  type Period,
  type QuarterlyHistory,
} from '../../indicators';
import {
  buildChart,
  getQuarterLabels,
  getYearLabels,
  type Chart,
  type ChartPoint,
} from './chartScale';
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
  isPending: boolean;
  chosenYear: Period | null;
  defaultFrequency: ChartFrequency;
}

interface FrequencyChartProps {
  title: string;
  countryName: string;
  indicator: Indicator;
}

interface AnnualChartProps extends FrequencyChartProps {
  history: CountryHistory;
  chosenYear: Period | null;
}

interface QuarterlyChartProps extends FrequencyChartProps {
  history: QuarterlyHistory;
}

interface FrequencySwitchProps {
  frequency: ChartFrequency;
  onChange: (frequency: ChartFrequency) => void;
}

const FREQUENCIES: readonly ChartFrequency[] = ['annual', 'quarterly'];

function describeTitle(title: string, { name }: AxisUnit, { periods }: Chart): string {
  const years = `${getYear(periods[0])}–${getYear(periods[periods.length - 1])}`;
  return [title, name, years].filter((part) => part !== null).join(', ');
}

function createFormat(messages: Messages, indicator: Indicator): FormatSeriesValue {
  return (value) => formatFigure(messages, indicator, value);
}

function FrequencySwitch({ frequency, onChange }: FrequencySwitchProps) {
  const messages = useMessages();
  return (
    <div className="chart-switch" role="group" aria-label={messages.chartFrequency}>
      {FREQUENCIES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === frequency}
          onClick={() => onChange(option)}
        >
          {messages[option]}
        </button>
      ))}
    </div>
  );
}

function AnnualChart({ title, countryName, indicator, history, chosenYear }: AnnualChartProps) {
  const messages = useMessages();
  const chart = useMemo(() => buildChart(history), [history]);
  if (!chart) return null;

  const { country, world, periods } = chart;
  const format = createFormat(messages, indicator);
  const unit = getAxisUnit(messages, indicator.valueStyle, chart.highest);
  const chosenIndex = chosenYear !== null && periods.includes(chosenYear) ? periods.indexOf(chosenYear) : null;
  const restIndex = chosenIndex ?? periods.length - 1;
  const read: ReadChart = (activeIndex) => {
    const period = periods[activeIndex ?? restIndex];
    const readLine = (points: readonly ChartPoint[]) =>
      activeIndex === null ? findLastKnown(points, restIndex) : points[activeIndex];
    const countryPoint = readLine(country);
    const worldPoint = readLine(world);
    return {
      country: describeAnnualPoint(messages, countryName, countryPoint, period, format),
      world:
        world.length === 0
          ? null
          : describeAnnualPoint(messages, messages.world, worldPoint, period, format),
      period,
    };
  };

  return (
    <>
      <h3 className="small-caps">{describeTitle(title, unit, chart)}</h3>
      <LineChart
        chart={chart}
        axisLabels={getYearLabels(periods)}
        valueStyle={indicator.valueStyle}
        unit={unit}
        bridgeText={messages.bridgedYears}
        summary={describeChart(messages, title, countryName, chart, format)}
        readerLabel={messages.yearShownFor(title)}
        chosenIndex={chosenIndex}
        read={read}
      />
    </>
  );
}

function QuarterlyChart({ title, countryName, indicator, history }: QuarterlyChartProps) {
  const messages = useMessages();
  const chart = useMemo(() => buildChart({ country: history.country, world: [] }), [history]);
  if (!chart) return null;

  const { country, periods } = chart;
  const format = createFormat(messages, indicator);
  const unit = getAxisUnit(messages, indicator.valueStyle, chart.highest);
  const read: ReadChart = (activeIndex) => {
    const index = activeIndex ?? periods.length - 1;
    return {
      country: describeQuarter(
        messages,
        countryName,
        country[index],
        history.yearEarlier[index],
        format,
      ),
      world: null,
      period: null,
    };
  };

  return (
    <>
      <h3 className="small-caps">{describeTitle(title, unit, chart)}</h3>
      <LineChart
        chart={chart}
        axisLabels={getQuarterLabels(periods)}
        valueStyle={indicator.valueStyle}
        unit={unit}
        bridgeText={messages.bridgedQuarters}
        summary={describeChart(messages, title, countryName, chart, format)}
        readerLabel={messages.quarterShownFor(title)}
        chosenIndex={null}
        read={read}
      />
      <p className="chart-note">{messages.quarterlyNote}</p>
    </>
  );
}

export function HistoryChart(props: HistoryChartProps) {
  const { histories, isPending, chosenYear, defaultFrequency, ...chart } = props;
  const [chosen, setChosen] = useState(defaultFrequency);
  const { annual, quarterly } = histories;
  if (!annual && !quarterly) return null;

  const isQuarterly = quarterly !== null && (chosen === 'quarterly' || !annual);
  return (
    <section className="sheet-section chart">
      {annual && quarterly && <FrequencySwitch frequency={chosen} onChange={setChosen} />}
      {isPending && <div className="chart-switch-space" />}
      {isQuarterly && <QuarterlyChart {...chart} history={quarterly} />}
      {!isQuarterly && annual && <AnnualChart {...chart} history={annual} chosenYear={chosenYear} />}
    </section>
  );
}
