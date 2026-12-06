import type { Point, Rect, WFElement } from '../types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round(value: number, precision = 2): number {
  const f = 10 ** precision;
  return Math.round(value * f) / f;
}

export function pointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.y >= rect.y &&
    point.x <= rect.x + rect.w &&
    point.y <= rect.y + rect.h
  );
}

export function rotatePoint(point: Point, origin: Point, degrees: number): Point {
  if (!degrees) return point;
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  return { x: origin.x + dx * cos - dy * sin, y: origin.y + dx * sin + dy * cos };
}

export function pointInElement(point: Point, el: WFElement): boolean {
  const center = { x: el.x + el.w / 2, y: el.y + el.h / 2 };
  const local = rotatePoint(point, center, -el.rotation);
  return pointInRect(local, { x: el.x, y: el.y, w: el.w, h: el.h });
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
}

export function rectContainsRect(outer: Rect, inner: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.w <= outer.x + outer.w &&
    inner.y + inner.h <= outer.y + outer.h
  );
}

export function normalizeRect(a: Point, b: Point): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(a.x - b.x),
    h: Math.abs(a.y - b.y)
  };
}

export function boundsOfRects(rects: Rect[]): Rect | null {
  if (!rects.length) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const rect of rects) {
    minX = Math.min(minX, rect.x);
    minY = Math.min(minY, rect.y);
    maxX = Math.max(maxX, rect.x + rect.w);
    maxY = Math.max(maxY, rect.y + rect.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function elementBounds(el: WFElement): Rect {
  return { x: el.x, y: el.y, w: el.w, h: el.h };
}

export function boundsOfElements(elements: WFElement[], ids: string[]): Rect | null {
  const idSet = new Set(ids);
  return boundsOfRects(elements.filter((el) => idSet.has(el.id)).map(elementBounds));
}

export function unionBounds(elements: WFElement[]): Rect | null {
  return boundsOfRects(elements.map(elementBounds));
}

export function centerOf(rect: Rect): Point {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function snapValue(value: number, step: number): number {
  if (step <= 0) return value;
  return Math.round(value / step) * step;
}

export function fitScale(
  viewportWidth: number,
  viewportHeight: number,
  contentWidth: number,
  contentHeight: number,
  padding = 64,
  max = 1.25
): number {
  if (contentWidth <= 0 || contentHeight <= 0) return 1;
  const availableW = Math.max(80, viewportWidth - padding * 2);
  const availableH = Math.max(80, viewportHeight - padding * 2);
  return Math.min(max, availableW / contentWidth, availableH / contentHeight);
}

export const RESIZE_HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;
export type ResizeHandle = (typeof RESIZE_HANDLES)[number];

export function handlePoint(rect: Rect, handle: ResizeHandle): Point {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  switch (handle) {
    case 'nw':
      return { x: rect.x, y: rect.y };
    case 'n':
      return { x: cx, y: rect.y };
    case 'ne':
      return { x: rect.x + rect.w, y: rect.y };
    case 'e':
      return { x: rect.x + rect.w, y: cy };
    case 'se':
      return { x: rect.x + rect.w, y: rect.y + rect.h };
    case 's':
      return { x: cx, y: rect.y + rect.h };
    case 'sw':
      return { x: rect.x, y: rect.y + rect.h };
    case 'w':
      return { x: rect.x, y: cy };
  }
}

export function resizeRect(original: Rect, handle: ResizeHandle, dx: number, dy: number, keepAspect: boolean): Rect {
  let { x, y, w, h } = original;
  const west = handle.includes('w');
  const east = handle.includes('e');
  const north = handle.includes('n');
  const south = handle.includes('s');

  if (east) w = original.w + dx;
  if (south) h = original.h + dy;
  if (west) {
    w = original.w - dx;
    x = original.x + dx;
  }
  if (north) {
    h = original.h - dy;
    y = original.y + dy;
  }

  if (keepAspect && original.w > 0 && original.h > 0) {
    const ratio = original.w / original.h;
    if (east || west) {
      h = w / ratio;
      if (north) y = original.y + original.h - h;
    } else if (south || north) {
      w = h * ratio;
      if (west) x = original.x + original.w - w;
    }
  }

  if (w < 0) {
    w = Math.abs(w);
    x -= w;
  }
  if (h < 0) {
    h = Math.abs(h);
    y -= h;
  }

  return { x, y, w, h };
}
