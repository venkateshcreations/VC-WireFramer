import type { Board, ElementLink, Project, WFElement } from '../types';
import { pointInElement } from './geometry';

export function linkAtPoint(board: Board, x: number, y: number): WFElement | null {
  const roots = board.elements.filter((el) => !el.parentId && !el.hidden && el.link?.target);
  for (let i = roots.length - 1; i >= 0; i -= 1) {
    if (pointInElement({ x, y }, roots[i])) return roots[i];
  }
  return null;
}

export function resolveLink(project: Project, link: ElementLink | null): { boardId: string | null; url: string | null } {
  if (!link) return { boardId: null, url: null };
  if (link.kind === 'board') {
    return {
      boardId: project.boards.some((b) => b.id === link.target && !b.hidden) ? link.target : null,
      url: null
    };
  }
  return { boardId: null, url: /^https?:\/\//i.test(link.target) ? link.target : null };
}

export interface PrototypeState {
  history: string[];
  index: number;
  startBoardId: string;
}

export function createPrototypeState(project: Project): PrototypeState {
  const start =
    project.boards.find((b) => b.id === project.startBoardId && !b.hidden)?.id ??
    project.boards.find((b) => !b.hidden)?.id ??
    project.boards[0]?.id ??
    '';
  return { history: start ? [start] : [], index: 0, startBoardId: start };
}

export function pushPrototypeBoard(state: PrototypeState, boardId: string): PrototypeState {
  const history = state.history.slice(0, state.index + 1);
  history.push(boardId);
  return { ...state, history, index: history.length - 1 };
}

export function canGoBack(state: PrototypeState): boolean {
  return state.index > 0;
}
export function canGoForward(state: PrototypeState): boolean {
  return state.index < state.history.length - 1;
}
export function goBack(state: PrototypeState): PrototypeState {
  return canGoBack(state) ? { ...state, index: state.index - 1 } : state;
}
export function goForward(state: PrototypeState): PrototypeState {
  return canGoForward(state) ? { ...state, index: state.index + 1 } : state;
}
export function currentBoardId(state: PrototypeState): string | null {
  return state.history[state.index] ?? null;
}

export interface FlowNode {
  board: Board;
  links: { element: WFElement; targetBoardId: string | null; external: string | null }[];
}

export function buildFlow(project: Project): FlowNode[] {
  return project.boards
    .filter((board) => !board.hidden)
    .map((board) => ({
      board,
      links: board.elements
        .filter((el) => el.link?.target)
        .map((el) => ({
          element: el,
          targetBoardId: el.link?.kind === 'board' ? el.link.target : null,
          external: el.link?.kind === 'url' ? el.link.target : null
        }))
    }));
}

export function missingFlowTargets(project: Project): { boardId: string; elementId: string; target: string }[] {
  const missing: { boardId: string; elementId: string; target: string }[] = [];
  const ids = new Set(project.boards.map((b) => b.id));
  for (const board of project.boards) {
    for (const el of board.elements) {
      if (el.link?.kind === 'board' && !ids.has(el.link.target)) {
        missing.push({ boardId: board.id, elementId: el.id, target: el.link.target });
      }
    }
  }
  return missing;
}
