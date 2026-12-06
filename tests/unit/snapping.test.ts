import { describe, expect, it } from 'vitest';
import { computeSnap } from '../../src/lib/snapping';

const options = { gridSize: 8, snapGrid: false, snapObjects: true };

describe('computeSnap', () => {
  it('snaps a moving edge to a nearby object edge and reports a guide', () => {
    const result = computeSnap(
      { x: 100, y: 100, w: 100, h: 50 },
      [{ x: 205, y: 0, w: 100, h: 50 }],
      1,
      options
    );
    expect(result).toEqual({ dx: 5, dy: 0, guides: [{ axis: 'x', value: 205 }] });
  });

  it('snaps centers when they align exactly', () => {
    const result = computeSnap(
      { x: 100, y: 0, w: 50, h: 20 },
      [{ x: 125, y: 100, w: 50, h: 20 }],
      1,
      options
    );
    expect(result.dx).toBe(0);
    expect(result.guides).toContainEqual({ axis: 'x', value: 125 });
  });

  it('snaps to the grid when object snapping is disabled', () => {
    const result = computeSnap(
      { x: 101, y: 103, w: 50, h: 20 },
      [],
      1,
      { gridSize: 8, snapGrid: true, snapObjects: false }
    );
    expect(result).toEqual({ dx: 3, dy: 1, guides: [] });
  });

  it('prefers the closest candidate when object and grid snaps compete', () => {
    const result = computeSnap(
      { x: 101, y: 0, w: 50, h: 20 },
      [{ x: 103, y: 100, w: 50, h: 20 }],
      1,
      { gridSize: 8, snapGrid: true, snapObjects: true }
    );
    expect(result.dx).toBe(2);
    expect(result.guides).toContainEqual({ axis: 'x', value: 103 });
  });

  it('uses a zoom-aware threshold', () => {
    const moving = { x: 100, y: 0, w: 50, h: 20 };
    const others = [{ x: 157, y: 100, w: 50, h: 20 }];
    expect(computeSnap(moving, others, 1, options).dx).toBe(7);
    expect(computeSnap(moving, others, 2, options).dx).toBe(0);
  });

  it('returns no adjustment when nothing is within reach', () => {
    const result = computeSnap(
      { x: 0, y: 0, w: 10, h: 10 },
      [{ x: 1000, y: 1000, w: 10, h: 10 }],
      1,
      { gridSize: 8, snapGrid: false, snapObjects: true }
    );
    expect(result).toEqual({ dx: 0, dy: 0, guides: [] });
  });
});
