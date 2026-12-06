import { DEFAULT_FILL, DEFAULT_STROKE, FONT_WIRE, INK } from '../constants';
import type { ElementType, WFElement } from '../types';
import { uid } from './id';

export const ELEMENT_BASE_DEFAULTS = {
  rotation: 0,
  opacity: 1,
  locked: false,
  hidden: false,
  fill: DEFAULT_FILL,
  stroke: DEFAULT_STROKE,
  strokeWidth: 1.5,
  radius: 4,
  text: '',
  fontSize: 14,
  fontFamily: FONT_WIRE,
  fontWeight: 400,
  fontStyle: 'normal' as const,
  textColor: INK,
  textAlign: 'left' as const,
  lineHeight: 1.32,
  letterSpacing: 0,
  link: null,
  parentId: null
};

export function createBaseElement(
  type: ElementType,
  x: number,
  y: number,
  overrides: Partial<WFElement> = {}
): WFElement {
  return {
    id: uid('el'),
    type,
    name: overrides.name ?? type,
    x,
    y,
    w: 160,
    h: 40,
    ...ELEMENT_BASE_DEFAULTS,
    ...overrides,
    props: { ...(overrides.props ?? {}) }
  };
}

export function cloneElements(elements: WFElement[], offsetX = 16, offsetY = 16): WFElement[] {
  return elements.map((el) => ({
    ...el,
    id: uid('el'),
    x: el.x + offsetX,
    y: el.y + offsetY,
    props: { ...el.props },
    link: el.link ? { ...el.link } : null
  }));
}

export function isContainerElement(el: WFElement): boolean {
  return el.type === 'group' || el.type === 'symbol';
}
