import { useEffect, useMemo, useRef, type RefObject } from 'react';
import type { YearMotion } from '../app/yearMotion';
import { loadCoast } from './coast';
import { createCountryLookup } from './countryLookup';
import { createMapCamera, type MapCamera } from './mapCamera';
import type { CountryGlyph } from './labelGlyphs';
import type { CountryShape, MapGeometry } from './mapGeometry';
import { attachMapGestures } from './mapGestures';
import type { ComparedShape, GetFill } from './mapLayers';
import { createMapRenderer, type MapRenderer } from './mapRenderer';
import type { Point } from './polygonGeometry';
import { loadRelief } from './relief';
import {
  getCentralBounds,
  getGroupBounds,
  getMainlandBounds,
  getTopCenter,
  readVisibleArea,
  type MapElements,
  type VisibleArea,
} from './visibleArea';
import { MIN_ZOOM, NO_INSET, toScreen, toWorld, type MapFrame, type MapView } from './viewState';

export interface MapRendererRequest {
  viewport: RefObject<HTMLDivElement | null>;
  visibleArea: RefObject<HTMLDivElement | null>;
  controls: RefObject<HTMLDivElement | null>;
  bubbles: RefObject<HTMLDivElement | null>;
  geometry: MapGeometry | null;
  glyphs: CountryGlyph[];
  getFill: GetFill;
  getYearFill: (year: number) => GetFill;
  motion: YearMotion;
  hovered: CountryShape | null;
  selected: CountryShape | null;
  compared: ComparedShape[];
  members: readonly CountryShape[];
  isPlaceShown: boolean;
  sheetWidth: number;
  focus: CountryShape | null;
  anchor: CountryShape | null;
  onHover: (shape: CountryShape | null) => void;
  onTap: (shape: CountryShape | null, hasShift: boolean) => void;
  onFirstDraw: () => void;
}

export interface MapZoomControls {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}

type AreaRequest = Pick<MapRendererRequest, 'viewport' | 'visibleArea' | 'controls'>;

type BubblesRequest = Pick<MapRendererRequest, 'viewport' | 'bubbles' | 'anchor'>;

type SubjectRequest = AreaRequest &
  Pick<MapRendererRequest, 'selected' | 'focus' | 'members' | 'isPlaceShown'>;

const BUTTON_ZOOM_FACTOR = 1.7;

function readArea({ viewport, visibleArea, controls }: AreaRequest): VisibleArea | null {
  if (!viewport.current || !visibleArea.current || !controls.current) return null;
  const elements: MapElements = {
    viewport: viewport.current,
    visibleArea: visibleArea.current,
    controls: controls.current,
  };
  return readVisibleArea(elements);
}

function moveBubbles({ viewport, bubbles, anchor }: BubblesRequest, camera: MapCamera): void {
  if (!viewport.current || !bubbles.current || !anchor) return;
  const [x, y] = toScreen(getTopCenter(anchor), camera.view(), camera.frame());
  const { left, top } = viewport.current.getBoundingClientRect();
  bubbles.current.style.setProperty('--anchor-x', `${left + x}px`);
  bubbles.current.style.setProperty('--anchor-y', `${top + y}px`);
}

function revealWorld(camera: MapCamera, area: VisibleArea): void {
  const { width, height } = camera.frame().world;
  camera.reveal({ minX: 0, minY: 0, maxX: width, maxY: height }, { ...area, controls: null });
}

function revealSubject(camera: MapCamera, request: SubjectRequest): void {
  const { selected, focus, members, isPlaceShown } = request;
  const area = readArea(request);
  const hasGroup = isPlaceShown && members.length > 0;
  if (selected && area) camera.center(getCentralBounds(selected), area);
  else if (focus && area) camera.reveal(getMainlandBounds(focus), area);
  else if (hasGroup && area) camera.revealGroup(getGroupBounds(members), area);
  else if (isPlaceShown && area && camera.view().zoom <= MIN_ZOOM) revealWorld(camera, area);
  else camera.cover(area?.inset ?? NO_INSET);
}

