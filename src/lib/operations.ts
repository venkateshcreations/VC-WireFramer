import { MIN_ELEMENT_SIZE } from '../constants';
import type { Board, ElementLink, Project, Rect, SymbolDef, WFElement } from '../types';
import { boundsOfRects, centerOf, elementBounds, rectsIntersect } from './geometry';
import { uid } from './id';
import { createBoard } from './project';

export function getElementMap(board: Board): Map<string, WFElement> {
  return new Map(board.elements.map((el) => [el.id, el]));
}

export function getRootElements(board: Board): WFElement[] {
  return board.elements.filter((el) => !el.parentId);
}

export function getChildren(board: Board, el: WFElement): WFElement[] {
  if (el.type !== 'group') return [];
  const childIds = Array.isArray(el.props.childIds) ? (el.props.childIds as string[]) : [];
  const map = getElementMap(board);
  return childIds.map((id) => map.get(id)).filter((child): child is WFElement => Boolean(child));
}

export function getChildIds(el: WFElement): string[] {
  return el.type === 'group' && Array.isArray(el.props.childIds) ? (el.props.childIds as string[]) : [];
}

export function getDescendantIds(board: Board, id: string): string[] {
  const map = getElementMap(board);
  const result: string[] = [];
  const walk = (elementId: string) => {
    const el = map.get(elementId);
    if (!el) return;
    for (const childId of getChildIds(el)) {
      result.push(childId);
      walk(childId);
    }
  };
  walk(id);
  return result;
}

export function getAncestorIds(board: Board, id: string): string[] {
  const map = getElementMap(board);
  const result: string[] = [];
  let current = map.get(id);
  let guard = 0;
  while (current && current.parentId && guard < 50) {
    result.push(current.parentId);
    current = map.get(current.parentId);
    guard += 1;
  }
  return result;
}

export function getTopLevelIds(board: Board, ids: string[]): string[] {
  const set = new Set(ids);
  return ids.filter((id) => {
    const ancestors = getAncestorIds(board, id);
    return !ancestors.some((ancestor) => set.has(ancestor));
  });
}

export function getTransformIds(board: Board, ids: string[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const id of getTopLevelIds(board, ids)) {
    if (!seen.has(id)) {
      result.push(id);
      seen.add(id);
    }
    for (const childId of getDescendantIds(board, id)) {
      if (!seen.has(childId)) {
        result.push(childId);
        seen.add(childId);
      }
    }
  }
  return result;
}

export function selectionBounds(board: Board, ids: string[]): Rect | null {
  const map = getElementMap(board);
  const rects: Rect[] = [];
  for (const id of getTopLevelIds(board, ids)) {
    const el = map.get(id);
    if (el) rects.push(elementBounds(el));
  }
  return boundsOfRects(rects);
}

export function findElementAt(board: Board, x: number, y: number): WFElement | null {
  const roots = getRootElements(board);
  for (let i = roots.length - 1; i >= 0; i -= 1) {
    const el = roots[i];
    if (el.hidden) continue;
    const center = { x: el.x + el.w / 2, y: el.y + el.h / 2 };
    const rad = (-el.rotation * Math.PI) / 180;
    const dx = x - center.x;
    const dy = y - center.y;
    const localX = center.x + dx * Math.cos(rad) - dy * Math.sin(rad);
    const localY = center.y + dx * Math.sin(rad) + dy * Math.cos(rad);
    if (localX >= el.x && localX <= el.x + el.w && localY >= el.y && localY <= el.y + el.h) {
      return el;
    }
  }
  return null;
}

export function marqueeSelection(board: Board, rect: Rect): string[] {
  return getRootElements(board)
    .filter((el) => !el.hidden && !el.locked && rectsIntersect(rect, elementBounds(el)))
    .map((el) => el.id);
}

