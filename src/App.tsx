import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReportView } from './app/reportChoice';
import type { ChooserName, EscapeStep, Shortcut } from './app/shortcuts';
import { useAtlas } from './app/useAtlas';
import { useShortcuts } from './app/useShortcuts';
import type { PanelName } from './app/viewChoice';
import { useRecentIndicators } from './app/useRecentIndicators';
import { getDisplayName } from './data/displayName';
import { useWorld } from './data/useWorld';
import { useMessages } from './i18n';
import {
  getPlaceName,
  hasStatuses,
  isQuarterly,
  WORLD_PLACE,
  type Indicator,
  type PlaceId,
} from './indicators';
import { WorldMap } from './map/WorldMap';
import { BarSentence } from './ui/bar/BarSentence';
import { usePanelFocus } from './ui/bottom-panel/usePanelFocus';
import { ComparePage } from './ui/compare/ComparePage';
import { CompareTray, type ComparisonProps } from './ui/compare/CompareTray';
import { CountrySheet } from './ui/country/CountrySheet';
import { LanguageSelect } from './ui/language/LanguageSelect';
import { Ledger } from './ui/ledger/Ledger';
import { Legend } from './ui/legend/Legend';
import { LegendStatus } from './ui/legend/LegendStatus';
import { useLegendSwitch } from './ui/legend/useLegendSwitch';
import { PlaceSheet } from './ui/place/PlaceSheet';
import { IndicatorReport } from './ui/report/IndicatorReport';
import { ReportPage } from './ui/report/ReportPage';
import { IndicatorPicker } from './ui/search/IndicatorPicker';
import { ShareMessage } from './ui/share/ShareMessage';
import { useCopyLink } from './ui/share/useCopyLink';
import { Timeline } from './ui/timeline/Timeline';
import { ToolsMenu } from './ui/tools/ToolsMenu';
import { TopBar, type PageTitle } from './ui/top-bar/TopBar';

const NARROW_SCREEN = '(max-width: 900px)';

function listChoosers(report: ReportView | null, hasView: boolean): ChooserName[] {
  if (report !== null) return report === 'indicator' ? ['what'] : [];
  return hasView ? ['what', 'where', 'when'] : ['what', 'where'];
}

