import {
  DEFAULT_BOARD_HEIGHT,
  DEFAULT_BOARD_WIDTH,
  DEFAULT_FILL,
  PROJECT_FORMAT,
  PROJECT_VERSION
} from '../constants';
import {
  ELEMENT_TYPES,
  type Asset,
  type Board,
  type ElementLink,
  type ElementType,
  type Project,
  type PropValue,
  type SymbolDef,
  type WFElement
} from '../types';
import { ELEMENT_BASE_DEFAULTS } from './element';
import { uid } from './id';

export function createBoard(name: string, options: Partial<Board> = {}): Board {
  return {
    id: options.id ?? uid('board'),
    name,
    description: options.description ?? '',
    group: options.group ?? '',
    width: options.width ?? DEFAULT_BOARD_WIDTH,
    height: options.height ?? DEFAULT_BOARD_HEIGHT,
    background: options.background ?? DEFAULT_FILL,
    elements: options.elements ?? [],
    hidden: options.hidden,
    symbolId: options.symbolId
  };
}

export function createEmptyProject(name = 'Untitled Project', options: Partial<Project> = {}): Project {
  const now = new Date().toISOString();
  const board = createBoard('Screen 1', { id: options.startBoardId });
  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    id: options.id ?? uid('project'),
    name,
    createdAt: options.createdAt ?? now,
    updatedAt: options.updatedAt ?? now,
    boards: options.boards ?? [board],
    symbols: options.symbols ?? [],
    assets: options.assets ?? [],
    startBoardId: options.startBoardId ?? board.id
  };
}

const validTypes = new Set<string>(ELEMENT_TYPES);

function asNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeLink(value: unknown): ElementLink | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;
  if (candidate.kind !== 'board' && candidate.kind !== 'url') return null;
  const target = typeof candidate.target === 'string' ? candidate.target : '';
  if (!target) return null;
  return {
    kind: candidate.kind,
    target,
    label: typeof candidate.label === 'string' ? candidate.label : undefined
  };
}

function normalizeProps(value: unknown): Record<string, PropValue> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const output: Record<string, PropValue> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean') {
      output[key] = raw;
    } else if (Array.isArray(raw) && raw.every((item) => typeof item === 'string')) {
      output[key] = raw as string[];
    }
  }
  return output;
}

export function normalizeElement(raw: unknown, seenIds: Set<string>): WFElement | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  const type = validTypes.has(String(candidate.type)) ? (candidate.type as ElementType) : 'rectangle';
  let id = asString(candidate.id, '');
  if (!id || seenIds.has(id)) id = uid('el');
  seenIds.add(id);
  const defaults = ELEMENT_BASE_DEFAULTS;
  const fontStyle = candidate.fontStyle === 'italic' ? 'italic' : 'normal';
  const textAlign =
    candidate.textAlign === 'center' || candidate.textAlign === 'right' ? candidate.textAlign : 'left';
  return {
    id,
    type,
    name: asString(candidate.name, type),
    x: asNumber(candidate.x, 0),
    y: asNumber(candidate.y, 0),
    w: Math.max(1, asNumber(candidate.w, 160)),
    h: Math.max(1, asNumber(candidate.h, 40)),
    rotation: asNumber(candidate.rotation, 0),
    opacity: Math.min(1, Math.max(0, asNumber(candidate.opacity, 1))),
    locked: asBoolean(candidate.locked, false),
    hidden: asBoolean(candidate.hidden, false),
    fill: asString(candidate.fill, defaults.fill),
    stroke: asString(candidate.stroke, defaults.stroke),
    strokeWidth: Math.max(0, asNumber(candidate.strokeWidth, defaults.strokeWidth)),
    radius: Math.max(0, asNumber(candidate.radius, defaults.radius)),
    text: asString(candidate.text, ''),
    fontSize: Math.max(4, asNumber(candidate.fontSize, defaults.fontSize)),
    fontFamily: asString(candidate.fontFamily, defaults.fontFamily),
    fontWeight: asNumber(candidate.fontWeight, defaults.fontWeight),
    fontStyle,
    textColor: asString(candidate.textColor, defaults.textColor),
    textAlign,
    lineHeight: Math.max(0.6, asNumber(candidate.lineHeight, defaults.lineHeight)),
    letterSpacing: asNumber(candidate.letterSpacing, 0),
    link: normalizeLink(candidate.link),
    parentId: typeof candidate.parentId === 'string' && candidate.parentId ? candidate.parentId : null,
    props: normalizeProps(candidate.props)
  };
}

function normalizeAssets(raw: unknown): Asset[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const assets: Asset[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Record<string, unknown>;
    const dataUrl = asString(candidate.dataUrl, '');
    if (!dataUrl.startsWith('data:image/')) continue;
    let id = asString(candidate.id, '');
    if (!id || seen.has(id)) id = uid('asset');
    seen.add(id);
    assets.push({
      id,
      name: asString(candidate.name, 'Image'),
      mime: asString(candidate.mime, 'image/png'),
      dataUrl,
      width: Math.max(1, asNumber(candidate.width, 1)),
      height: Math.max(1, asNumber(candidate.height, 1)),
      createdAt: asString(candidate.createdAt, new Date().toISOString())
    });
  }
  return assets;
}