export function recomputeGroupBounds(board: Board): Board {
  const map = getElementMap(board);
  let changed = false;
  const groups = board.elements.filter((el) => el.type === 'group');
  for (const group of groups) {
    const children = getChildIds(group)
      .map((id) => map.get(id))
      .filter((child): child is WFElement => Boolean(child));
    if (!children.length) continue;
    const bounds = boundsOfRects(children.map(elementBounds));
    if (!bounds) continue;
    if (
      group.x !== bounds.x ||
      group.y !== bounds.y ||
      group.w !== bounds.w ||
      group.h !== bounds.h
    ) {
      map.set(group.id, { ...group, x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h });
      changed = true;
    }
  }
  if (!changed) return board;
  return { ...board, elements: board.elements.map((el) => map.get(el.id) ?? el) };
}

function setRootOrder(board: Board, orderedRootIds: string[]): Board {
  const map = getElementMap(board);
  const roots = orderedRootIds.map((id) => map.get(id)).filter((el): el is WFElement => Boolean(el));
  const nonRoots = board.elements.filter((el) => el.parentId);
  const rest = board.elements.filter((el) => !el.parentId && !orderedRootIds.includes(el.id));
  return { ...board, elements: [...roots, ...rest, ...nonRoots] };
}

export function updateElement(board: Board, id: string, patch: Partial<WFElement>): Board {
  return {
    ...board,
    elements: board.elements.map((el) =>
      el.id === id ? { ...el, ...patch, props: patch.props ? { ...patch.props } : el.props } : el
    )
  };
}

export function updateElements(board: Board, updates: Map<string, Partial<WFElement>>): Board {
  if (!updates.size) return board;
  return {
    ...board,
    elements: board.elements.map((el) => {
      const patch = updates.get(el.id);
      return patch ? { ...el, ...patch } : el;
    })
  };
}

export function addElement(board: Board, el: WFElement): Board {
  return { ...board, elements: [...board.elements, el] };
}

export function deleteElements(board: Board, ids: string[]): Board {
  const remove = new Set<string>();
  for (const id of ids) {
    remove.add(id);
    for (const childId of getDescendantIds(board, id)) remove.add(childId);
  }
  const remaining = board.elements.filter((el) => !remove.has(el.id));
  const map = new Map(remaining.map((el) => [el.id, el]));
  const cleaned = remaining.map((el) => {
    if (el.parentId && !map.has(el.parentId)) return { ...el, parentId: null };
    if (el.type === 'group') {
      const validChildren = getChildIds(el).filter((childId) => map.has(childId));
      if (validChildren.length !== getChildIds(el).length) {
        return { ...el, props: { ...el.props, childIds: validChildren } };
      }
    }
    return el;
  });
  return recomputeGroupBounds({ ...board, elements: cleaned });
}

export function translateElements(board: Board, ids: string[], dx: number, dy: number): Board {
  if ((!dx && !dy) || !ids.length) return board;
  const targets = new Set(getTransformIds(board, ids));
  const next = {
    ...board,
    elements: board.elements.map((el) =>
      targets.has(el.id) ? { ...el, x: el.x + dx, y: el.y + dy } : el
    )
  };
  return recomputeGroupBounds(next);
}

export function positionElementsFrom(
  current: Board,
  before: Board,
  ids: string[],
  dx: number,
  dy: number
): Board {
  const targets = new Set(getTransformIds(before, ids));
  const beforeMap = new Map(before.elements.map((el) => [el.id, el]));
  const next = {
    ...current,
    elements: current.elements.map((el) => {
      if (!targets.has(el.id)) return el;
      const original = beforeMap.get(el.id);
      return original ? { ...el, x: original.x + dx, y: original.y + dy } : el;
    })
  };
  return recomputeGroupBounds(next);
}

export function scaleElements(
  board: Board,
  before: Board,
  ids: string[],
  source: Rect,
  dest: Rect
): Board {
  if (source.w <= 0 || source.h <= 0) return board;
  const sx = dest.w / source.w;
  const sy = dest.h / source.h;
  const targets = new Set(getTransformIds(before, ids));
  const beforeMap = new Map(before.elements.map((el) => [el.id, el]));
  const next = {
    ...board,
    elements: board.elements.map((el) => {
      if (!targets.has(el.id)) return el;
      const original = beforeMap.get(el.id);
      if (!original) return el;
      const x = dest.x + (original.x - source.x) * sx;
      const y = dest.y + (original.y - source.y) * sy;
      let w = Math.max(MIN_ELEMENT_SIZE, original.w * sx);
      let h = Math.max(MIN_ELEMENT_SIZE, original.h * sy);
      if (el.type === 'hline') h = original.h;
      if (el.type === 'vline') w = original.w;
      return { ...el, x, y, w, h };
    })
  };
  return recomputeGroupBounds(next);
}