export function App() {
  const messages = useMessages();
  const { world, hasFailed } = useWorld();
  const atlas = useAtlas(world);
  const { indicator, view, selected, chosenYear, playback, panels, changeView, closeSheet } = atlas;
  const { places, isPlaceShown, report, bands } = atlas;
  const shownYear = atlas.areYearsOnMap ? chosenYear : null;
  const [opened, setOpened] = useState<ChooserName | null>(null);
  const whenButton = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const isPlayNext = useRef(false);
  const { panel, isFullPage, togglePanel, pickCountry } = panels;
  const isReportOpen = report !== null;
  const isPageOpen = isReportOpen || (view !== null && isFullPage);
  const { panelRef, toolsButton, buttons } = usePanelFocus(
    isReportOpen ? 'report' : panel,
    isFullPage || isReportOpen,
  );
  const legend = useLegendSwitch();
  const { recentIds, addRecent } = useRecentIndicators();
  const isSheetOpen = selected !== null || isPlaceShown;
  const selectedIso3 = selected?.country.iso3 ?? null;
  const { name } = messages.indicators[indicator.id];
  const category = messages.categories[atlas.picked.category];
  const countryName = selected && getDisplayName(messages.language, selected.country);
  const placeName = getPlaceName(messages, places.place);
  const hasPlace = places.isOpen || places.place !== WORLD_PLACE;
  const isPlaceRead = places.group !== null || hasStatuses(indicator);
  const legendReport = isPlaceRead ? places.getReport(places.place) : null;
  const pageTitle: PageTitle | null = report && {
    name: messages.report.title,
    hint: messages.report.viewHints[report.view],
  };
  const reportedName = report && {
    indicator: messages.indicators[atlas.picked.id].name,
    place: getPlaceName(messages, report.place),
    groups: messages.report.allGroups,
  }[report.view];
  const { notice, copyLink, dismiss } = useCopyLink(
    atlas.link,
    (pageTitle
      ? [pageTitle.name, reportedName]
      : [name, hasPlace && placeName, countryName]
    )
      .filter(Boolean)
      .join(', '),
  );

  const openIndicator = (opened: Indicator) => {
    addRecent(opened.id);
    changeView({ indicator: opened });
  };

  const closeChooser = useCallback(() => setOpened(null), []);

  const openChooser = (chooser: ChooserName) => {
    if (chooser !== 'what') atlas.hurryPlaces();
    setOpened(chooser);
  };

  const choosePlace = (place: PlaceId) => {
    closeChooser();
    atlas.choosePlace(place);
  };

  const playFromChooser = () => {
    if (!playback.isPlaying) {
      isPlayNext.current = true;
      closeChooser();
    }
    atlas.togglePlay();
  };

  const closeYears = () => {
    atlas.closeYears();
    whenButton.current?.focus();
  };

  useEffect(() => {
    if (!isPlayNext.current || !playButton.current) return;
    isPlayNext.current = false;
    playButton.current.focus();
  });

  const pressShortcut = (shortcut: Shortcut) => {
    if (shortcut === 'play') atlas.togglePlay();
    else openChooser(shortcut);
  };

  const stepBack = (step: EscapeStep) => {
    const steps: Record<EscapeStep, () => void> = {
      chooser: closeChooser,
      report: atlas.closeReport,
      panel: closeSheet,
      page: panels.collapse,
      colours: bands.clear,
    };
    steps[step]();
  };

  useShortcuts({
    scope: {
      choosers: listChoosers(report?.view ?? null, view !== null),
      hasYearsOnMap: shownYear !== null && !isPageOpen,
    },
    open: {
      chooser: opened !== null,
      report: isReportOpen,
      panel: isSheetOpen,
      page: isFullPage,
      colours: bands.indexes.length > 0,
    },
    onShortcut: pressShortcut,
    onEscape: stepBack,
  });

  const expandPanel = () => {
    playback.stop();
    panels.expand();
  };

  const switchPanel = (toggled: PanelName) => {
    if (isReportOpen) atlas.closeReport();
    if (!isReportOpen || toggled !== panel) togglePanel(toggled);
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
      data-sheet-open={isSheetOpen && !isReportOpen}
      data-has-timeline={shownYear !== null}
      data-legend-open={legend.isOpen}
      data-panel={view && panel ? panel : undefined}
      data-full-page={isPageOpen}
      data-report={isReportOpen}
    >
      {world && (
        <WorldMap
          world={world}
          label={messages.describeMap(name)}
          getFill={atlas.getFill}
          getDetail={atlas.getDetail}
          selectedIso3={selectedIso3}
          compared={panels.compared}
          members={places.members}
          isPlaceShown={isPlaceShown}
          focusIso3={atlas.focusIso3}
          panel={view && panel}
          onPick={pickCountry}
          onFirstDraw={atlas.startBackground}
        />
      )}
      <div className="map-language">
        <LanguageSelect />
      </div>
      {hasFailed && (
        <p className="notice" role="alert">
          {messages.mapFailed}
        </p>
      )}
      <TopBar
        sentence={
          <BarSentence
            whenButton={whenButton}
            indicator={atlas.picked}
            isPending={atlas.isPickPending}
            facts={atlas.facts}
            recentIds={recentIds}
            view={view}
            windows={atlas.windows}
            chosenYear={chosenYear}
            places={places}
            isPlaying={playback.isPlaying}
            canPlay={!isPageOpen}
            opened={opened}
            onOpen={openChooser}
            onClose={closeChooser}
            onHurry={atlas.hurry}
            onPick={openIndicator}
            onChoosePlace={choosePlace}
            onTogglePlay={playFromChooser}
            onChooseYear={atlas.chooseYear}
            onChangeView={changeView}
          />
        }
        tools={
          <ToolsMenu
            buttonRef={toolsButton}
            panel={panel}
            isReportOpen={isReportOpen}
            onTogglePanel={switchPanel}
            onToggleReport={isReportOpen ? atlas.closeReport : atlas.openWorldReport}
          />
        }
        pageTitle={pageTitle}
        isPending={atlas.isPickPending}
        isFullPage={isPageOpen}
        onCopyLink={copyLink}
      />
      <div className="dock">
        <div className="dock-content">
          {view && (
            <Legend
              view={view}
              facts={atlas.facts.get(indicator.id) ?? null}
              group={places.group}
              members={places.members}
              report={legendReport}
              countries={atlas.countries}
              bands={bands}
              isOpen={legend.isOpen}
              toggleRef={legend.toggleRef}
              onToggle={legend.toggle}
            />
          )}
          {!view && !hasFailed && (legend.isOpen || atlas.hasFailed) && (
            <LegendStatus name={name} hasFailed={atlas.hasFailed} onRetry={atlas.retry} />
          )}
          {view && shownYear && (
            <Timeline
              playButton={playButton}
              chosenYear={shownYear}
              windowYears={view.lens.windowYears}
              isPlaying={playback.isPlaying}
              onTogglePlay={atlas.togglePlay}
              onChooseYear={atlas.chooseYear}
              onClose={closeYears}
            />
          )}
        </div>
      </div>
      {view && selected && (
        <CountrySheet
          view={view}
          selected={selected}
          countries={atlas.countries}
          origin={places.isOpen ? { name: placeName, onBack: atlas.backToPlace } : null}
          onCompare={() => togglePanel('compare')}
          onCopyLink={copyLink}
          onClose={closeSheet}
        />
      )}
      {world && isPlaceShown && (
        <PlaceSheet
          places={places}
          countries={atlas.countries}
          isQuarterlyShown={isQuarterly(indicator)}
          onOpenCountry={(country) => pickCountry(country, false)}
          onChoose={atlas.choosePlace}
          onOpenLedger={() => atlas.openPlaceLedger(window.matchMedia(NARROW_SCREEN).matches)}
          onOpenReport={atlas.openPlaceReport}
          onCopyLink={copyLink}
          onRetry={atlas.retry}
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
          group={places.group}
          members={places.members}
          bands={bands}
          onLeaveGroup={atlas.leaveGroup}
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
      {report?.view === 'indicator' && (
        <IndicatorReport
          backButton={buttons.backButton}
          indicator={places.indicator}
          isQuarterlyShown={isQuarterly(indicator)}
          picker={
            <IndicatorPicker
              indicator={atlas.picked}
              hint={atlas.isPickPending ? messages.loading : category}
              restingHint={category}
              isOpen={opened === 'what'}
              facts={atlas.facts}
              recentIds={recentIds}
              onHurry={atlas.hurry}
              onPick={openIndicator}
              onOpen={() => openChooser('what')}
              onClose={closeChooser}
            />
          }
          report={report}
          windows={atlas.reportWindows}
          reports={places.reports}
          countries={atlas.countries}
          hasFailed={places.hasFailed}
          onChange={atlas.changeReport}
          onOpenPlace={atlas.openReportCell}
          onOpenCountry={atlas.openReportCountry}
          onOpenLedger={atlas.openReportLedger}
          onRetry={atlas.retry}
          onBack={atlas.closeReport}
        />
      )}
      {report && report.view !== 'indicator' && (
        <ReportPage
          backButton={buttons.backButton}
          report={report}
          reports={places.reports}
          hasFailed={atlas.hasReportFailed}
          onChange={atlas.changeReport}
          onOpenCell={atlas.openReportCell}
          onRetry={atlas.retryReport}
          onBack={atlas.closeReport}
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
