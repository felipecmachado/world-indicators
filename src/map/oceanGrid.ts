import type { GeoProjection } from 'd3-geo';
import type { Point } from './polygonGeometry';
import { WORLD_WIDTH } from './projection';

export interface GridLevel {
  step: number;
  lines: Point[][];
}

type Placement = (degrees: number) => number;

const COARSEST_STEP = 10;
const STEPS: readonly number[] = [COARSEST_STEP, 5, 2.5, 1.25, 0.625];
const SCREEN_REACH = 5000;
const POLE = 90;
const UNITS_PER_DEGREE = WORLD_WIDTH / 360;
const HIDDEN_CELL_PX = 8;
const CLEAR_CELL_PX = 15;

function placeParallels(projection: GeoProjection, longitude: number): Placement {
  const project = (latitude: number) => projection([longitude, latitude])![1];
  const perDegree = (project(POLE) - project(POLE - COARSEST_STEP)) / COARSEST_STEP;
  return (latitude) => {
    const beyond = Math.sign(latitude) * Math.max(0, Math.abs(latitude) - POLE);
    return project(latitude - beyond) + beyond * perDegree;
  };
}

function placeMeridians(projection: GeoProjection, longitude: number): Placement {
  const start = projection([longitude, 0])![0];
  const perDegree = projection([longitude + 1, 0])![0] - start;
  return (degrees) => start + (degrees - longitude) * perDegree;
}

function isInCoarserLevel(degrees: number, step: number): boolean {
  return step !== COARSEST_STEP && degrees % (2 * step) === 0;
}

function listPlaces(place: Placement, step: number, middle: number, reach: number): number[] {
  const places: number[] = [];
  for (const direction of [1, -1]) {
    for (let index = direction === 1 ? 0 : -1; ; index += direction) {
      const position = place(index * step);
      if (Math.abs(position - middle) > reach) break;
      if (!isInCoarserLevel(index * step, step)) places.push(position);
    }
  }
  return places;
}

export function buildGridLevels(projection: GeoProjection, worldHeight: number): GridLevel[] {
  const [centerX, centerY] = [WORLD_WIDTH / 2, worldHeight / 2];
  const longitude = projection.invert!([centerX, centerY])![0];
  const placeX = placeMeridians(projection, longitude);
  const placeY = placeParallels(projection, longitude);
  return STEPS.map((step) => {
    const reach = 2 * WORLD_WIDTH + (SCREEN_REACH * step) / COARSEST_STEP;
    return {
      step,
      lines: [
        ...listPlaces(placeX, step, centerX, reach).map((x): Point[] => [
          [x, centerY - reach],
          [x, centerY + reach],
        ]),
        ...listPlaces(placeY, step, centerY, reach).map((y): Point[] => [
          [centerX - reach, y],
          [centerX + reach, y],
        ]),
      ],
    };
  });
}

export function getGridShare(step: number, scale: number): number {
  if (step === COARSEST_STEP) return 1;
  const cell = step * UNITS_PER_DEGREE * scale;
  return Math.min(1, Math.max(0, (cell - HIDDEN_CELL_PX) / (CLEAR_CELL_PX - HIDDEN_CELL_PX)));
}