export type AlignMode = 'left' | 'hcenter' | 'right' | 'top' | 'vmiddle' | 'bottom';

export function alignElements(
  board: Board,
  ids: string[],
  mode: AlignMode,
  reference?: Rect | null
): Board {
  const topLevel = getTopLevelIds(board, ids);
  if (!topLevel.length) return board;
  const map = getElementMap(board);
  const ref = reference ?? selectionBounds(board, ids);
  if (!ref) return board;
  let result = board;
  for (const id of topLevel) {
    const el = map.get(id);
    if (!el) continue;
    let dx = 0;
    let dy = 0;
    switch (mode) {
      case 'left':
        dx = ref.x - el.x;
        break;
      case 'hcenter':
        dx = ref.x + ref.w / 2 - (el.x + el.w / 2);
        break;
      case 'right':
        dx = ref.x + ref.w - (el.x + el.w);
        break;
      case 'top':
        dy = ref.y - el.y;
        break;
      case 'vmiddle':
        dy = ref.y + ref.h / 2 - (el.y + el.h / 2);
        break;
      case 'bottom':
        dy = ref.y + ref.h - (el.y + el.h);
        break;
    }
    if (dx || dy) result = translateElements(result, [id], dx, dy);
  }
  return result;
}

export function distributeElements(board: Board, ids: string[], axis: 'horizontal' | 'vertical'): Board {
  const topLevel = getTopLevelIds(board, ids);
  if (topLevel.length < 3) return board;
  const map = getElementMap(board);
  const items = topLevel
    .map((id) => map.get(id))
    .filter((el): el is WFElement => Boolean(el))
    .map((el) => ({ el, rect: elementBounds(el) }))
    .sort((a, b) => (axis === 'horizontal' ? a.rect.x - b.rect.x : a.rect.y - b.rect.y));
  const first = items[0].rect;
  const last = items[items.length - 1].rect;
  const totalSize = items.reduce((sum, item) => sum + (axis === 'horizontal' ? item.rect.w : item.rect.h), 0);
  const span =
    axis === 'horizontal'
      ? last.x + last.w - first.x
      : last.y + last.h - first.y;
  const gap = (span - totalSize) / (items.length - 1);
  let cursor = axis === 'horizontal' ? first.x : first.y;
  let result = board;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const currentPos = axis === 'horizontal' ? item.rect.x : item.rect.y;
    const delta = cursor - currentPos;
    if (delta) {
      result = translateElements(result, [item.el.id], axis === 'horizontal' ? delta : 0, axis === 'horizontal' ? 0 : delta);
    }
    cursor += (axis === 'horizontal' ? item.rect.w : item.rect.h) + gap;
  }
  return result;
}

export function groupElements(board: Board, ids: string[]): { board: Board; groupId: string | null } {
  const topLevel = getTopLevelIds(board, ids);
  if (!topLevel.length) return { board, groupId: null };
  const map = getElementMap(board);
  const elements = topLevel.map((id) => map.get(id)).filter((el): el is WFElement => Boolean(el));
  const bounds = boundsOfRects(elements.map(elementBounds));
  if (!bounds) return { board, groupId: null };
  const rootOrder = getRootElements(board).map((el) => el.id);
  const firstIndex = Math.min(...elements.map((el) => rootOrder.indexOf(el.id)).filter((i) => i >= 0));
  const group: WFElement = {
    id: uid('group'),
    type: 'group',
    name: 'Group',
    x: bounds.x,
    y: bounds.y,
    w: bounds.w,
    h: bounds.h,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    fill: 'transparent',
    stroke: '#4f7cff',
    strokeWidth: 1,
    radius: 0,
    text: '',
    fontSize: 14,
    fontFamily: 'inherit',
    fontWeight: 400,
    fontStyle: 'normal',
    textColor: '#2b2d33',
    textAlign: 'left',
    lineHeight: 1.32,
    letterSpacing: 0,
    link: null,
    parentId: null,
    props: { childIds: topLevel }
  };
  const nextElements = board.elements.map((el) =>
    topLevel.includes(el.id) ? { ...el, parentId: group.id } : el
  );
  nextElements.push(group);
  const orderedRoots = rootOrder.filter((id) => !topLevel.includes(id));
  const insertAt = Math.max(0, Math.min(orderedRoots.length, firstIndex));
  orderedRoots.splice(insertAt, 0, group.id);
  const rebuilt = setRootOrder({ ...board, elements: nextElements }, orderedRoots);
  return { board: rebuilt, groupId: group.id };
}

