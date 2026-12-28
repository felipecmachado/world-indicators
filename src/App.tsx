import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChooserName, EscapeStep, Shortcut } from './app/shortcuts';
import { useAtlas } from './app/useAtlas';
import { useFirstVisit } from './app/useFirstVisit';
import { useRecentIndicators } from './app/useRecentIndicators';
import { useShortcuts } from './app/useShortcuts';
import type { ViewName } from './app/viewChoice';
import { getDisplayName } from './data/displayName';
import type { Country } from './data/types';
import { useWorld } from './data/useWorld';
import { useMessages } from './i18n';
import {
  getPlaceName,
  hasStatuses,
  WORLD_PLACE,
  type Indicator,
  type PeerListId,
  type PlaceId,
} from './indicators';
import { WorldMap } from './map/WorldMap';
import { BarSentence } from './ui/bar/BarSentence';
import { nameCountries } from './ui/bar/nameCountries';
import { LanguageSelect } from './ui/language/LanguageSelect';
import { Ledger } from './ui/ledger/Ledger';
import { Legend } from './ui/legend/Legend';
import { LegendStatus } from './ui/legend/LegendStatus';
import { useLegendSwitch } from './ui/legend/useLegendSwitch';
import { PlaceStatus } from './ui/place/PlaceHeadline';
import { SidePanel } from './ui/sheet/SidePanel';
import { ShareMessage } from './ui/share/ShareMessage';
import { useCopyLink } from './ui/share/useCopyLink';
import { Timeline } from './ui/timeline/Timeline';
import { TopBar } from './ui/top-bar/TopBar';
import { SummaryView } from './ui/views/SummaryView';
import { TimeView } from './ui/views/TimeView';
import { useViewFocus } from './ui/views/useViewFocus';
import { ViewFrame } from './ui/views/ViewFrame';
import { ViewTabs } from './ui/views/ViewTabs';

const NARROW_SCREEN = '(max-width: 900px)';

function isChooser(shortcut: Shortcut): shortcut is ChooserName {
  return shortcut === 'what' || shortcut === 'where' || shortcut === 'when';
}

