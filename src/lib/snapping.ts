import { SNAP_THRESHOLD } from '../constants';
import type { Rect } from '../types';

export interface SnapGuide {
  axis: 'x' | 'y';
  value: number;
}

export interface SnapResult {
  dx: number;
  dy: number;
  guides: SnapGuide[];
}

interface SnapCandidate {
  delta: number;
  distance: number;
  target: number;
}

function closestSnap(values: number[], targets: number[], threshold: number): SnapCandidate | null {
  let best: SnapCandidate | null = null;
  for (const value of values) {
    for (const target of targets) {
      const delta = target - value;
      const distance = Math.abs(delta);
      if (distance <= threshold && (!best || distance < best.distance)) {
        best = { delta, distance, target };
      }
    }
  }
  return best;
}

export function computeSnap(
  moving: Rect,
  others: Rect[],
  zoom: number,
  options: {
    gridSize: number;
    snapGrid: boolean;
    snapObjects: boolean;
  }
): SnapResult {
  const threshold = SNAP_THRESHOLD / Math.max(0.05, zoom);
  const movingX = [moving.x, moving.x + moving.w / 2, moving.x + moving.w];
  const movingY = [moving.y, moving.y + moving.h / 2, moving.y + moving.h];
  const targetX: number[] = [];
  const targetY: number[] = [];
  const objectX: number[] = [];
  const objectY: number[] = [];

  if (options.snapObjects) {
    for (const rect of others) {
      targetX.push(rect.x, rect.x + rect.w / 2, rect.x + rect.w);
      targetY.push(rect.y, rect.y + rect.h / 2, rect.y + rect.h);
      objectX.push(rect.x, rect.x + rect.w / 2, rect.x + rect.w);
      objectY.push(rect.y, rect.y + rect.h / 2, rect.y + rect.h);
    }
  }

  let bestX: SnapCandidate | null = options.snapObjects ? closestSnap(movingX, objectX, threshold) : null;
  let bestY: SnapCandidate | null = options.snapObjects ? closestSnap(movingY, objectY, threshold) : null;
  const grid = Math.max(1, options.gridSize);
  let gridX: SnapCandidate | null = null;
  let gridY: SnapCandidate | null = null;
  if (options.snapGrid) {
    const snappedX = Math.round(moving.x / grid) * grid;
    const snappedY = Math.round(moving.y / grid) * grid;
    gridX = { delta: snappedX - moving.x, distance: Math.abs(snappedX - moving.x), target: snappedX };
    gridY = { delta: snappedY - moving.y, distance: Math.abs(snappedY - moving.y), target: snappedY };
    if (gridX.distance > threshold) gridX = null;
    if (gridY.distance > threshold) gridY = null;
  }

  const x = bestX && gridX ? (bestX.distance <= gridX.distance ? bestX : gridX) : bestX ?? gridX;
  const y = bestY && gridY ? (bestY.distance <= gridY.distance ? bestY : gridY) : bestY ?? gridY;

  const guides: SnapGuide[] = [];
  if (bestX && x === bestX) guides.push({ axis: 'x', value: bestX.target });
  if (bestY && y === bestY) guides.push({ axis: 'y', value: bestY.target });

  void targetX;
  void targetY;
  return { dx: x?.delta ?? 0, dy: y?.delta ?? 0, guides };
}