export function ungroupElements(board: Board, ids: string[]): { board: Board; selection: string[] } {
  const map = getElementMap(board);
  const groups = ids.map((id) => map.get(id)).filter((el): el is WFElement => el !== undefined && el.type === 'group');
  if (!groups.length) return { board, selection: [] };
  const released: string[] = [];
  let next: Board = { ...board, elements: board.elements.map((el) => ({ ...el })) };
  for (const group of groups) {
    const rootOrder = getRootElements(next).map((el) => el.id);
    const index = rootOrder.indexOf(group.id);
    const childIds = getChildIds(group);
    next = {
      ...next,
      elements: next.elements
        .filter((el) => el.id !== group.id)
        .map((el) => (el.parentId === group.id ? { ...el, parentId: null } : el))
    };
    const remainingRoots = rootOrder.filter((id) => id !== group.id);
    const insertAt = Math.max(0, index);
    remainingRoots.splice(insertAt, 0, ...childIds);
    next = setRootOrder(next, remainingRoots);
    released.push(...childIds);
  }
  return { board: recomputeGroupBounds(next), selection: released };
}

interface ClonedSubtree {
  elements: WFElement[];
  rootId: string;
}

function cloneSubtree(board: Board, rootId: string, offsetX: number, offsetY: number): ClonedSubtree | null {
  const map = getElementMap(board);
  const root = map.get(rootId);
  if (!root) return null;
  const idMap = new Map<string, string>();
  const collect = (id: string) => {
    const el = map.get(id);
    if (!el) return;
    idMap.set(id, uid('el'));
    for (const childId of getChildIds(el)) collect(childId);
  };
  collect(rootId);
  const cloned: WFElement[] = [];
  for (const [originalId, newId] of idMap) {
    const original = map.get(originalId);
    if (!original) continue;
    const isRoot = originalId === rootId;
    cloned.push({
      ...original,
      id: newId,
      x: original.x + (isRoot ? 0 : offsetX),
      y: original.y + (isRoot ? 0 : offsetY),
      parentId: original.parentId ? idMap.get(original.parentId) ?? null : null,
      props: {
        ...original.props,
        ...(original.type === 'group'
          ? {
              childIds: getChildIds(original)
                .map((childId) => idMap.get(childId))
                .filter((value): value is string => Boolean(value))
            }
          : {})
      },
      link: original.link ? { ...original.link } : null
    });
  }
  const rootClone = cloned.find((el) => el.id === idMap.get(rootId));
  if (rootClone) {
    const childIds = cloned.filter((el) => el.parentId === rootClone.id).map((el) => el.id);
    void childIds;
    rootClone.x = root.x + offsetX;
    rootClone.y = root.y + offsetY;
  }
  return { elements: cloned, rootId: idMap.get(rootId) ?? '' };
}

export function duplicateElements(board: Board, ids: string[]): { board: Board; selection: string[] } {
  const topLevel = getTopLevelIds(board, ids);
  if (!topLevel.length) return { board, selection: [] };
  let next = board;
  const newRoots: string[] = [];
  const allClones: WFElement[] = [];
  for (const id of topLevel) {
    const clone = cloneSubtree(board, id, 16, 16);
    if (!clone) continue;
    allClones.push(...clone.elements);
    newRoots.push(clone.rootId);
  }
  if (!allClones.length) return { board, selection: [] };
  next = { ...next, elements: [...next.elements, ...allClones] };
  return { board: recomputeGroupBounds(next), selection: newRoots };
}