function normalizeBoard(raw: unknown, seenIds: Set<string>, seenBoardIds: Set<string>): Board | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  let id = asString(candidate.id, '');
  if (!id || seenBoardIds.has(id)) id = uid('board');
  seenBoardIds.add(id);
  const elementIds = new Set<string>();
  const elements = Array.isArray(candidate.elements)
    ? candidate.elements.map((el) => normalizeElement(el, elementIds)).filter((el): el is WFElement => Boolean(el))
    : [];
  const elementById = new Map(elements.map((el) => [el.id, el]));
  for (const el of elements) {
    if (el.parentId && !elementById.has(el.parentId)) el.parentId = null;
    if (el.type === 'group') {
      const children = Array.isArray(el.props.childIds)
        ? (el.props.childIds as string[]).filter((childId) => elementById.has(childId))
        : [];
      el.props.childIds = children;
      for (const childId of children) {
        const child = elementById.get(childId);
        if (child) child.parentId = el.id;
      }
    }
    if (el.type === 'symbol' && typeof el.props.symbolId !== 'string') {
      el.props.symbolId = '';
    }
  }
  void seenIds;
  return {
    id,
    name: asString(candidate.name, 'Screen'),
    description: asString(candidate.description, ''),
    group: asString(candidate.group, ''),
    width: Math.max(64, asNumber(candidate.width, DEFAULT_BOARD_WIDTH)),
    height: Math.max(64, asNumber(candidate.height, DEFAULT_BOARD_HEIGHT)),
    background: asString(candidate.background, DEFAULT_FILL),
    elements,
    hidden: asBoolean(candidate.hidden, false),
    symbolId: typeof candidate.symbolId === 'string' ? candidate.symbolId : undefined
  };
}

export function normalizeProject(raw: unknown): Project {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('This file is not a VC-WireFramer project.');
  }
  const candidate = raw as Record<string, unknown>;
  const version = asNumber(candidate.version, 0);
  if (version > PROJECT_VERSION) {
    throw new Error(`This project was created by a newer version of VC-WireFramer (format ${version}).`);
  }
  if (!Array.isArray(candidate.boards) || candidate.boards.length === 0) {
    throw new Error('The project has no boards.');
  }
  const boardIds = new Set<string>();
  const elementIds = new Set<string>();
  const boards = candidate.boards
    .map((board) => normalizeBoard(board, elementIds, boardIds))
    .filter((board): board is Board => Boolean(board));
  if (!boards.length) throw new Error('The project has no readable boards.');

  const symbols: SymbolDef[] = [];
  if (Array.isArray(candidate.symbols)) {
    for (const item of candidate.symbols) {
      if (!item || typeof item !== 'object') continue;
      const symbol = item as Record<string, unknown>;
      const boardId = asString(symbol.boardId, '');
      if (!boards.some((b) => b.id === boardId)) continue;
      symbols.push({
        id: asString(symbol.id, uid('symbol')),
        name: asString(symbol.name, 'Symbol'),
        boardId,
        width: Math.max(1, asNumber(symbol.width, 1)),
        height: Math.max(1, asNumber(symbol.height, 1)),
        createdAt: asString(symbol.createdAt, new Date().toISOString())
      });
    }
  }

  const startBoardId = asString(candidate.startBoardId, boards[0].id);
  const now = new Date().toISOString();
  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    id: asString(candidate.id, uid('project')),
    name: asString(candidate.name, 'Recovered Project'),
    createdAt: asString(candidate.createdAt, now),
    updatedAt: asString(candidate.updatedAt, now),
    boards,
    symbols,
    assets: normalizeAssets(candidate.assets),
    startBoardId: boards.some((b) => b.id === startBoardId) ? startBoardId : boards[0].id
  };
}

export function deserializeProject(json: string): Project {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error('The project file is not valid JSON.');
  }
  return normalizeProject(raw);
}

export function serializeProject(project: Project): string {
  return JSON.stringify(project, null, 2);
}

export function sanitizeFileName(name: string, fallback = 'Untitled Project'): string {
  const cleaned = name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

export function visibleBoards(project: Project): Board[] {
  return project.boards.filter((board) => !board.hidden);
}

export function getBoard(project: Project, boardId: string | null | undefined): Board | null {
  if (!boardId) return null;
  return project.boards.find((board) => board.id === boardId) ?? null;
}

export function getElement(board: Board, elementId: string): WFElement | null {
  return board.elements.find((el) => el.id === elementId) ?? null;
}

export function getSymbol(project: Project, symbolId: string): SymbolDef | null {
  return project.symbols.find((s) => s.id === symbolId) ?? null;
}

export function symbolSourceBoard(project: Project, symbol: SymbolDef): Board | null {
  return project.boards.find((b) => b.id === symbol.boardId) ?? null;
}

export function nextBoardName(project: Project): string {
  const base = 'Screen';
  let index = project.boards.filter((b) => !b.hidden).length + 1;
  const names = new Set(project.boards.map((b) => b.name));
  while (names.has(`${base} ${index}`)) index += 1;
  return `${base} ${index}`;
}

export function projectElementCount(project: Project): number {
  return project.boards.reduce((sum, board) => sum + board.elements.length, 0);
}

export function missingAssetIds(project: Project): string[] {
  const used = new Set<string>();
  for (const board of project.boards) {
    for (const el of board.elements) {
      if (el.type === 'image' && typeof el.props.assetId === 'string' && el.props.assetId) {
        used.add(el.props.assetId);
      }
    }
  }
  const existing = new Set(project.assets.map((a) => a.id));
  return [...used].filter((id) => !existing.has(id));
}
