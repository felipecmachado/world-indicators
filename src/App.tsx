import { useAtlas } from './app/useAtlas';
import { useWorld } from './data/useWorld';
import { WorldMap } from './map/WorldMap';
import { CountrySheet } from './ui/country/CountrySheet';
import { Legend } from './ui/legend/Legend';
import { LegendStatus } from './ui/legend/LegendStatus';
import { TopBar } from './ui/top-bar/TopBar';

export function App() {
  const { world, hasFailed } = useWorld();
  const atlas = useAtlas(world);
  const { indicator, view, selected } = atlas;

  return (
    <main data-sheet-open={selected !== null}>
      {world && (
        <WorldMap
          world={world}
          label={`World map coloured by ${indicator.name}`}
          getFill={atlas.getFill}
          getDetail={atlas.getDetail}
          selectedIso3={atlas.selectedIso3}
          onSelect={atlas.selectCountry}
        />
      )}
      {hasFailed && (
        <p className="notice" role="alert">
          The map could not be loaded. Reload the page to try again.
        </p>
      )}
      <TopBar indicator={indicator} periods={atlas.periods} onPick={atlas.selectIndicator} />
      {view && <Legend view={view} />}
      {!view && !hasFailed && (
        <LegendStatus name={indicator.name} hasFailed={atlas.hasFailed} onRetry={atlas.retry} />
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