export type ZOrderAction = 'front' | 'back' | 'forward' | 'backward';

export function reorderZ(board: Board, ids: string[], action: ZOrderAction): Board {
  if (!ids.length) return board;
  const map = getElementMap(board);
  let next = board;
  const byParent = new Map<string, string[]>();
  for (const id of ids) {
    const el = map.get(id);
    if (!el) continue;
    const key = el.parentId ?? '';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key)?.push(id);
  }

  for (const [parentId, selected] of byParent) {
    const selectedSet = new Set(selected);
    let siblings: string[];
    if (parentId) {
      const parent = map.get(parentId);
      if (!parent) continue;
      siblings = getChildIds(parent);
    } else {
      siblings = getRootElements(next).map((el) => el.id);
    }
    const ordered = [...siblings];
    if (action === 'front') {
      const keep = ordered.filter((id) => !selectedSet.has(id));
      const move = ordered.filter((id) => selectedSet.has(id));
      ordered.splice(0, ordered.length, ...keep, ...move);
    } else if (action === 'back') {
      const keep = ordered.filter((id) => !selectedSet.has(id));
      const move = ordered.filter((id) => selectedSet.has(id));
      ordered.splice(0, ordered.length, ...move, ...keep);
    } else if (action === 'forward') {
      for (let i = ordered.length - 2; i >= 0; i -= 1) {
        if (selectedSet.has(ordered[i]) && !selectedSet.has(ordered[i + 1])) {
          [ordered[i], ordered[i + 1]] = [ordered[i + 1], ordered[i]];
        }
      }
    } else {
      for (let i = 1; i < ordered.length; i += 1) {
        if (selectedSet.has(ordered[i]) && !selectedSet.has(ordered[i - 1])) {
          [ordered[i], ordered[i - 1]] = [ordered[i - 1], ordered[i]];
        }
      }
    }
    if (parentId) {
      const parent = next.elements.find((el) => el.id === parentId);
      if (parent) {
        next = updateElement(next, parentId, { props: { ...parent.props, childIds: ordered } });
      }
    } else {
      next = setRootOrder(next, ordered);
    }
  }
  return next;
}

export function reorderElementTo(
  board: Board,
  elementId: string,
  targetParentId: string | null,
  targetIndex: number
): Board {
  const map = getElementMap(board);
  const el = map.get(elementId);
  if (!el) return board;
  if (targetParentId === elementId) return board;
  if (targetParentId && getAncestorIds(board, targetParentId).includes(elementId)) return board;
  const oldParentId = el.parentId ?? null;
  let rootOrder = getRootElements(board).map((item) => item.id);
  if (oldParentId) {
    const oldParent = map.get(oldParentId);
    if (oldParent) {
      const childIds = getChildIds(oldParent).filter((id) => id !== elementId);
      board = updateElement(board, oldParentId, { props: { ...oldParent.props, childIds } });
    }
  } else {
    rootOrder = rootOrder.filter((id) => id !== elementId);
  }
  if (targetParentId) {
    const targetParent = board.elements.find((item) => item.id === targetParentId);
    if (!targetParent || targetParent.type !== 'group') return board;
    const childIds = getChildIds(targetParent).filter((id) => id !== elementId);
    const insertAt = Math.max(0, Math.min(childIds.length, targetIndex));
    childIds.splice(insertAt, 0, elementId);
    board = updateElement(board, targetParentId, { props: { ...targetParent.props, childIds } });
    board = updateElement(board, elementId, { parentId: targetParentId });
  } else {
    const insertAt = Math.max(0, Math.min(rootOrder.length, targetIndex));
    rootOrder.splice(insertAt, 0, elementId);
    board = updateElement(board, elementId, { parentId: null });
    board = setRootOrder(board, rootOrder);
  }
  return recomputeGroupBounds(board);
}

