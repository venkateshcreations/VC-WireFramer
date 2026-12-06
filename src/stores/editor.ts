import { create } from 'zustand';
import { HISTORY_LIMIT } from '../constants';
import type {
  Asset,
  Board,
  ComponentCategory,
  ElementLink,
  ElementType,
  Project,
  WFElement
} from '../types';
import { uid } from '../lib/id';
import {
  addBoard as addBoardToProject,
  addElement as addElementToBoard,
  alignElements,
  deleteBoard as deleteBoardFromProject,
  deleteElements,
  duplicateBoard as duplicateBoardInProject,
  duplicateElements,
  distributeElements,
  getDescendantIds,
  getElementMap,
  getRootElements,
  getTopLevelIds,
  groupElements,
  recomputeGroupBounds,
  reorderBoards as reorderBoardsInProject,
  reorderElementTo,
  translateElements,
  ungroupElements,
  updateElement as updateElementInBoard,
  updateElements as updateElementsInBoard,
  type AlignMode,
  type ZOrderAction,
  reorderZ
} from '../lib/operations';
import {
  createBoard,
  nextBoardName,
  visibleBoards
} from '../lib/project';
import { createComponent } from '../components/wireframe/registry';
import type { ClipboardPayload } from '../lib/clipboard';
import {
  createPrototypeState,
  currentBoardId,
  goBack as prototypeBackState,
  goForward as prototypeForwardState,
  pushPrototypeBoard,
  resolveLink,
  type PrototypeState
} from '../lib/prototype';

export type EditorTool =
  | 'select'
  | 'hand'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'text'
  | 'comment';

export interface EditorSnapshot {
  project: Project;
  boardId: string;
  selection: string[];
}

export interface EditorStore {
  project: Project;
  boardId: string;
  selection: string[];
  tool: EditorTool;
  editingId: string | null;
  dirty: boolean;
  filePath: string | null;
  clipboard: ClipboardPayload | null;
  history: EditorSnapshot[];
  future: EditorSnapshot[];
  pending: EditorSnapshot | null;
  prototypeActive: boolean;
  prototype: PrototypeState;
  prototypeOriginBoardId: string;
  libraryCategory: ComponentCategory | 'All';
  librarySearch: string;

  currentBoard: () => Board | null;
  selectedElements: () => WFElement[];

  loadProject: (project: Project, filePath?: string | null) => void;
  newProject: (project: Project) => void;
  renameProject: (name: string) => void;
  markSaved: (filePath: string) => void;
  touch: () => void;

  setBoard: (boardId: string) => void;
  setSelection: (ids: string[], additive?: boolean) => void;
  selectAll: () => void;
  clearSelection: () => void;
  setTool: (tool: EditorTool) => void;
  setEditing: (id: string | null) => void;
  setLibraryCategory: (category: ComponentCategory | 'All') => void;
  setLibrarySearch: (query: string) => void;

  beginEdit: () => void;
  endEdit: () => void;
  cancelEdit: () => void;
  setBoardLive: (board: Board) => void;
  commitBoard: (board: Board, selection?: string[]) => void;
  applyProject: (project: Project, boardId?: string, selection?: string[]) => void;

  addElement: (type: ElementType | string, x: number, y: number, overrides?: Partial<WFElement>) => string | null;
  addElements: (elements: WFElement[], selection?: string[]) => void;
  updateElement: (id: string, patch: Partial<WFElement>, push?: boolean) => void;
  updateSelection: (patch: Partial<WFElement>) => void;
  deleteSelection: () => void;
  duplicateSelection: () => void;
  nudgeSelection: (dx: number, dy: number) => void;

  copySelection: () => ClipboardPayload | null;
  cutSelection: () => ClipboardPayload | null;
  paste: (payload?: ClipboardPayload | null, at?: { x: number; y: number } | null) => string[];
  setClipboard: (payload: ClipboardPayload | null) => void;

  groupSelection: () => void;
  ungroupSelection: () => void;
  alignSelection: (mode: AlignMode) => void;
  distributeSelection: (axis: 'horizontal' | 'vertical') => void;
  orderSelection: (action: ZOrderAction) => void;
  toggleLockSelection: () => void;
  toggleHiddenSelection: () => void;
  moveLayer: (elementId: string, parentId: string | null, index: number) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  updateBoard: (patch: Partial<Board>) => void;
  addBoard: (name?: string) => string | null;
  duplicateBoard: (boardId: string) => void;
  deleteBoard: (boardId: string) => void;
  reorderBoards: (fromId: string, toId: string) => void;
  setStartBoard: (boardId: string) => void;

