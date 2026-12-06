import { describe, expect, it } from 'vitest';
import {
  boundsOfRects,
  clamp,
  fitScale,
  handlePoint,
  normalizeRect,
  pointInElement,
  rectContainsRect,
  rectsIntersect,
  resizeRect,
  rotatePoint,
  round,
  snapValue
} from '../../src/lib/geometry';
import { element } from './helpers';

describe('geometry helpers', () => {
  it('clamps and rounds values', () => {
    expect(clamp(12, 0, 10)).toBe(10);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(round(1.2345, 2)).toBe(1.23);
    expect(snapValue(13, 8)).toBe(16);
    expect(snapValue(13, 0)).toBe(13);
  });

  it('detects rectangle intersections and containment', () => {
    expect(rectsIntersect({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 10, w: 10, h: 10 })).toBe(true);
    expect(rectsIntersect({ x: 0, y: 0, w: 10, h: 10 }, { x: 11, y: 0, w: 10, h: 10 })).toBe(false);
    expect(rectContainsRect({ x: 0, y: 0, w: 100, h: 100 }, { x: 10, y: 20, w: 30, h: 40 })).toBe(true);
    expect(rectContainsRect({ x: 0, y: 0, w: 100, h: 100 }, { x: 90, y: 90, w: 30, h: 30 })).toBe(false);
  });

  it('normalizes points and unions bounds', () => {
    expect(normalizeRect({ x: 100, y: 50 }, { x: 20, y: 10 })).toEqual({ x: 20, y: 10, w: 80, h: 40 });
    expect(
      boundsOfRects([
        { x: 10, y: 20, w: 30, h: 40 },
        { x: 100, y: 5, w: 20, h: 10 }
      ])
    ).toEqual({ x: 10, y: 5, w: 110, h: 55 });
    expect(boundsOfRects([])).toBeNull();
  });

  it('rotates points and tests rotated elements', () => {
    const rotated = rotatePoint({ x: 10, y: 0 }, { x: 0, y: 0 }, 90);
    expect(rotated.x).toBeCloseTo(0);
    expect(rotated.y).toBeCloseTo(10);
    const el = element('rotated', 0, 0, 100, 50, { rotation: 90 });
    expect(pointInElement({ x: 50, y: 25 }, el)).toBe(true);
    expect(pointInElement({ x: 50, y: -15 }, el)).toBe(true);
    expect(pointInElement({ x: 50, y: 65 }, el)).toBe(true);
    expect(pointInElement({ x: 90, y: 25 }, el)).toBe(false);
  });

  it('computes fit scale with padding and max', () => {
    expect(fitScale(800, 400, 1000, 500, 50)).toBeCloseTo(0.6);
    expect(fitScale(2000, 2000, 100, 100)).toBe(1.25);
    expect(fitScale(0, 0, 0, 0)).toBe(1);
  });

  it('returns handle points in rect coordinates', () => {
    const rect = { x: 10, y: 20, w: 100, h: 50 };
    expect(handlePoint(rect, 'nw')).toEqual({ x: 10, y: 20 });
    expect(handlePoint(rect, 'n')).toEqual({ x: 60, y: 20 });
    expect(handlePoint(rect, 'se')).toEqual({ x: 110, y: 70 });
    expect(handlePoint(rect, 'w')).toEqual({ x: 10, y: 45 });
  });

  it('resizes from each edge and preserves aspect ratio', () => {
    const rect = { x: 10, y: 20, w: 100, h: 50 };
    expect(resizeRect(rect, 'se', 20, 10, false)).toEqual({ x: 10, y: 20, w: 120, h: 60 });
    expect(resizeRect(rect, 'w', -10, 0, false)).toEqual({ x: 0, y: 20, w: 110, h: 50 });
    expect(resizeRect(rect, 'e', 50, 0, true)).toEqual({ x: 10, y: 20, w: 150, h: 75 });
  });

  it('flips negative dimensions instead of producing negative size', () => {
    const rect = { x: 10, y: 20, w: 100, h: 50 };
    expect(resizeRect(rect, 'w', 120, 0, false)).toEqual({ x: 110, y: 20, w: 20, h: 50 });
  });
});
