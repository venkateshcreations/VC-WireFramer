import { describe, expect, it } from 'vitest';
import { createEmptyProject } from '../../src/lib/project';
import {
  alignElements,
  createSymbol,
  deleteElements,
  detachSymbol,
  distributeElements,
  duplicateElements,
  getRootElements,
  getTopLevelIds,
  getTransformIds,
  groupElements,
  recomputeGroupBounds,
  reorderElementTo,
  reorderZ,
  selectionBounds,
  ungroupElements
} from '../../src/lib/operations';
import { element, group, makeBoard, typed } from './helpers';

const rootOrder = (board: ReturnType<typeof makeBoard>) => getRootElements(board).map((el) => el.id);

describe('layer and selection operations', () => {
  it('resolves top-level ids and descendants for transforms', () => {
    const board = makeBoard([
      element('a', 0, 0),
      group('g', 0, 0, 100, 100, ['c']),
      element('c', 10, 10, 50, 50, { parentId: 'g' })
    ]);
    expect(getTopLevelIds(board, ['g', 'c', 'a'])).toEqual(['g', 'a']);
    expect(getTransformIds(board, ['g', 'c', 'a'])).toEqual(['g', 'c', 'a']);
    expect(selectionBounds(board, ['g', 'c'])).toEqual({ x: 0, y: 0, w: 100, h: 100 });
  });

  it('recomputes group bounds from children', () => {
    const board = makeBoard([
      group('g', 0, 0, 5, 5, ['c', 'd']),
      element('c', 10, 20, 100, 50, { parentId: 'g' }),
      element('d', 110, 70, 100, 50, { parentId: 'g' })
    ]);
    const updated = recomputeGroupBounds(board);
    expect(updated.elements.find((el) => el.id === 'g')).toMatchObject({ x: 10, y: 20, w: 200, h: 100 });
  });

  it('deletes descendants together with a group', () => {
    const board = makeBoard([
      element('a', 0, 0),
      group('g', 0, 0, 100, 100, ['c']),
      element('c', 10, 10, 50, 50, { parentId: 'g' })
    ]);
    expect(deleteElements(board, ['g']).elements.map((el) => el.id)).toEqual(['a']);
  });

  it('groups and ungroups elements while preserving ids and order', () => {
    const board = makeBoard([
      element('a', 10, 10, 100, 50),
      element('b', 200, 10, 50, 50)
    ]);
    const grouped = groupElements(board, ['a', 'b']);
    expect(grouped.groupId).toBeTruthy();
    const groupEl = grouped.board.elements.find((el) => el.id === grouped.groupId);
    expect(groupEl).toMatchObject({ x: 10, y: 10, w: 240, h: 50, type: 'group' });
    expect(grouped.board.elements.find((el) => el.id === 'a')?.parentId).toBe(grouped.groupId);
    expect(rootOrder(grouped.board)).toContain(grouped.groupId);

    const ungrouped = ungroupElements(grouped.board, [grouped.groupId!]);
    expect(ungrouped.selection).toEqual(['a', 'b']);
    expect(ungrouped.board.elements.some((el) => el.id === grouped.groupId)).toBe(false);
    expect(ungrouped.board.elements.find((el) => el.id === 'a')?.parentId).toBeNull();
  });
});