export function getLayerTree(board: Board): { element: WFElement; children: ReturnType<typeof getLayerTree> }[] {
  const map = getElementMap(board);
  const build = (el: WFElement): { element: WFElement; children: ReturnType<typeof getLayerTree> } => {
    const children = getChildIds(el)
      .map((id) => map.get(id))
      .filter((child): child is WFElement => Boolean(child))
      .reverse()
      .map(build);
    return { element: el, children };
  };
  return getRootElements(board).slice().reverse().map(build);
}

export function addBoard(project: Project, board: Board): Project {
  return { ...project, boards: [...project.boards, board] };
}

export function duplicateBoard(project: Project, boardId: string): { project: Project; boardId: string | null } {
  const source = project.boards.find((board) => board.id === boardId);
  if (!source) return { project, boardId: null };
  const clone = cloneSubtreeBoard(source);
  const name = uniqueBoardName(project, `${source.name} Copy`);
  clone.name = name;
  const index = project.boards.findIndex((b) => b.id === boardId);
  const boards = [...project.boards];
  boards.splice(index + 1, 0, clone);
  return { project: { ...project, boards }, boardId: clone.id };
}

function cloneSubtreeBoard(source: Board): Board {
  const idMap = new Map<string, string>();
  for (const el of source.elements) idMap.set(el.id, uid('el'));
  const elements = source.elements.map((el) => ({
    ...el,
    id: idMap.get(el.id) ?? uid('el'),
    parentId: el.parentId ? idMap.get(el.parentId) ?? null : null,
    props: {
      ...el.props,
      ...(el.type === 'group'
        ? {
            childIds: getChildIds(el)
              .map((id) => idMap.get(id))
              .filter((id): id is string => Boolean(id))
          }
        : {})
    },
    link: el.link ? { ...el.link } : null
  }));
  return {
    ...source,
    id: uid('board'),
    name: source.name,
    elements,
    hidden: source.hidden,
    symbolId: undefined
  };
}

function uniqueBoardName(project: Project, base: string): string {
  const names = new Set(project.boards.map((b) => b.name));
  if (!names.has(base)) return base;
  let i = 2;
  while (names.has(`${base} ${i}`)) i += 1;
  return `${base} ${i}`;
}

export function deleteBoard(project: Project, boardId: string): Project {
  const board = project.boards.find((b) => b.id === boardId);
  if (!board || board.hidden) return project;
  const remaining = project.boards.filter((b) => b.id !== boardId);
  if (!remaining.some((b) => !b.hidden)) return project;
  const symbols = project.symbols.filter((symbol) => symbol.boardId !== boardId);
  const symbolIds = new Set(symbols.map((symbol) => symbol.id));
  const boards = remaining.map((b) => ({
    ...b,
    elements: b.elements
      .filter((el) => !(el.type === 'symbol' && !symbolIds.has(String(el.props.symbolId ?? ''))))
      .map((el) => (el.link?.kind === 'board' && el.link.target === boardId ? { ...el, link: null } : el))
  }));
  const startBoardId =
    project.startBoardId === boardId
      ? boards.find((b) => !b.hidden)?.id ?? boards[0].id
      : project.startBoardId;
  return { ...project, boards, symbols, startBoardId: boards.some((b) => b.id === startBoardId) ? startBoardId : boards[0].id };
}

export function reorderBoards(project: Project, fromId: string, toId: string): Project {
  const visible = project.boards.filter((b) => !b.hidden);
  const fromIndex = visible.findIndex((b) => b.id === fromId);
  const toIndex = visible.findIndex((b) => b.id === toId);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return project;
  const reordered = [...visible];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);
  const hidden = project.boards.filter((b) => b.hidden);
  return { ...project, boards: [...reordered, ...hidden] };
}

export interface CreateSymbolResult {
  project: Project;
  symbolId: string | null;
  instanceId: string | null;
}