export function useMapRenderer(request: MapRendererRequest): MapZoomControls {
  const { viewport, visibleArea, controls, bubbles, geometry, glyphs } = request;
  const { getFill, getYearFill, motion } = request;
  const { hovered, selected, compared, members, isPlaceShown, sheetWidth, focus, anchor } = request;
  const latest = useRef(request);
  const cameraRef = useRef<MapCamera | null>(null);
  const rendererRef = useRef<MapRenderer | null>(null);

  useEffect(() => {
    latest.current = request;
  });

  useEffect(() => {
    const element = viewport.current;
    const parent = element?.querySelector<HTMLDivElement>('.canvas');
    if (!geometry || !element || !parent) return;

    const findCountry = createCountryLookup(geometry.shapes);
    let pointer: Point | null = null;
    let isDrawn = false;
    const renderer = createMapRenderer({
      parent,
      geometry,
      glyphs: latest.current.glyphs,
      getFill: latest.current.getFill,
      onResize: (screen) => {
        if (screen.width !== element.clientWidth || screen.height !== element.clientHeight) return;
        const { width, height } = camera.frame().screen;
        camera.resize(screen);
        if (screen.width === width && screen.height === height) return;
        const { selected } = latest.current;
        if (selected || camera.view().zoom < MIN_ZOOM) revealSubject(camera, latest.current);
        else camera.cover(readArea(latest.current)?.inset ?? NO_INSET);
      },
      onDraw: () => {
        if (isDrawn) return;
        isDrawn = true;
        latest.current.onFirstDraw();
        void loadRelief().then((relief) => {
          if (relief && rendererRef.current === renderer) renderer.raise(relief);
        });
        void loadCoast().then((coast) => {
          if (coast && rendererRef.current === renderer) renderer.lightenCoast(coast);
        });
      },
    });
    const camera = createMapCamera(
      geometry,
      { width: element.clientWidth, height: element.clientHeight },
      (view, frame) => {
        renderer.showView(view, frame);
        updateHover(view, frame);
        moveBubbles(latest.current, camera);
      },
    );
    const updateHover = (view: MapView, frame: MapFrame) =>
      latest.current.onHover(pointer && findCountry(toWorld(pointer, view, frame)));
    const detachGestures = attachMapGestures(element, camera, {
      onHover: (point) => {
        pointer = point;
        updateHover(camera.view(), camera.frame());
      },
      onTap: (point, hasShift) =>
        latest.current.onTap(findCountry(toWorld(point, camera.view(), camera.frame())), hasShift),
    });
    renderer.showView(camera.view(), camera.frame());
    cameraRef.current = camera;
    rendererRef.current = renderer;

    return () => {
      cameraRef.current = null;
      rendererRef.current = null;
      detachGestures();
      camera.dispose();
      renderer.dispose();
    };
  }, [geometry, viewport]);

  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    revealSubject(camera, {
      selected,
      focus,
      members,
      isPlaceShown,
      viewport,
      visibleArea,
      controls,
    });
  }, [geometry, selected, focus, members, isPlaceShown, sheetWidth, viewport, visibleArea, controls]);

  useEffect(() => {
    if (cameraRef.current) moveBubbles({ viewport, bubbles, anchor }, cameraRef.current);
  }, [geometry, anchor, viewport, bubbles]);

  useEffect(() => rendererRef.current?.highlight({ hovered, selected, compared, members }), [
    hovered,
    selected,
    compared,
    members,
  ]);
  useEffect(() => rendererRef.current?.label(glyphs), [glyphs]);
  useEffect(() => {
    const paint = () => {
      const leg = motion.getLeg();
      if (!leg) rendererRef.current?.paint(getFill);
      else {
        const { from, to, share } = leg;
        rendererRef.current?.blend({ from: getYearFill(from), to: getYearFill(to), share });
      }
    };
    paint();
    return motion.subscribe(paint);
  }, [getFill, getYearFill, motion]);

  return useMemo(
    () => ({
      zoomIn: () => cameraRef.current?.glideZoom(BUTTON_ZOOM_FACTOR),
      zoomOut: () => cameraRef.current?.glideZoom(1 / BUTTON_ZOOM_FACTOR),
      reset: () => cameraRef.current?.flyHome(),
    }),
    [],
  );
}