  addAsset: (asset: Asset) => void;
  removeAsset: (assetId: string) => void;
  setElementLink: (elementId: string, link: ElementLink | null) => void;

  startPrototype: (boardId?: string) => void;
  stopPrototype: () => void;
  prototypeGoTo: (boardId: string) => void;
  prototypeFollowLink: (link: ElementLink | null) => string | null;
  prototypeBack: () => void;
  prototypeForward: () => void;
}

function snapshotOf(state: EditorStore): EditorSnapshot {
  return {
    project: state.project,
    boardId: state.boardId,
    selection: [...state.selection]
  };
}

function sanitizeSelection(project: Project, boardId: string, ids: string[]): string[] {
  const board = project.boards.find((item) => item.id === boardId);
  if (!board) return [];
  const existing = new Set(board.elements.map((el) => el.id));
  return ids.filter((id, index) => existing.has(id) && ids.indexOf(id) === index);
}

function getProjectBoard(project: Project, boardId: string): Board | null {
  return project.boards.find((board) => board.id === boardId) ?? null;
}

function replaceBoard(project: Project, board: Board): Project {
  return {
    ...project,
    boards: project.boards.map((item) => (item.id === board.id ? board : item))
  };
}

function historyPatch(state: EditorStore): Partial<EditorStore> {
  return {
    history: [...state.history, snapshotOf(state)].slice(-HISTORY_LIMIT),
    future: []
  };
}

function committed(
  state: EditorStore,
  project: Project,
  boardId: string,
  selection: string[] = state.selection
): Partial<EditorStore> {
  const validBoardId = project.boards.some((board) => board.id === boardId)
    ? boardId
    : project.boards[0]?.id ?? boardId;
  return {
    ...historyPatch(state),
    project: { ...project, updatedAt: new Date().toISOString() },
    boardId: validBoardId,
    selection: sanitizeSelection(project, validBoardId, selection),
    dirty: true,
    pending: null,
    editingId: null
  };
}

function live(
  state: EditorStore,
  project: Project,
  boardId: string = state.boardId,
  selection: string[] = state.selection
): Partial<EditorStore> {
  return {
    project: { ...project, updatedAt: new Date().toISOString() },
    boardId,
    selection: sanitizeSelection(project, boardId, selection),
    dirty: true
  };
}

let clipboardFallback: ClipboardPayload | null = null;

