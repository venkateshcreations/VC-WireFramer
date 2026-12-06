import { createBaseElement } from '../../src/lib/element';
import { createBoard } from '../../src/lib/project';
import type { Board, ElementType, WFElement } from '../../src/types';

export function element(
  id: string,
  x: number,
  y: number,
  w = 100,
  h = 50,
  overrides: Partial<WFElement> = {}
): WFElement {
  return createBaseElement('rectangle', x, y, { id, w, h, ...overrides });
}

export function group(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  childIds: string[],
  overrides: Partial<WFElement> = {}
): WFElement {
  return createBaseElement('group', x, y, {
    id,
    w,
    h,
    props: { childIds },
    ...overrides
  });
}

export function typed(
  type: ElementType,
  id: string,
  x: number,
  y: number,
  w = 100,
  h = 50,
  overrides: Partial<WFElement> = {}
): WFElement {
  return createBaseElement(type, x, y, { id, w, h, ...overrides });
}

export function makeBoard(elements: WFElement[], overrides: Partial<Board> = {}): Board {
  return createBoard('Screen', {
    id: 'board-1',
    width: 1000,
    height: 700,
    elements,
    ...overrides
  });
}