export function createSymbol(
  project: Project,
  boardId: string,
  ids: string[],
  name: string
): CreateSymbolResult {
  const board = project.boards.find((b) => b.id === boardId);
  if (!board) return { project, symbolId: null, instanceId: null };
  const topLevel = getTopLevelIds(board, ids);
  if (!topLevel.length) return { project, symbolId: null, instanceId: null };
  const map = getElementMap(board);
  const selected = topLevel.map((id) => map.get(id)).filter((el): el is WFElement => Boolean(el));
  const bounds = boundsOfRects(selected.map(elementBounds));
  if (!bounds) return { project, symbolId: null, instanceId: null };
  const idMap = new Map<string, string>();
  const collect = (id: string) => {
    const el = map.get(id);
    if (!el) return;
    idMap.set(id, uid('el'));
    for (const childId of getChildIds(el)) collect(childId);
  };
  topLevel.forEach(collect);
  const sourceElements: WFElement[] = [];
  for (const [oldId, newId] of idMap) {
    const original = map.get(oldId);
    if (!original) continue;
    const isRoot = topLevel.includes(oldId);
    sourceElements.push({
      ...original,
      id: newId,
      x: original.x - bounds.x,
      y: original.y - bounds.y,
      parentId: original.parentId ? idMap.get(original.parentId) ?? null : null,
      props: {
        ...original.props,
        ...(original.type === 'group'
          ? {
              childIds: getChildIds(original)
                .map((childId) => idMap.get(childId))
                .filter((value): value is string => Boolean(value))
            }
          : {})
      },
      link: original.link ? { ...original.link } : null
    });
  }
  const symbolId = uid('symbol');
  const sourceBoard = createBoard(`Symbol: ${name}`, {
    width: Math.max(1, bounds.w),
    height: Math.max(1, bounds.h),
    background: 'transparent',
    elements: sourceElements,
    hidden: true,
    symbolId
  });
  const symbol: SymbolDef = {
    id: symbolId,
    name,
    boardId: sourceBoard.id,
    width: Math.max(1, bounds.w),
    height: Math.max(1, bounds.h),
    createdAt: new Date().toISOString()
  };
  const instance: WFElement = {
    id: uid('el'),
    type: 'symbol',
    name,
    x: bounds.x,
    y: bounds.y,
    w: bounds.w,
    h: bounds.h,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    fill: 'transparent',
    stroke: '#4f7cff',
    strokeWidth: 1,
    radius: 0,
    text: '',
    fontSize: 14,
    fontFamily: 'inherit',
    fontWeight: 400,
    fontStyle: 'normal',
    textColor: '#2b2d33',
    textAlign: 'left',
    lineHeight: 1.32,
    letterSpacing: 0,
    link: null,
    parentId: null,
    props: { symbolId }
  };
  let sourceBoardNext = board;
  for (const id of topLevel) {
    sourceBoardNext = deleteElements(sourceBoardNext, [id]);
  }
  sourceBoardNext = recomputeGroupBounds({ ...sourceBoardNext, elements: [...sourceBoardNext.elements, instance] });
  const boards = project.boards.map((b) => {
    if (b.id === boardId) return sourceBoardNext;
    return b;
  });
  return {
    project: {
      ...project,
      boards: [...boards, sourceBoard],
      symbols: [...project.symbols, symbol]
    },
    symbolId,
    instanceId: instance.id
  };
}

export function detachSymbol(
  project: Project,
  boardId: string,
  instanceId: string
): { project: Project; boardId: string; selection: string[] } {
  const board = project.boards.find((b) => b.id === boardId);
  if (!board) return { project, boardId, selection: [] };
  const instance = board.elements.find((el) => el.id === instanceId && el.type === 'symbol');
  if (!instance) return { project, boardId, selection: [] };
  const symbol = project.symbols.find((s) => s.id === String(instance.props.symbolId ?? ''));
  if (!symbol) {
    return { project, boardId, selection: [instanceId] };
  }
  const source = project.boards.find((b) => b.id === symbol.boardId);
  if (!source) return { project, boardId, selection: [instanceId] };
  const sx = instance.w / Math.max(1, symbol.width);
  const sy = instance.h / Math.max(1, symbol.height);
  const idMap = new Map<string, string>();
  for (const el of source.elements) idMap.set(el.id, uid('el'));
  const clones = source.elements.map((el) => ({
    ...el,
    id: idMap.get(el.id) ?? uid('el'),
    x: instance.x + el.x * sx,
    y: instance.y + el.y * sy,
    w: Math.max(MIN_ELEMENT_SIZE, el.w * sx),
    h: Math.max(MIN_ELEMENT_SIZE, el.h * sy),
    parentId: el.parentId ? idMap.get(el.parentId) ?? null : null,
    props: {
      ...el.props,
      ...(el.type === 'group'
        ? {
            childIds: getChildIds(el)
              .map((childId) => idMap.get(childId))
              .filter((value): value is string => Boolean(value))
          }
        : {})
    },
    link: el.link ? { ...el.link } : null
  }));
  const rootIds = clones.filter((el) => !el.parentId).map((el) => el.id);
  const nextBoard: Board = recomputeGroupBounds({
    ...board,
    elements: [...board.elements.filter((el) => el.id !== instanceId), ...clones]
  });
  return {
    project: { ...project, boards: project.boards.map((b) => (b.id === boardId ? nextBoard : b)) },
    boardId,
    selection: rootIds
  };
}