export const useEditorStore = create<EditorStore>((set, get) => ({
  project: { format: 'vc-wireframer', version: 1, id: '', name: '', createdAt: '', updatedAt: '', boards: [], symbols: [], assets: [], startBoardId: '' },
  boardId: '',
  selection: [],
  tool: 'select',
  editingId: null,
  dirty: false,
  filePath: null,
  clipboard: null,
  history: [],
  future: [],
  pending: null,
  prototypeActive: false,
  prototype: { history: [], index: 0, startBoardId: '' },
  prototypeOriginBoardId: '',
  libraryCategory: 'All',
  librarySearch: '',

  currentBoard: () => getProjectBoard(get().project, get().boardId),
  selectedElements: () => {
    const board = getProjectBoard(get().project, get().boardId);
    if (!board) return [];
    const selected = new Set(get().selection);
    return board.elements.filter((el) => selected.has(el.id));
  },

  loadProject: (project, filePath = null) => {
    const firstVisible = visibleBoards(project)[0];
    const boardId = project.boards.some((board) => board.id === project.startBoardId)
      ? project.startBoardId
      : firstVisible?.id ?? project.boards[0]?.id ?? '';
    set({
      project,
      boardId,
      selection: [],
      tool: 'select',
      editingId: null,
      dirty: false,
      filePath,
      clipboard: null,
      history: [],
      future: [],
      pending: null,
      prototypeActive: false,
      prototype: createPrototypeState(project),
      prototypeOriginBoardId: boardId
    });
  },

  newProject: (project) => get().loadProject(project, null),

  renameProject: (name) =>
    set((state) => ({
      project: { ...state.project, name, updatedAt: new Date().toISOString() },
      dirty: true
    })),

  markSaved: (filePath) => set({ filePath, dirty: false }),
  touch: () => set((state) => ({ project: { ...state.project, updatedAt: new Date().toISOString() }, dirty: true })),

  setBoard: (boardId) =>
    set((state) => {
      if (!state.project.boards.some((board) => board.id === boardId)) return {};
      return { boardId, selection: [], editingId: null, pending: null };
    }),

  setSelection: (ids, additive = false) =>
    set((state) => {
      const merged = additive
        ? Array.from(new Set([...state.selection, ...ids]))
        : ids;
      return {
        selection: sanitizeSelection(state.project, state.boardId, merged),
        editingId: state.editingId && merged.includes(state.editingId) ? state.editingId : null
      };
    }),

  selectAll: () =>
    set((state) => {
      const board = getProjectBoard(state.project, state.boardId);
      return {
        selection: board ? getRootElements(board).filter((el) => !el.locked && !el.hidden).map((el) => el.id) : []
      };
    }),

  clearSelection: () => set({ selection: [], editingId: null }),

  setTool: (tool) => set({ tool, editingId: null }),
  setEditing: (id) => set({ editingId: id }),
  setLibraryCategory: (category) => set({ libraryCategory: category }),
  setLibrarySearch: (query) => set({ librarySearch: query }),

  beginEdit: () =>
    set((state) => {
      if (state.pending) return {};
      return { pending: snapshotOf(state) };
    }),

  endEdit: () =>
    set((state) => {
      if (!state.pending) return {};
      if (state.pending.project === state.project && state.pending.boardId === state.boardId) {
        return { pending: null };
      }
      return {
        history: [...state.history, state.pending].slice(-HISTORY_LIMIT),
        future: [],
        pending: null,
        dirty: true
      };
    }),

  cancelEdit: () =>
    set((state) => {
      if (!state.pending) return { editingId: null };
      return {
        project: state.pending.project,
        boardId: state.pending.boardId,
        selection: sanitizeSelection(state.pending.project, state.pending.boardId, state.pending.selection),
        pending: null,
        editingId: null
      };
    }),

  setBoardLive: (board) =>
    set((state) => live(state, replaceBoard(state.project, recomputeGroupBounds(board)))),

  commitBoard: (board, selection) =>
    set((state) =>
      committed(state, replaceBoard(state.project, recomputeGroupBounds(board)), state.boardId, selection ?? state.selection)
    ),

  applyProject: (project, boardId, selection) =>
    set((state) => committed(state, project, boardId ?? state.boardId, selection ?? state.selection)),

  addElement: (type, x, y, overrides = {}) => {
    const element = createComponent(type, x, y, overrides);
    if (!element) return null;
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return null;
    const nextBoard = addElementToBoard(board, element);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId, [element.id]));
    return element.id;
  },

  addElements: (elements, selection) => {
    if (!elements.length) return;
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    let nextBoard = board;
    for (const element of elements) nextBoard = addElementToBoard(nextBoard, element);
    set((current) =>
      committed(
        current,
        replaceBoard(current.project, recomputeGroupBounds(nextBoard)),
        current.boardId,
        selection ?? elements.map((element) => element.id)
      )
    );
  },

  updateElement: (id, patch, push = true) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    const nextBoard = updateElementInBoard(board, id, patch);
    if (nextBoard === board) return;
    if (push) {
      set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
    } else {
      set((current) => live(current, replaceBoard(current.project, nextBoard)));
    }
  },

  updateSelection: (patch) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return;
    const updates = new Map<string, Partial<WFElement>>();
    for (const id of state.selection) updates.set(id, patch);
    const nextBoard = updateElementsInBoard(board, updates);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  deleteSelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return;
    const nextBoard = deleteElements(board, state.selection);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId, []));
  },

  duplicateSelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return;
    const result = duplicateElements(board, state.selection);
    set((current) =>
      committed(current, replaceBoard(current.project, result.board), current.boardId, result.selection)
    );
  },

  nudgeSelection: (dx, dy) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return;
    const nextBoard = translateElements(board, state.selection, dx, dy);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  copySelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return null;
    const roots = getTopLevelIds(board, state.selection);
    const collected = new Set<string>();
    for (const id of roots) {
      collected.add(id);
      for (const descendant of getDescendantIds(board, id)) collected.add(descendant);
    }
    const elements = board.elements
      .filter((element) => collected.has(element.id))
      .map((element) => ({ ...element, props: { ...element.props }, link: element.link ? { ...element.link } : null }));
    if (!elements.length) return null;
    const payload: ClipboardPayload = {
      kind: 'vc-wireframer-elements',
      elements,
      assets: state.project.assets.map((asset) => ({ ...asset }))
    };
    clipboardFallback = payload;
    set({ clipboard: payload });
    return payload;
  },

  cutSelection: () => {
    const payload = get().copySelection();
    if (payload) get().deleteSelection();
    return payload;
  },

  paste: (payloadArg = null, at = null) => {
    const state = get();
    const payload = payloadArg ?? state.clipboard ?? clipboardFallback;
    if (!payload || !payload.elements.length) return [];
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return [];

    const idMap = new Map<string, string>();
    for (const element of payload.elements) idMap.set(element.id, uid('el'));

    const mapped = payload.elements.map((element) => {
      const nextId = idMap.get(element.id) ?? uid('el');
      const parentId = element.parentId ? idMap.get(element.parentId) ?? null : null;
      return {
        ...element,
        id: nextId,
        parentId,
        props: { ...element.props },
        link: element.link ? { ...element.link } : null
      };
    });

    const roots = mapped.filter((element) => !element.parentId);
    const boundsSource = roots.length ? roots : mapped;
    const minX = Math.min(...boundsSource.map((element) => element.x));
    const minY = Math.min(...boundsSource.map((element) => element.y));
    const dx = at ? at.x - minX : 20;
    const dy = at ? at.y - minY : 20;
    for (const element of mapped) {
      element.x += dx;
      element.y += dy;
    }

    const existingAssets = new Set(state.project.assets.map((asset) => asset.id));
    const newAssets = payload.assets.filter((asset) => !existingAssets.has(asset.id));

    let nextBoard = board;
    for (const element of mapped) nextBoard = addElementToBoard(nextBoard, element);

    const nextProject: Project = {
      ...state.project,
      assets: [...state.project.assets, ...newAssets],
      boards: state.project.boards.map((item) => (item.id === nextBoard.id ? recomputeGroupBounds(nextBoard) : item))
    };
    const selection = roots.map((element) => element.id);
    set((current) => committed(current, nextProject, current.boardId, selection));
    return selection;
  },

  setClipboard: (payload) => {
    clipboardFallback = payload;
    set({ clipboard: payload });
  },

  groupSelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || state.selection.length < 2) return;
    const result = groupElements(board, state.selection);
    if (!result.groupId) return;
    set((current) => committed(current, replaceBoard(current.project, result.board), current.boardId, [result.groupId!]));
  },

  ungroupSelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    const result = ungroupElements(board, state.selection);
    if (result.selection.length === 0) return;
    set((current) =>
      committed(current, replaceBoard(current.project, result.board), current.boardId, result.selection)
    );
  },

  alignSelection: (mode) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return;
    const nextBoard = alignElements(board, state.selection, mode);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  distributeSelection: (axis) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || state.selection.length < 3) return;
    const nextBoard = distributeElements(board, state.selection, axis);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  orderSelection: (action) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board || !state.selection.length) return;
    const nextBoard = reorderZ(board, state.selection, action);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  toggleLockSelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    const map = getElementMap(board);
    const updates = new Map<string, Partial<WFElement>>();
    const shouldLock = state.selection.some((id) => !(map.get(id)?.locked ?? false));
    for (const id of state.selection) updates.set(id, { locked: shouldLock });
    const nextBoard = updateElementsInBoard(board, updates);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  toggleHiddenSelection: () => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    const map = getElementMap(board);
    const updates = new Map<string, Partial<WFElement>>();
    const shouldHide = state.selection.some((id) => !(map.get(id)?.hidden ?? false));
    for (const id of state.selection) updates.set(id, { hidden: shouldHide });
    const nextBoard = updateElementsInBoard(board, updates);
    set((current) =>
      committed(current, replaceBoard(current.project, nextBoard), current.boardId, shouldHide ? [] : current.selection)
    );
  },

  moveLayer: (elementId, parentId, index) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    const nextBoard = reorderElementTo(board, elementId, parentId, index);
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  undo: () =>
    set((state) => {
      if (!state.history.length) return {};
      const previous = state.history[state.history.length - 1];
      const future = [snapshotOf(state), ...state.future].slice(0, HISTORY_LIMIT);
      const nextBoardId = previous.project.boards.some((board) => board.id === previous.boardId)
        ? previous.boardId
        : previous.project.boards[0]?.id ?? previous.boardId;
      return {
        project: previous.project,
        boardId: nextBoardId,
        selection: sanitizeSelection(previous.project, nextBoardId, previous.selection),
        history: state.history.slice(0, -1),
        future,
        pending: null,
        editingId: null,
        dirty: true
      };
    }),

  redo: () =>
    set((state) => {
      if (!state.future.length) return {};
      const next = state.future[0];
      const history = [...state.history, snapshotOf(state)].slice(-HISTORY_LIMIT);
      const nextBoardId = next.project.boards.some((board) => board.id === next.boardId)
        ? next.boardId
        : next.project.boards[0]?.id ?? next.boardId;
      return {
        project: next.project,
        boardId: nextBoardId,
        selection: sanitizeSelection(next.project, nextBoardId, next.selection),
        history,
        future: state.future.slice(1),
        pending: null,
        editingId: null,
        dirty: true
      };
    }),

  canUndo: () => get().history.length > 0,
  canRedo: () => get().future.length > 0,

  updateBoard: (patch) => {
    const state = get();
    const board = getProjectBoard(state.project, state.boardId);
    if (!board) return;
    const nextBoard = { ...board, ...patch };
    set((current) => committed(current, replaceBoard(current.project, nextBoard), current.boardId));
  },

  addBoard: (name) => {
    const state = get();
    const board = createBoard(name?.trim() || nextBoardName(state.project), {
      width: state.project.boards.find((item) => item.id === state.boardId)?.width ?? 1440,
      height: state.project.boards.find((item) => item.id === state.boardId)?.height ?? 900
    });
    const nextProject = addBoardToProject(state.project, board);
    set((current) => committed(current, nextProject, board.id, []));
    return board.id;
  },

  duplicateBoard: (boardId) => {
    const state = get();
    const result = duplicateBoardInProject(state.project, boardId);
    if (!result.boardId) return;
    set((current) => committed(current, result.project, result.boardId!, []));
  },

  deleteBoard: (boardId) => {
    const state = get();
    if (state.project.boards.filter((board) => !board.hidden).length <= 1) return;
    const index = state.project.boards.findIndex((board) => board.id === boardId);
    const nextProject = deleteBoardFromProject(state.project, boardId);
    const nextVisible = visibleBoards(nextProject);
    const nextBoard =
      nextVisible[Math.min(Math.max(0, index), Math.max(0, nextVisible.length - 1))] ??
      nextProject.boards[Math.min(Math.max(0, index), nextProject.boards.length - 1)];
    set((current) => committed(current, nextProject, nextBoard?.id ?? current.boardId, []));
  },

  reorderBoards: (fromId, toId) => {
    const state = get();
    const nextProject = reorderBoardsInProject(state.project, fromId, toId);
    set((current) => committed(current, nextProject, current.boardId));
  },

  setStartBoard: (boardId) => {
    const state = get();
    if (!state.project.boards.some((board) => board.id === boardId && !board.hidden)) return;
    const nextProject = { ...state.project, startBoardId: boardId };
    set((current) => committed(current, nextProject, current.boardId));
  },

  addAsset: (asset) => {
    const state = get();
    if (state.project.assets.some((item) => item.id === asset.id)) return;
    const nextProject = { ...state.project, assets: [...state.project.assets, asset] };
    set((current) => committed(current, nextProject, current.boardId));
  },

  removeAsset: (assetId) => {
    const state = get();
    const nextProject = { ...state.project, assets: state.project.assets.filter((asset) => asset.id !== assetId) };
    set((current) => committed(current, nextProject, current.boardId));
  },

  setElementLink: (elementId, link) => {
    get().updateElement(elementId, { link });
  },

  startPrototype: (boardId) => {
    const state = get();
    const base = createPrototypeState(state.project);
    const target = boardId && state.project.boards.some((board) => board.id === boardId && !board.hidden)
      ? boardId
      : base.startBoardId;
    const prototype = target ? pushPrototypeBoard(base, target) : base;
    set({
      prototypeActive: true,
      prototype,
      prototypeOriginBoardId: state.boardId,
      boardId: currentBoardId(prototype) ?? state.boardId,
      selection: [],
      editingId: null,
      pending: null,
      tool: 'select'
    });
  },

  stopPrototype: () => {
    const state = get();
    set({
      prototypeActive: false,
      boardId: state.prototypeOriginBoardId || state.boardId
    });
  },

  prototypeGoTo: (boardId) => {
    const state = get();
    if (!state.prototypeActive) return;
    if (!state.project.boards.some((board) => board.id === boardId && !board.hidden)) return;
    const prototype = pushPrototypeBoard(state.prototype, boardId);
    set({ prototype, boardId });
  },

  prototypeFollowLink: (link) => {
    const state = get();
    if (!state.prototypeActive) return null;
    const resolved = resolveLink(state.project, link);
    if (resolved.boardId) {
      get().prototypeGoTo(resolved.boardId);
      return null;
    }
    return resolved.url;
  },

  prototypeBack: () => {
    const state = get();
    if (!state.prototypeActive) return;
    const prototype = prototypeBackState(state.prototype);
    set({ prototype, boardId: currentBoardId(prototype) ?? state.boardId });
  },

  prototypeForward: () => {
    const state = get();
    if (!state.prototypeActive) return;
    const prototype = prototypeForwardState(state.prototype);
    set({ prototype, boardId: currentBoardId(prototype) ?? state.boardId });
  }
}));

export function getBoardForProject(project: Project, boardId: string): Board | null {
  return project.boards.find((board) => board.id === boardId) ?? null;
}
