import { describe, expect, it } from 'vitest';
import { createBoard, createEmptyProject, deserializeProject, missingAssetIds, nextBoardName, sanitizeFileName, serializeProject, visibleBoards } from '../../src/lib/project';
import { element } from './helpers';

describe('project serialization', () => {
  it('creates a complete empty project by default', () => {
    const project = createEmptyProject('Demo');
    expect(project.format).toBe('vc-wireframer');
    expect(project.version).toBe(1);
    expect(project.name).toBe('Demo');
    expect(project.boards).toHaveLength(1);
    expect(project.startBoardId).toBe(project.boards[0].id);
  });

  it('round-trips a serialized project', () => {
    const project = createEmptyProject('Roundtrip');
    project.boards[0].elements.push(element('one', 10, 20));
    const restored = deserializeProject(serializeProject(project));
    expect(restored.id).toBe(project.id);
    expect(restored.boards[0].elements).toEqual(project.boards[0].elements);
  });

  it('rejects invalid JSON, newer formats, and empty board lists', () => {
    expect(() => deserializeProject('{')).toThrow('not valid JSON');
    const newer = JSON.parse(serializeProject(createEmptyProject()));
    newer.version = 2;
    expect(() => deserializeProject(JSON.stringify(newer))).toThrow('newer version');
    const empty = JSON.parse(serializeProject(createEmptyProject()));
    empty.boards = [];
    expect(() => deserializeProject(JSON.stringify(empty))).toThrow('no boards');
  });

  it('deduplicates element ids and repairs dangling parents and group children', () => {
    const groupId = 'group-1';
    const raw = JSON.parse(serializeProject(createEmptyProject()));
    raw.boards[0].elements = [
      { id: 'same', type: 'rectangle', parentId: 'missing', x: 0, y: 0, w: 10, h: 10 },
      { id: 'same', type: 'rectangle', x: 20, y: 20, w: 10, h: 10 },
      { id: groupId, type: 'group', x: 0, y: 0, w: 100, h: 100, props: { childIds: ['child'] } },
      { id: 'child', type: 'button', x: 5, y: 5, w: 20, h: 20 }
    ];
    const restored = deserializeProject(JSON.stringify(raw));
    const ids = restored.boards[0].elements.map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(restored.boards[0].elements[0].parentId).toBeNull();
    expect(restored.boards[0].elements.find((el) => el.id === 'child')?.parentId).toBe(groupId);
  });

  it('sanitizes file names and ignores invalid assets', () => {
    expect(sanitizeFileName('  My: Project / One?  ')).toBe('My_ Project _ One_');
    expect(sanitizeFileName('   ')).toBe('Untitled Project');
    const raw = JSON.parse(serializeProject(createEmptyProject()));
    raw.assets = [
      { id: 'bad', dataUrl: 'https://example.com/a.png', name: 'bad', width: 1, height: 1 },
      { id: 'good', dataUrl: 'data:image/png;base64,AAAA', name: 'good', width: 2, height: 2 }
    ];
    const restored = deserializeProject(JSON.stringify(raw));
    expect(restored.assets.map((asset) => asset.id)).toEqual(['good']);
  });
});

describe('project helpers', () => {
  it('computes visible boards and next board names', () => {
    const project = createEmptyProject();
    const hidden = createBoard('Symbol Source', { hidden: true });
    const second = createBoard('Screen 2');
    const withBoards = { ...project, boards: [...project.boards, hidden, second] };
    expect(visibleBoards(withBoards).map((board) => board.name)).toEqual(['Screen 1', 'Screen 2']);
    expect(nextBoardName(withBoards)).toBe('Screen 3');
  });

  it('reports image assets referenced by elements but missing from the project', () => {
    const project = createEmptyProject();
    project.boards[0].elements.push(
      element('image', 0, 0, 100, 100, { type: 'image', props: { assetId: 'missing' } })
    );
    expect(missingAssetIds(project)).toEqual(['missing']);
    project.assets.push({
      id: 'missing',
      name: 'image',
      mime: 'image/png',
      dataUrl: 'data:image/png;base64,AAAA',
      width: 1,
      height: 1,
      createdAt: new Date().toISOString()
    });
    expect(missingAssetIds(project)).toEqual([]);
  });
});
