import { useAtlas } from './app/useAtlas';
import { useWorld } from './data/useWorld';
import { useMessages } from './i18n';
import { WorldMap } from './map/WorldMap';
import { CountrySheet } from './ui/country/CountrySheet';
import { Legend } from './ui/legend/Legend';
import { LegendStatus } from './ui/legend/LegendStatus';
import { TopBar } from './ui/top-bar/TopBar';

export function App() {
  const messages = useMessages();
  const { world, hasFailed } = useWorld();
  const atlas = useAtlas(world);
  const { indicator, view, selected } = atlas;
  const { name } = messages.indicators[indicator.id];

  return (
    <main data-sheet-open={selected !== null}>
      {world && (
        <WorldMap
          world={world}
          label={messages.describeMap(name)}
          getFill={atlas.getFill}
          getDetail={atlas.getDetail}
          selectedIso3={atlas.selectedIso3}
          onSelect={atlas.selectCountry}
        />
      )}
      {hasFailed && (
        <p className="notice" role="alert">
          {messages.mapFailed}
        </p>
      )}
      <TopBar indicator={indicator} spans={atlas.spans} onPick={atlas.selectIndicator} />
      {view && <Legend view={view} />}
      {!view && !hasFailed && (
        <LegendStatus name={name} hasFailed={atlas.hasFailed} onRetry={atlas.retry} />
      )}
      {view && selected && (
        <CountrySheet
          view={view}
          selected={selected}
          countries={atlas.countries}
          onClose={() => atlas.selectCountry(null)}
        />
      )}
    </main>
  );
}
