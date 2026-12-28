import { describe, expect, it } from 'vitest';
import type { Point } from './polygonGeometry';
import {
  centerBounds,
  clampView,
  followPan,
  getCountryZoom,
  getGroupZoom,
  homeView,
  interpolateView,
  measureRoam,
  NO_INSET,
  NO_ROAM,
  overlaps,
  panBy,
  revealBesideControls,
  revealBounds,
  SEA_ROOM,
  toScreen,
  toWorld,
  visibleBounds,
  zoomTo,
  type MapFrame,
} from './viewState';

const frame: MapFrame = {
  world: { width: 1600, height: 900 },
  screen: { width: 1000, height: 900 },
  inset: NO_INSET,
  minZoom: 1,
  roam: NO_ROAM,
};
const home = homeView(frame);

describe('clampView', () => {
  it('keeps the whole world centred at the lowest zoom', () => {
    expect(clampView({ zoom: 0.2, center: [10, 10] }, frame)).toEqual(home);
  });

  it('stops at the edge of the fitted view when zoomed in', () => {
    const view = clampView({ zoom: 4, center: [-5000, 5000] }, frame);
    expect(toWorld([0, 0], view, frame)[0]).toBeCloseTo(toWorld([0, 0], home, frame)[0]);
    expect(toWorld([0, 900], view, frame)[1]).toBeCloseTo(toWorld([0, 900], home, frame)[1]);
  });

  it('limits the zoom', () => {
    expect(clampView({ zoom: 99, center: home.center }, frame).zoom).toBe(12);
  });
});

describe('zoomTo', () => {
  it('keeps the point under the cursor in place', () => {
    const cursor: Point = [620, 380];
    const view = zoomTo(home, 5, cursor, frame);
    const before = toWorld(cursor, home, frame);
    const after = toWorld(cursor, view, frame);
    expect(after[0]).toBeCloseTo(before[0]);
    expect(after[1]).toBeCloseTo(before[1]);
  });
});

describe('panBy', () => {
  it('moves the map with the pointer, pixel for pixel', () => {
    const view = zoomTo(home, 6, [500, 450], frame);
    const grabbed = toWorld([500, 450], view, frame);
    const moved = panBy(view, [40, -25], frame);
    expect(toWorld([540, 425], moved, frame)[0]).toBeCloseTo(grabbed[0]);
    expect(toWorld([540, 425], moved, frame)[1]).toBeCloseTo(grabbed[1]);
  });
});

describe('the sea around the world', () => {
  it('lets a drag carry the map into open sea at every zoom, and no further', () => {
    for (const zoom of [1, 4, 12]) {
      const view = { ...home, zoom };
      const edge = clampView({ zoom, center: [-9999, 9999] }, frame);
      const dragged = panBy(view, [99999, -99999], frame, SEA_ROOM);
      expect(dragged.center[0]).toBeCloseTo(edge.center[0] - SEA_ROOM);
      expect(dragged.center[1]).toBeCloseTo(edge.center[1] + SEA_ROOM);
    }
  });

  it('keeps a dragged view where it is, on the side it was dragged to', () => {
    const dragged = panBy(home, [120, 0], frame, SEA_ROOM);
    const roamed: MapFrame = { ...frame, roam: measureRoam(dragged, frame) };
    expect(clampView(dragged, roamed)).toEqual(dragged);
    expect(clampView({ ...home, center: [9999, 450] }, roamed)).toEqual(home);
  });

  it('counts nothing as dragged inside the usual limits', () => {
    expect(measureRoam(clampView({ zoom: 4, center: [0, 0] }, frame), frame)).toEqual([0, 0]);
  });
});

describe('revealBounds', () => {
  const covered: MapFrame = { ...frame, inset: { ...NO_INSET, right: 400 } };
  const area = { minX: 16, minY: 80, maxX: 584, maxY: 884 };
  const boxAt = (x: number, width: number) => ({ minX: x, minY: 400, maxX: x + width, maxY: 500 });

  it('leaves the view alone when the box is already in the area', () => {
    expect(revealBounds(home, boxAt(100, 200), area, covered)).toEqual(home);
  });

  it('moves a covered box just inside the area, even at the lowest zoom', () => {
    const view = revealBounds(home, boxAt(1400, 160), area, covered);
    expect(view.zoom).toBe(home.zoom);
    expect(toScreen([1560, 450], view, covered)[0]).toBeCloseTo(area.maxX);
  });

  it('lifts a box out from under a panel at the bottom', () => {
    const lifted: MapFrame = { ...frame, inset: { ...NO_INSET, bottom: 400 } };
    const south = { minX: 400, minY: 700, maxX: 500, maxY: 860 };
    const view = revealBounds(home, south, { ...area, maxY: 484 }, lifted);
    expect(view.zoom).toBe(home.zoom);
    expect(toScreen([450, 860], view, lifted)[1]).toBeCloseTo(484);
    expect(clampView(view, frame)).toEqual(home);
  });

  it('centres a box that is wider than the area', () => {
    const near = zoomTo(home, 4, [500, 450], frame);
    const view = revealBounds(near, boxAt(600, 400), area, covered);
    expect(toScreen([800, 450], view, covered)[0]).toBeCloseTo((area.minX + area.maxX) / 2);
  });

  it('moves a box out from behind the controls only when they cover it', () => {
    const controls = { minX: 530, minY: 700, maxX: 584, maxY: 884 };
    const low = { ...boxAt(1300, 160), minY: 850, maxY: 890 };
    const beside = revealBesideControls(home, low, area, controls, covered);
    expect(toScreen([1460, 450], beside, covered)[0]).toBeCloseTo(530);
    const high = boxAt(1300, 160);
    expect(revealBesideControls(home, high, area, controls, covered)).toEqual(
      revealBounds(home, high, area, covered),
    );
  });

  it('lets the edge of the map reach the edge of the area, and no further', () => {
    const view = clampView({ zoom: 1, center: [9999, 450] }, covered);
    expect(toScreen([1600, 450], view, covered)[0]).toBeCloseTo(600);
    expect(clampView(view, frame)).toEqual(home);
  });
});

