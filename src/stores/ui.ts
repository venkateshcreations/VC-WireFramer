import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_GRID_SIZE,
  DEFAULT_ZOOM_MAX,
  DEFAULT_ZOOM_MIN,
  THEMES,
  type ThemeSetting
} from '../constants';
import { uid } from '../lib/id';

export type LeftTab = 'components' | 'boards' | 'assets';
export type InspectorTab = 'properties' | 'layers';
export type ToastTone = 'info' | 'success' | 'error';
export type DialogKind =
  | 'newProject'
  | 'boardSettings'
  | 'projectSettings'
  | 'export'
  | 'flow'
  | 'shortcuts'
  | 'about'
  | 'guide'
  | null;

export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface ConfirmState {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  action: () => void;
}

export interface GridSettings {
  size: number;
  visible: boolean;
  snapGrid: boolean;
  snapObjects: boolean;
}

export interface UiStore {
  theme: ThemeSetting;
  leftOpen: boolean;
  rightOpen: boolean;
  leftWidth: number;
  rightWidth: number;
  leftTab: LeftTab;
  inspectorTab: InspectorTab;
  zoom: number;
  pan: { x: number; y: number };
  fitToken: number;
  grid: GridSettings;
  dialog: DialogKind;
  confirm: ConfirmState | null;
  toasts: Toast[];
  exportFormat: 'png' | 'svg' | 'pdf' | 'json';
  exportScale: number;

  setTheme: (theme: ThemeSetting) => void;
  cycleTheme: () => void;
  toggleLeft: () => void;
  toggleRight: () => void;
  setLeftWidth: (width: number) => void;
  setRightWidth: (width: number) => void;
  setLeftTab: (tab: LeftTab) => void;
  setInspectorTab: (tab: InspectorTab) => void;

  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setPan: (pan: { x: number; y: number }) => void;
  panBy: (dx: number, dy: number) => void;
  fitToScreen: () => void;

  setGrid: (patch: Partial<GridSettings>) => void;
  toggleGrid: () => void;
  toggleSnap: () => void;

  openDialog: (dialog: DialogKind) => void;
  closeDialog: () => void;
  requestConfirm: (state: ConfirmState) => void;
  resolveConfirm: (confirmed: boolean) => void;

  pushToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;

  setExportFormat: (format: UiStore['exportFormat']) => void;
  setExportScale: (scale: number) => void;
}

const ZOOM_STEPS = [0.1, 0.15, 0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.25, 1.5, 2, 3, 4];

function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(DEFAULT_ZOOM_MAX, Math.max(DEFAULT_ZOOM_MIN, value));
}

function nextZoom(current: number, direction: 1 | -1): number {
  if (direction > 0) {
    return ZOOM_STEPS.find((step) => step > current + 0.001) ?? DEFAULT_ZOOM_MAX;
  }
  return [...ZOOM_STEPS].reverse().find((step) => step < current - 0.001) ?? DEFAULT_ZOOM_MIN;
}

function clampWidth(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      theme: 'system',
      leftOpen: true,
      rightOpen: true,
      leftWidth: 288,
      rightWidth: 304,
      leftTab: 'components',
      inspectorTab: 'properties',
      zoom: 1,
      pan: { x: 0, y: 0 },
      fitToken: 0,
      grid: { size: DEFAULT_GRID_SIZE, visible: true, snapGrid: false, snapObjects: true },
      dialog: null,
      confirm: null,
      toasts: [],
      exportFormat: 'png',
      exportScale: 2,

      setTheme: (theme) => set({ theme }),
      cycleTheme: () =>
        set((state) => {
          const index = THEMES.indexOf(state.theme);
          return { theme: THEMES[(index + 1) % THEMES.length] };
        }),

      toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
      toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
      setLeftWidth: (width) => set({ leftWidth: clampWidth(width, 232, 460) }),
      setRightWidth: (width) => set({ rightWidth: clampWidth(width, 264, 480) }),
      setLeftTab: (leftTab) => set({ leftTab, leftOpen: true }),
      setInspectorTab: (inspectorTab) => set({ inspectorTab, rightOpen: true }),

      setZoom: (zoom) => set({ zoom: clampZoom(zoom) }),
      zoomIn: () => set((state) => ({ zoom: clampZoom(nextZoom(state.zoom, 1)) })),
      zoomOut: () => set((state) => ({ zoom: clampZoom(nextZoom(state.zoom, -1)) })),
      setPan: (pan) => set({ pan }),
      panBy: (dx, dy) =>
        set((state) => ({ pan: { x: state.pan.x + dx, y: state.pan.y + dy } })),
      fitToScreen: () => set((state) => ({ fitToken: state.fitToken + 1 })),

      setGrid: (patch) => set((state) => ({ grid: { ...state.grid, ...patch } })),
      toggleGrid: () => set((state) => ({ grid: { ...state.grid, visible: !state.grid.visible } })),
      toggleSnap: () =>
        set((state) => ({ grid: { ...state.grid, snapObjects: !state.grid.snapObjects } })),

      openDialog: (dialog) => set({ dialog }),
      closeDialog: () => set({ dialog: null }),
      requestConfirm: (confirm) => set({ confirm }),
      resolveConfirm: (confirmed) =>
        set((state) => {
          const action = confirmed ? state.confirm?.action : undefined;
          if (action) queueMicrotask(action);
          return { confirm: null };
        }),

      pushToast: (message, tone = 'info') =>
        set((state) => ({
          toasts: [...state.toasts, { id: uid('toast'), message, tone }].slice(-4)
        })),
      dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

      setExportFormat: (exportFormat) => set({ exportFormat }),
      setExportScale: (exportScale) => set({ exportScale: Math.min(4, Math.max(1, exportScale)) })
    }),
    {
      name: 'vcwf-ui',
      partialize: (state) => ({
        theme: state.theme,
        leftOpen: state.leftOpen,
        rightOpen: state.rightOpen,
        leftWidth: state.leftWidth,
        rightWidth: state.rightWidth,
        leftTab: state.leftTab,
        inspectorTab: state.inspectorTab,
        grid: state.grid,
        exportFormat: state.exportFormat,
        exportScale: state.exportScale
      })
    }
  )
);

interface PointerStore {
  x: number;
  y: number;
  inside: boolean;
  setPointer: (x: number, y: number, inside: boolean) => void;
}

export const usePointerStore = create<PointerStore>((set) => ({
  x: 0,
  y: 0,
  inside: false,
  setPointer: (x, y, inside) => set({ x, y, inside })
}));
