import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { createCountryLookup } from './countryLookup';
import { createMapCamera, type MapCamera } from './mapCamera';
import type { CountryGlyph } from './labelGlyphs';
import type { CountryShape, MapGeometry } from './mapGeometry';
import { attachMapGestures } from './mapGestures';
import type { GetFill } from './mapLayers';
import { createMapRenderer, type MapRenderer } from './mapRenderer';
import type { Point } from './polygonGeometry';
import { getMainlandBounds, readVisibleArea, type MapElements } from './visibleArea';
import { toWorld, type MapFrame, type MapView } from './viewState';

export interface MapRendererRequest {
  viewport: RefObject<HTMLDivElement | null>;
  visibleArea: RefObject<HTMLDivElement | null>;
  controls: RefObject<HTMLDivElement | null>;
  geometry: MapGeometry | null;
  glyphs: CountryGlyph[];
  getFill: GetFill;
  hovered: CountryShape | null;
  selected: CountryShape | null;
  onHover: (shape: CountryShape | null) => void;
  onTap: (shape: CountryShape | null) => void;
}

export interface MapZoomControls {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}

const BUTTON_ZOOM_FACTOR = 1.7;

export function useMapRenderer(request: MapRendererRequest): MapZoomControls {
  const { viewport, visibleArea, controls, geometry, glyphs, getFill, hovered, selected } = request;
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
    const renderer = createMapRenderer({
      parent,
      geometry,
      glyphs: latest.current.glyphs,
      getFill: latest.current.getFill,
      onResize: (screen) => camera.resize(screen),
    });
    const camera = createMapCamera(
      geometry,
      { width: element.clientWidth, height: element.clientHeight },
      (view, frame) => {
        renderer.showView(view, frame);
        updateHover(view, frame);
      },
    );
    const updateHover = (view: MapView, frame: MapFrame) =>
      latest.current.onHover(pointer && findCountry(toWorld(pointer, view, frame)));
    const detachGestures = attachMapGestures(element, camera, {
      onHover: (point) => {
        pointer = point;
        updateHover(camera.view(), camera.frame());
      },
      onTap: (point) =>
        latest.current.onTap(findCountry(toWorld(point, camera.view(), camera.frame()))),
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
    if (!camera || !viewport.current || !visibleArea.current || !controls.current) return;
    const elements: MapElements = {
      viewport: viewport.current,
      visibleArea: visibleArea.current,
      controls: controls.current,
    };
    const area = selected && readVisibleArea(elements);
    if (area) camera.reveal(getMainlandBounds(selected), area);
    else camera.uncover();
  }, [selected, viewport, visibleArea, controls]);

  useEffect(() => rendererRef.current?.highlight({ hovered, selected }), [hovered, selected]);
  useEffect(() => rendererRef.current?.label(glyphs), [glyphs]);
  useEffect(() => rendererRef.current?.paint(getFill), [getFill]);

  return useMemo(
    () => ({
      zoomIn: () => cameraRef.current?.glideZoom(BUTTON_ZOOM_FACTOR),
      zoomOut: () => cameraRef.current?.glideZoom(1 / BUTTON_ZOOM_FACTOR),
      reset: () => cameraRef.current?.flyHome(),
    }),
    [],
  );
}
