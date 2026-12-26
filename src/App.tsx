import { useAtlas } from './app/useAtlas';
import { useRecentIndicators } from './app/useRecentIndicators';
import { getDisplayName } from './data/displayName';
import { useWorld } from './data/useWorld';
import { useMessages } from './i18n';
import type { Indicator } from './indicators';
import { WorldMap } from './map/WorldMap';
import { usePanelFocus } from './ui/bottom-panel/usePanelFocus';
import { ComparePage } from './ui/compare/ComparePage';
import { CompareTray, type ComparisonProps } from './ui/compare/CompareTray';
import { CountrySheet } from './ui/country/CountrySheet';
import { useEscape } from './ui/full-page/useEscape';
import { Ledger } from './ui/ledger/Ledger';
import { Legend } from './ui/legend/Legend';
import { LegendStatus } from './ui/legend/LegendStatus';
import { useLegendSwitch } from './ui/legend/useLegendSwitch';
import { ShareMessage } from './ui/share/ShareMessage';
import { useCopyLink } from './ui/share/useCopyLink';
import { Timeline } from './ui/timeline/Timeline';
import { ToolsMenu } from './ui/tools/ToolsMenu';
import { TopBar } from './ui/top-bar/TopBar';

export function App() {
  const messages = useMessages();
  const { world, hasFailed } = useWorld();
  const atlas = useAtlas(world);
  const { indicator, view, selected, chosenYear, playback, panels, changeView, closeSheet } = atlas;
  const shownYear = atlas.isTimelineOn ? chosenYear : null;
  const { panel, isFullPage, togglePanel, pickCountry } = panels;
  const { panelRef, toolsButton, buttons } = usePanelFocus(panel, isFullPage);
  const legend = useLegendSwitch();
  const { recentIds, addRecent } = useRecentIndicators();
  useEscape(isFullPage && selected === null, panels.collapse);
  const selectedIso3 = selected?.country.iso3 ?? null;
  const { name } = messages.indicators[indicator.id];
  const countryName = selected && getDisplayName(messages.language, selected.country);
  const { notice, copyLink, dismiss } = useCopyLink(
    atlas.link,
    [name, countryName].filter(Boolean).join(', '),
  );

  const openIndicator = (opened: Indicator) => {
    addRecent(opened.id);
    changeView({ indicator: opened });
  };

  const expandPanel = () => {
    playback.stop();
    panels.expand();
  };

  const comparison: ComparisonProps | null =
    view && panel === 'compare'
      ? {
          view,
          annualSeries: atlas.annualSeries,
          countries: atlas.countries,
          compared: panels.compared,
          rows: atlas.comparison,
          onAdd: panels.toggleCountry,
          onRemove: panels.removeCountry,
        }
      : null;

  return (
    <main
      data-sheet-open={selected !== null}
      data-has-timeline={shownYear !== null}
      data-legend-open={legend.isOpen}
      data-panel={view && panel ? panel : undefined}
      data-full-page={view !== null && isFullPage}
    >
      {world && (
        <WorldMap
          world={world}
          label={messages.describeMap(name)}
          getFill={atlas.getFill}
          getDetail={atlas.getDetail}
          selectedIso3={selectedIso3}
          compared={panels.compared}
          focusIso3={atlas.focusIso3}
          panel={view && panel}
          onPick={pickCountry}
          onClear={closeSheet}
          onFirstDraw={atlas.startBackground}
        />
      )}
      {hasFailed && (
        <p className="notice" role="alert">
          {messages.mapFailed}
        </p>
      )}
      <TopBar
        indicator={atlas.picked}
        isPending={atlas.isPickPending}
        facts={atlas.facts}
        recentIds={recentIds}
        tools={
          <ToolsMenu
            buttonRef={toolsButton}
            isTimelineOn={atlas.isTimelineOn}
            hasYears={view === null || chosenYear !== null}
            panel={panel}
            onToggleTimeline={atlas.toggleTimeline}
            onTogglePanel={togglePanel}
          />
        }
        onHurry={atlas.hurry}
        onPick={openIndicator}
        onCopyLink={copyLink}
      />
      <div className="dock">
        <div className="dock-content">
          {view && (
            <Legend
              view={view}
              facts={atlas.facts.get(indicator.id) ?? null}
              windows={atlas.windows}
              isOpen={legend.isOpen}
              toggleRef={legend.toggleRef}
              onToggle={legend.toggle}
              onChangeView={changeView}
            />
          )}
          {!view && !hasFailed && (legend.isOpen || atlas.hasFailed) && (
            <LegendStatus name={name} hasFailed={atlas.hasFailed} onRetry={atlas.retry} />
          )}
          {view && shownYear && (
            <Timeline
              chosenYear={shownYear}
              windowYears={view.lens.windowYears}
              isPlaying={playback.isPlaying}
              onTogglePlay={playback.toggle}
              onChooseYear={atlas.chooseYear}
            />
          )}
        </div>
      </div>
      {view && selected && (
        <CountrySheet
          view={view}
          selected={selected}
          countries={atlas.countries}
          onCompare={() => togglePanel('compare')}
          onCopyLink={copyLink}
          onClose={closeSheet}
        />
      )}
      {view && panel === 'ledger' && (
        <Ledger
          ref={panelRef}
          buttons={buttons}
          isFullPage={isFullPage}
          view={view}
          annualSeries={atlas.annualSeries}
          countries={atlas.countries}
          selectedIso3={selectedIso3}
          onSelect={(country) => pickCountry(country, false)}
          onExpand={expandPanel}
          onBack={panels.collapse}
          onClose={() => togglePanel('ledger')}
        />
      )}
      {comparison && !isFullPage && (
        <CompareTray
          ref={panelRef}
          expandButton={buttons.expandButton}
          {...comparison}
          onExpand={expandPanel}
          onClose={() => togglePanel('compare')}
        />
      )}
      {comparison && isFullPage && (
        <ComparePage
          backButton={buttons.backButton}
          windows={atlas.windows}
          changeWindow={atlas.changeWindow}
          {...comparison}
          onChangeView={changeView}
          onBack={panels.collapse}
        />
      )}
      <ShareMessage
        notice={notice}
        warning={panels.isOverLimit ? messages.countryLimit : null}
        onDismiss={dismiss}
      />
    </main>
  );
}
