import { describe, expect, it } from 'vitest';
import { fitLabel, labelAngle } from './labelFit';
import { chordThrough, principalAxis, ringArea, type Ring } from './polygonGeometry';

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function rectangle(width: number, height: number, degrees = 0): Ring {
  const cos = Math.cos(toRadians(degrees));
  const sin = Math.sin(toRadians(degrees));
  const corners: Ring = [
    [-width / 2, -height / 2],
    [width / 2, -height / 2],
    [width / 2, height / 2],
    [-width / 2, height / 2],
    [-width / 2, -height / 2],
  ];
  return corners.map(([x, y]) => [x * cos - y * sin + 50, x * sin + y * cos + 20]);
}

const text = { widthEm: 4, letterCount: 6 };

describe('principalAxis', () => {
  it('finds the direction, centre and elongation of a tilted rectangle', () => {
    const axis = principalAxis(rectangle(100, 20, 25));
    expect(axis.angle).toBeCloseTo(toRadians(25));
    expect(axis.centroid[0]).toBeCloseTo(50);
    expect(axis.centroid[1]).toBeCloseTo(20);
    expect(axis.elongation).toBeCloseTo(5);
  });

  it('does not depend on the winding order', () => {
    const ring = rectangle(100, 20, -15);
    expect(principalAxis([...ring].reverse()).angle).toBeCloseTo(principalAxis(ring).angle);
    expect(ringArea(ring)).toBeCloseTo(2000);
  });
});

describe('chordThrough', () => {
  it('measures the distance to both edges', () => {
    const chord = chordThrough([rectangle(100, 20)], [30, 20], 0);
    expect(chord?.start).toBeCloseTo(-30);
    expect(chord?.end).toBeCloseTo(70);
  });

  it('returns null from outside the polygon', () => {
    expect(chordThrough([rectangle(100, 20)], [500, 20], 0)).toBeNull();
  });
});

describe('labelAngle', () => {
  it('limits the tilt, and keeps vertical and round shapes level', () => {
    expect(labelAngle(toRadians(45), 4)).toBeCloseTo(toRadians(30));
    expect(labelAngle(toRadians(-45), 4)).toBeCloseTo(toRadians(-30));
    expect(labelAngle(toRadians(85), 4)).toBe(0);
    expect(labelAngle(toRadians(20), 1.05)).toBeCloseTo(0);
  });
});

describe('fitLabel', () => {
  it('spans about 62% of a wide shape', () => {
    const label = fitLabel({
      rings: [rectangle(200, 80)],
      fallbackAnchor: [50, 20],
      text,
      maxFontSize: 20,
    })!;
    const span = text.widthEm * label.fontSize + (text.letterCount - 1) * label.letterSpacing;
    expect(label.fontSize).toBe(20);
    expect(span).toBeCloseTo(124);
  });

  it('shrinks the text to fit a thin shape', () => {
    const label = fitLabel({
      rings: [rectangle(200, 10)],
      fallbackAnchor: [50, 20],
      text,
      maxFontSize: 20,
    })!;
    expect(label.fontSize).toBeLessThanOrEqual(6);
  });

  it('uses the fallback anchor when the centroid is outside the shape', () => {
    const horseshoe: Ring = [
      [0, 0],
      [100, 0],
      [100, 20],
      [20, 20],
      [20, 80],
      [100, 80],
      [100, 100],
      [0, 100],
      [0, 0],
    ];
    const label = fitLabel({
      rings: [horseshoe],
      fallbackAnchor: [50, 90],
      text,
      maxFontSize: 20,
    })!;
    expect(label.y).toBeGreaterThan(80);
  });
});