describe('duplication and ordering', () => {
  it('duplicates a subtree with new ids and a small offset', () => {
    const board = makeBoard([element('a', 10, 10), element('b', 100, 10)]);
    const result = duplicateElements(board, ['a']);
    const clone = result.board.elements.find((el) => el.id === result.selection[0]);
    expect(result.selection).toHaveLength(1);
    expect(result.board.elements).toHaveLength(3);
    expect(clone).toMatchObject({ x: 26, y: 26 });
    expect(new Set(result.board.elements.map((el) => el.id)).size).toBe(3);
  });

  it('reorders roots with all z-order actions', () => {
    const board = makeBoard([element('a', 0, 0), element('b', 100, 0), element('c', 200, 0)]);
    expect(rootOrder(reorderZ(board, ['a'], 'front'))).toEqual(['b', 'c', 'a']);
    expect(rootOrder(reorderZ(board, ['c'], 'back'))).toEqual(['c', 'a', 'b']);
    expect(rootOrder(reorderZ(board, ['a'], 'forward'))).toEqual(['b', 'a', 'c']);
    expect(rootOrder(reorderZ(board, ['c'], 'backward'))).toEqual(['a', 'c', 'b']);
  });

  it('moves a child out of a group without duplicating its entry', () => {
    const board = makeBoard([
      group('g', 0, 0, 100, 100, ['c']),
      element('c', 10, 10, 50, 50, { parentId: 'g' }),
      element('a', 200, 200, 50, 50)
    ]);
    const moved = reorderElementTo(board, 'c', null, 1);
    expect(moved.elements.filter((el) => el.id === 'c')).toHaveLength(1);
    expect(moved.elements.find((el) => el.id === 'c')?.parentId).toBeNull();
    expect(rootOrder(moved)).toEqual(['g', 'c', 'a']);
  });

  it('moves an element into a group', () => {
    const board = makeBoard([
      group('g', 0, 0, 100, 100, ['c']),
      element('c', 10, 10, 50, 50, { parentId: 'g' }),
      element('a', 200, 200, 50, 50)
    ]);
    const moved = reorderElementTo(board, 'a', 'g', 0);
    const groupEl = moved.elements.find((el) => el.id === 'g');
    expect(groupEl?.props.childIds).toEqual(['a', 'c']);
    expect(moved.elements.find((el) => el.id === 'a')?.parentId).toBe('g');
    expect(rootOrder(moved)).toEqual(['g']);
  });
});

describe('alignment and distribution', () => {
  it('aligns elements to the left edge of their combined bounds', () => {
    const board = makeBoard([element('a', 0, 0), element('b', 200, 100, 50, 50)]);
    const aligned = alignElements(board, ['a', 'b'], 'left');
    expect(aligned.elements.find((el) => el.id === 'b')?.x).toBe(0);
  });

  it('distributes three elements evenly by their outer span', () => {
    const board = makeBoard([
      element('a', 0, 0, 50, 50),
      element('b', 100, 0, 50, 50),
      element('c', 300, 0, 50, 50)
    ]);
    const distributed = distributeElements(board, ['a', 'b', 'c'], 'horizontal');
    expect(distributed.elements.find((el) => el.id === 'a')?.x).toBe(0);
    expect(distributed.elements.find((el) => el.id === 'b')?.x).toBeCloseTo(150);
    expect(distributed.elements.find((el) => el.id === 'c')?.x).toBe(300);
  });
});

describe('symbols', () => {
  it('creates a hidden source board and an instance, then detaches the instance', () => {
    const project = createEmptyProject('Symbols');
    const board = project.boards[0];
    board.elements = [element('a', 10, 20, 100, 50), element('b', 110, 20, 100, 50)];
    const created = createSymbol(project, board.id, ['a', 'b'], 'Card');
    expect(created.symbolId).toBeTruthy();
    expect(created.instanceId).toBeTruthy();
    const source = created.project.boards.find((item) => item.symbolId === created.symbolId);
    expect(source).toMatchObject({ hidden: true, width: 200, height: 50 });
    expect(source?.elements).toHaveLength(2);
    const instance = created.project.boards[0].elements.find((el) => el.id === created.instanceId);
    expect(instance).toMatchObject({ type: 'symbol', x: 10, y: 20, w: 200, h: 50 });

    const detached = detachSymbol(created.project, board.id, created.instanceId!);
    expect(detached.selection).toHaveLength(2);
    expect(detached.project.boards[0].elements.some((el) => el.id === created.instanceId)).toBe(false);
    expect(detached.project.boards[0].elements.map((el) => el.type)).toEqual(
      expect.arrayContaining(['rectangle', 'rectangle'])
    );
  });

  it('treats a group as a single top-level transformation target', () => {
    const board = makeBoard([
      group('g', 0, 0, 100, 100, ['c']),
      typed('button', 'c', 10, 10, 50, 50, { parentId: 'g' })
    ]);
    expect(getTransformIds(board, ['c'])).toEqual(['c']);
    expect(getTransformIds(board, ['g'])).toEqual(['g', 'c']);
  });
});