export function App() {
  const messages = useMessages();
  const { world, hasFailed } = useWorld();
  const atlas = useAtlas(world);
  const { shownView, indicator, view, selected, chosenYear, playback, changeView, closeSheet } = atlas;
  const { scope, places, members, isPlaceShown, bands, openPlace } = atlas;
  const { compared, pickCountry } = scope;
  const shownYear = atlas.areYearsOnMap ? chosenYear : null;
  const [opened, setOpened] = useState<ChooserName | null>(null);
  const [isAskingCountry, setIsAskingCountry] = useState(false);
  const whenButton = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const isPlayNext = useRef(false);
  const frame = useViewFocus(shownView, places.place);
  const legend = useLegendSwitch();
  const isFirstVisit = useFirstVisit();
  const { recentIds, addRecent } = useRecentIndicators();
  const isOnMap = shownView === 'map';
  const isSheetOpen = selected !== null || isPlaceShown;
  const hasCompared = compared.length > 0;
  const selectedIso3 = selected?.country.iso3 ?? null;
  const { name } = messages.indicators[indicator.id];
  const countryName = selected && getDisplayName(messages.language, selected.country);
  const placeName = getPlaceName(messages, places.place);
  const hasPlace = places.isOpen || places.place !== WORLD_PLACE;
  const isPlaceRead = places.group !== null || hasStatuses(indicator);
  const legendReport = isPlaceRead && !hasCompared ? places.getReport(places.place) : null;
  const { notice, copyLink, dismiss } = useCopyLink(
    atlas.link,
    [
      name,
      hasPlace && placeName,
      hasCompared && nameCountries(messages, compared, atlas.peerPicks).name,
      countryName,
      !isOnMap && messages.bar.views[shownView],
    ]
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
    setIsAskingCountry(false);
    setOpened(chooser);
  };

  const openView = (shown: ViewName) => {
    closeChooser();
    atlas.openView(shown);
  };

  const choosePlace = (place: PlaceId) => {
    closeChooser();
    atlas.choosePlace(place);
  };

  const compareCountry = (country: Country) => {
    atlas.compareCountry(country);
    openChooser('where');
    setIsAskingCountry(true);
  };

  const openCountrySummary = (country: Country, peerList: PeerListId) => {
    closeChooser();
    atlas.openCountrySummary(country, peerList);
  };

  const openRanking = () => {
    if (window.matchMedia(NARROW_SCREEN).matches) closeSheet();
    openView('ranking');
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
    else if (isChooser(shortcut)) openChooser(shortcut);
    else openView(shortcut);
  };

  const stepBack = (step: EscapeStep) => {
    const steps: Record<EscapeStep, () => void> = {
      chooser: closeChooser,
      panel: closeSheet,
      colours: bands.clear,
      countries: atlas.clearCountries,
    };
    steps[step]();
  };

  useShortcuts({
    scope: {
      choosers: view === null ? ['what', 'where'] : ['what', 'where', 'when'],
      hasYearsOnMap: shownYear !== null && isOnMap,
    },
    open: {
      chooser: opened !== null,
      panel: isSheetOpen,
      colours: bands.indexes.length > 0,
      countries: hasCompared,
    },
    onShortcut: pressShortcut,
    onEscape: stepBack,
  });

  return (
    <main
      data-sheet-open={isSheetOpen}
      data-has-timeline={shownYear !== null}
      data-legend-open={legend.isOpen}
      data-full-page={!isOnMap}
    >
      {world && (
        <WorldMap
          world={world}
          label={messages.describeMap(name)}
          getFill={atlas.getFill}
          getDetail={atlas.getDetail}
          selectedIso3={selectedIso3}
          compared={compared}
          members={members}
          isPlaceShown={isPlaceShown}
          focusIso3={atlas.focusIso3}
          onPick={pickCountry}
          onFirstDraw={atlas.startBackground}
        />
      )}
      {isOnMap && (
        <div className="map-corner">
          <LanguageSelect />
        </div>
      )}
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
            countries={atlas.countries}
            compared={compared}
            peerPicks={atlas.peerPicks}
            bands={bands}
            colours={atlas.colours}
            isPlaying={playback.isPlaying}
            opened={opened}
            isAskingCountry={isAskingCountry}
            onOpen={openChooser}
            onClose={closeChooser}
            onHurry={atlas.hurry}
            onPick={openIndicator}
            onChoosePlace={choosePlace}
            onToggleCountry={scope.toggleCountry}
            onAddCountries={scope.addCountries}
            onClearCountries={atlas.clearCountries}
            onTogglePlay={playFromChooser}
            onChooseYear={atlas.chooseYear}
            onChangeView={changeView}
          />
        }
        views={<ViewTabs view={shownView} onOpen={openView} />}
        isPending={atlas.isPickPending}
        onCopyLink={copyLink}
      />
      <div className="dock">
        <div className="dock-content">
          {view && (
            <Legend
              view={view}
              facts={atlas.facts.get(indicator.id) ?? null}
              group={hasCompared ? null : places.group}
              members={members}
              report={legendReport}
              countries={atlas.countries}
              bands={bands}
              isOpen={legend.isOpen}
              isFirstVisit={isFirstVisit}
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
      {view && shownView === 'ranking' && (
        <Ledger
          ref={frame}
          view={view}
          annualSeries={atlas.annualSeries}
          countries={atlas.countries}
          selectedIso3={selectedIso3}
          group={places.group}
          members={members}
          compared={compared}
          bands={bands}
          onLeaveGroup={atlas.leaveGroup}
          onAdd={scope.addCountry}
          onRemove={scope.removeCountry}
          onPick={pickCountry}
          onSeeOverTime={() => openView('time')}
        />
      )}
      {view && shownView === 'time' && (
        <TimeView
          ref={frame}
          view={view}
          annualSeries={atlas.annualSeries}
          countries={atlas.countries}
          compared={compared}
          bands={bands}
          colours={atlas.colours}
          rows={atlas.comparison}
          places={places}
          lineSet={atlas.lineSet}
          onChooseLines={atlas.chooseLines}
          onAdd={scope.addCountry}
          onRemove={scope.removeCountry}
          onPick={pickCountry}
          onOpenPlace={openPlace}
          onRetry={atlas.retry}
        />
      )}
      {view && shownView === 'summary' && (
        <SummaryView
          ref={frame}
          view={view}
          yearlyView={atlas.yearlyView}
          countries={atlas.countries}
          compared={compared}
          members={members}
          bands={bands}
          colours={atlas.colours}
          onlyCountry={atlas.onlyCountry}
          peersPage={atlas.peersPage}
          onChoosePeerList={atlas.choosePeerList}
          onAddPeer={atlas.addPeer}
          onRemovePeer={atlas.removePeer}
          onSeePeersOverTime={atlas.seePeersOverTime}
          places={places}
          lineSet={atlas.lineSet}
          onChooseLines={atlas.chooseLines}
          onPick={pickCountry}
          onOpenPlace={openPlace}
          onOpenRanking={openRanking}
          onRetry={atlas.retry}
        />
      )}
      {!view && !isOnMap && (
        <ViewFrame ref={frame} label={messages.bar.views[shownView]} header={null}>
          <PlaceStatus hasFailed={atlas.hasFailed} onRetry={atlas.retry} />
        </ViewFrame>
      )}
      {world && isSheetOpen && (
        <SidePanel
          view={view}
          selected={selected}
          indicator={indicator}
          places={places}
          countries={atlas.countries}
          hasOrigin={hasPlace && !hasCompared}
          onOpenCountry={pickCountry}
          onOpenPlace={openPlace}
          onOpenIndicator={openIndicator}
          onOpenLedger={openRanking}
          onOpenSummary={openCountrySummary}
          onCompare={compareCountry}
          onCopyLink={copyLink}
          onRetry={atlas.retry}
          onClose={closeSheet}
        />
      )}
      <ShareMessage
        notice={notice}
        warning={scope.isOverLimit ? messages.countryLimit : null}
        onDismiss={dismiss}
      />
    </main>
  );
}