export function renameSymbol(project: Project, symbolId: string, name: string): Project {
  const source = project.boards.find((b) => b.symbolId === symbolId);
  return {
    ...project,
    symbols: project.symbols.map((s) => (s.id === symbolId ? { ...s, name } : s)),
    boards: project.boards.map((b) =>
      b.id === source?.id ? { ...b, name: `Symbol: ${name}` } : b
    )
  };
}

export function deleteSymbol(project: Project, symbolId: string): Project {
  const symbol = project.symbols.find((s) => s.id === symbolId);
  if (!symbol) return project;
  const boards = project.boards
    .filter((b) => b.id !== symbol.boardId)
    .map((b) => ({
      ...b,
      elements: b.elements.filter(
        (el) => !(el.type === 'symbol' && String(el.props.symbolId ?? '') === symbolId)
      )
    }));
  const startBoardId = project.startBoardId === symbol.boardId ? boards.find((b) => !b.hidden)?.id ?? boards[0]?.id ?? '' : project.startBoardId;
  return {
    ...project,
    boards,
    symbols: project.symbols.filter((s) => s.id !== symbolId),
    startBoardId
  };
}

export function duplicateSymbol(project: Project, symbolId: string, name: string): { project: Project; symbolId: string | null } {
  const symbol = project.symbols.find((s) => s.id === symbolId);
  if (!symbol) return { project, symbolId: null };
  const source = project.boards.find((b) => b.id === symbol.boardId);
  if (!source) return { project, symbolId: null };
  const newSymbolId = uid('symbol');
  const newBoard = cloneSubtreeBoard(source);
  newBoard.name = `Symbol: ${name}`;
  newBoard.hidden = true;
  newBoard.symbolId = newSymbolId;
  const newSymbol: SymbolDef = { ...symbol, id: newSymbolId, name, boardId: newBoard.id };
  return {
    project: { ...project, boards: [...project.boards, newBoard], symbols: [...project.symbols, newSymbol] },
    symbolId: newSymbolId
  };
}

export function findLabelForElement(el: WFElement): string {
  return el.name || el.type;
}

export function boardLinkCount(board: Board): number {
  return board.elements.filter((el) => el.link && el.link.target).length;
}

export function linkTargets(project: Project, link: ElementLink): string | null {
  if (link.kind === 'board') {
    return project.boards.some((b) => b.id === link.target) ? link.target : null;
  }
  return link.target;
}

export function replaceAssetInProject(project: Project, oldId: string, newAssetId: string): Project {
  return {
    ...project,
    boards: project.boards.map((board) => ({
      ...board,
      elements: board.elements.map((el) =>
        el.type === 'image' && String(el.props.assetId ?? '') === oldId
          ? { ...el, props: { ...el.props, assetId: newAssetId } }
          : el
      )
    }))
  };
}

export function unusedAssetIds(project: Project): string[] {
  const used = new Set<string>();
  for (const board of project.boards) {
    for (const el of board.elements) {
      if (typeof el.props.assetId === 'string') used.add(el.props.assetId);
    }
  }
  return project.assets.filter((a) => !used.has(a.id)).map((a) => a.id);
}

export function centerOfSelection(board: Board, ids: string[]): { x: number; y: number } | null {
  const bounds = selectionBounds(board, ids);
  return bounds ? centerOf(bounds) : null;
}