describe('centerBounds', () => {
  it('puts the middle of the box in the middle of the free area, at the same zoom', () => {
    const area = { minX: 16, minY: 80, maxX: 584, maxY: 884 };
    for (const zoom of [1, 4]) {
      const box = { minX: 1400, minY: 600, maxX: 1560, maxY: 860 };
      const view = centerBounds({ ...home, zoom }, box, area, frame);
      const [x, y] = toScreen([1480, 730], view, frame);
      expect(view.zoom).toBe(zoom);
      expect(x).toBeCloseTo(300);
      expect(y).toBeCloseTo(482);
    }
  });
});

describe('getCountryZoom', () => {
  const area = { minX: 0, minY: 0, maxX: 800, maxY: 800 };
  const makeBox = (size: number) => ({ minX: 0, minY: 0, maxX: size, maxY: size });

  it('comes closer to a small country than to a large one, with limits at both ends', () => {
    const [tiny, small, large, huge] = [1, 150, 400, 5000].map((size) =>
      getCountryZoom(makeBox(size), area, 1, frame),
    );
    expect(tiny).toBe(5);
    expect(small).toBeGreaterThan(large);
    expect(large).toBeGreaterThan(1);
    expect(huge).toBe(1);
  });
});

describe('followPan', () => {
  it('moves with the map and stands still while zooming around the centre', () => {
    const view = zoomTo(home, 6, [500, 450], frame);
    const still = followPan(home, view, frame);
    const moved = followPan(view, panBy(view, [30, -20], frame), frame);
    expect(Math.hypot(...still)).toBeCloseTo(0);
    expect(moved[0]).toBeCloseTo(30);
    expect(moved[1]).toBeCloseTo(-20);
  });
});

describe('visibleBounds', () => {
  it('covers the screen, so that only overlapping tiles are drawn', () => {
    const bounds = visibleBounds(zoomTo(home, 2, [500, 450], frame), frame);
    expect(bounds).toEqual({ minX: 400, minY: 90, maxX: 1200, maxY: 810 });
    expect(overlaps({ minX: 0, minY: 0, maxX: 398, maxY: 500 }, bounds, 3)).toBe(true);
    expect(overlaps({ minX: 0, minY: 0, maxX: 390, maxY: 500 }, bounds, 3)).toBe(false);
  });
});

describe('interpolateView', () => {
  it('starts and ends on the given views and never leaves the limits', () => {
    const from = clampView({ zoom: 8, center: [0, 0] }, frame);
    expect(interpolateView(from, home, 0).center[0]).toBeCloseTo(from.center[0]);
    expect(interpolateView(from, home, 1).center[0]).toBeCloseTo(home.center[0]);
    for (const progress of [0.2, 0.5, 0.8]) {
      const view = interpolateView(from, home, progress);
      const clamped = clampView(view, frame);
      expect(clamped.center[0]).toBeCloseTo(view.center[0]);
      expect(clamped.center[1]).toBeCloseTo(view.center[1]);
    }
  });

  it('moves evenly between views of the same zoom', () => {
    const middle = interpolateView({ zoom: 3, center: [0, 0] }, { zoom: 3, center: [10, 20] }, 0.5);
    expect(middle.center).toEqual([5, 10]);
  });
});

describe('a group wider than the free area', () => {
  const box = { minX: 100, minY: 200, maxX: 1500, maxY: 700 };
  const area = { minX: 16, minY: 80, maxX: 684, maxY: 884 };
  const covered: MapFrame = { ...frame, inset: { ...NO_INSET, right: 300 } };

  it('gets just enough zoom to fit', () => {
    const zoom = getGroupZoom(box, area, covered);
    expect(zoom).toBeCloseTo(668 / 875);
    const wide: MapFrame = { ...covered, minZoom: zoom };
    const view = revealBounds(clampView({ ...home, zoom }, wide), box, area, wide);
    expect(view.zoom).toBe(zoom);
    expect(toScreen([box.minX, box.minY], view, wide)[0]).toBeCloseTo(area.minX);
    expect(toScreen([box.maxX, box.maxY], view, wide)[0]).toBeCloseTo(area.maxX);
  });

  it('keeps the whole world in view when the group already fits', () => {
    expect(getGroupZoom({ ...box, maxX: 400 }, area, covered)).toBe(1);
  });

  it('never shrinks the map past its lowest group zoom', () => {
    expect(getGroupZoom(box, { ...area, maxX: 200 }, covered)).toBe(0.6);
  });

  it('returns to the whole world once the frame allows no less', () => {
    expect(clampView({ ...home, zoom: 0.7 }, frame)).toEqual(home);
  });
});
