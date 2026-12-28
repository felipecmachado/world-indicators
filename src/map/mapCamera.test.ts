import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMapCamera, type MapCamera } from './mapCamera';
import type { Point } from './polygonGeometry';
import { NO_INSET, SEA_ROOM, toScreen, type Bounds } from './viewState';

const world = { width: 1600, height: 900 };
const screen = { width: 1600, height: 900 };
const panel = { ...NO_INSET, right: 400 };

function createCamera() {
  return createMapCamera(world, screen, () => undefined);
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('window', globalThis);
});
afterEach(() => vi.unstubAllGlobals());

describe('createMapCamera', () => {
  it('lets the whole world be dragged into the sea around it', () => {
    const camera = createCamera();
    camera.pan([150, -90]);
    expect(camera.view().center).toEqual([650, 540]);
    camera.pan([99999, 0]);
    expect(camera.view().center[0]).toBe(800 - SEA_ROOM);
  });

  it('keeps the dragged place when a panel opens and closes', () => {
    const camera = createCamera();
    camera.pan([150, 0]);
    camera.cover(panel);
    camera.cover(NO_INSET);
    expect(camera.view().center[0]).toBeCloseTo(650);
  });

  it('brings back the room that only the panel gave', () => {
    const camera = createCamera();
    camera.cover(panel);
    camera.pan([-400, 0]);
    expect(camera.view().center[0]).toBeCloseTo(1200);
    camera.cover(NO_INSET);
    expect(camera.view().center[0]).toBeCloseTo(800);
  });

  const area = {
    bounds: { minX: 0, minY: 0, maxX: 1200, maxY: 900 },
    controls: null,
    inset: panel,
  };
  const south = { minX: 1450, minY: 750, maxX: 1550, maxY: 850 };

  const getCenterOnScreen = (camera: MapCamera, box: Bounds): Point =>
    toScreen(
      [(box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2],
      camera.view(),
      camera.frame(),
    );

  it('moves close to a country, even at the edge of the world, and goes back on closing', () => {
    const camera = createCamera();
    camera.center(south, area);
    const [x, y] = getCenterOnScreen(camera, south);
    expect(x).toBeCloseTo(600);
    expect(y).toBeCloseTo(450);
    expect(camera.view().zoom).toBeGreaterThan(1);
    camera.cover(NO_INSET);
    expect(camera.view()).toEqual({ zoom: 1, center: [800, 450] });
  });

  it('goes back to the place the person had dragged the map to, after several countries', () => {
    const camera = createCamera();
    camera.pan([150, 0]);
    camera.center(south, area);
    camera.center({ minX: 100, minY: 100, maxX: 200, maxY: 200 }, area);
    camera.cover(NO_INSET);
    expect(camera.view().zoom).toBe(1);
    expect(camera.view().center[0]).toBeCloseTo(650);
    expect(camera.view().center[1]).toBeCloseTo(450);
  });

  it('stays where the person moved the map with the country open', () => {
    const camera = createCamera();
    camera.center({ minX: 700, minY: 400, maxX: 800, maxY: 500 }, area);
    camera.pan([30, 20]);
    const view = camera.view();
    camera.cover(NO_INSET);
    expect(camera.view()).toEqual(view);
  });

  it('keeps a closer zoom of the person while the country fits', () => {
    const camera = createCamera();
    camera.zoomNow(8, [800, 450]);
    camera.center({ minX: 800, minY: 400, maxX: 810, maxY: 410 }, area);
    expect(camera.view().zoom).toBe(8);
    camera.center({ minX: 600, minY: 200, maxX: 900, maxY: 500 }, area);
    expect(camera.view().zoom).toBeCloseTo(3);
  });

  it('leaves the close view when a comparison takes the place of the country', () => {
    const camera = createCamera();
    camera.center(south, area);
    camera.reveal({ minX: 400, minY: 300, maxX: 500, maxY: 400 }, area);
    expect(camera.view().zoom).toBe(1);
  });

  it('returns to the centre with the button that shows the whole world', () => {
    const camera = createCamera();
    camera.pan([150, -90]);
    camera.flyHome();
    expect(camera.view().center).toEqual([800, 450]);
    camera.zoomNow(4, [0, 0]);
    camera.zoomNow(1 / 4, [0, 0]);
    expect(camera.view().center[0]).toBeCloseTo(800);
  });
});
