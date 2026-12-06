import type { ReactNode } from 'react';

export const ELEMENT_TYPES = [
  'text',
  'richText',
  'heading',
  'paragraph',
  'label',
  'link',
  'icon',
  'image',
  'imagePlaceholder',
  'hline',
  'vline',
  'divider',
  'lines',
  'rectangle',
  'ellipse',
  'triangle',
  'polygon',
  'freeform',
  'arrow',
  'callout',
  'sticky',
  'speech',
  'thought',
  'annotation',
  'connector',
  'bracket',
  'commentPin',
  'numberPin',
  'highlight',
  'sectionLabel',
  'navbar',
  'topnav',
  'sidenav',
  'breadcrumbs',
  'tabs',
  'tabbar',
  'pagination',
  'menu',
  'dropdownMenu',
  'sidebarMenu',
  'toolbar',
  'linkbar',
  'sitemap',
  'stepper',
  'mobileNav',
  'input',
  'password',
  'search',
  'textarea',
  'checkbox',
  'radio',
  'radiogroup',
  'toggle',
  'dropdown',
  'multiselect',
  'datepicker',
  'timepicker',
  'slider',
  'numberInput',
  'fileUpload',
  'formGroup',
  'fieldset',
  'submit',
  'button',
  'secondaryButton',
  'iconButton',
  'buttonBar',
  'buttonGroup',
  'splitButton',
  'segmentedControl',
  'toggleButton',
  'loadingButton',
  'browser',
  'desktopWindow',
  'phone',
  'tablet',
  'card',
  'panel',
  'container',
  'accordion',
  'modal',
  'dialog',
  'popup',
  'drawer',
  'scrollArea',
  'splitter',
  'hLayout',
  'vLayout',
  'table',
  'dataGrid',
  'list',
  'numberedList',
  'bulletList',
  'chartPlaceholder',
  'barChart',
  'lineChart',
  'pieChart',
  'progress',
  'rating',
  'statCard',
  'kpiCard',
  'dashboardWidget',
  'timeline',
  'calendar',
  'dataSummary',
  'video',
  'audio',
  'gallery',
  'thumbnail',
  'avatar',
  'map',
  'document',
  'phoneStatus',
  'mobileHeader',
  'mobileListItem',
  'mobileCard',
  'mobileForm',
  'mobileDialog',
  'group',
  'symbol'
] as const;

export type ElementType = (typeof ELEMENT_TYPES)[number];

export type PropValue = string | number | boolean | string[];

export type ElementLinkKind = 'board' | 'url';

export interface ElementLink {
  kind: ElementLinkKind;
  target: string;
  label?: string;
}

export interface WFElement {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  hidden: boolean;
  fill: string;
  stroke: string;
  strokeWidth: number;
  radius: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  textColor: string;
  textAlign: 'left' | 'center' | 'right';
  lineHeight: number;
  letterSpacing: number;
  link: ElementLink | null;
  parentId: string | null;
  props: Record<string, PropValue>;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  group: string;
  width: number;
  height: number;
  background: string;
  elements: WFElement[];
  hidden?: boolean;
  symbolId?: string;
}

export interface SymbolDef {
  id: string;
  name: string;
  boardId: string;
  width: number;
  height: number;
  createdAt: string;
}

export interface Asset {
  id: string;
  name: string;
  mime: string;
  dataUrl: string;
  width: number;
  height: number;
  createdAt: string;
}

export interface Project {
  format: 'vc-wireframer';
  version: 1;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  boards: Board[];
  symbols: SymbolDef[];
  assets: Asset[];
  startBoardId: string;
}

export type ComponentCategory =
  | 'Basic'
  | 'Navigation'
  | 'Forms'
  | 'Buttons'
  | 'Layout'
  | 'Data'
  | 'Media'
  | 'Mobile'
  | 'Markup'
  | 'Symbols';

export type FieldKind = 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'color';

export interface ComponentField {
  key: string;
  label: string;
  kind: FieldKind;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  suffix?: string;
}

export interface ComponentDefinition {
  type: ElementType;
  name: string;
  category: ComponentCategory;
  keywords: string[];
  width: number;
  height: number;
  description?: string;
  supportsText: boolean;
  fields: ComponentField[];
  create: (x: number, y: number, overrides?: Partial<WFElement>) => WFElement;
  render: (el: WFElement, ctx: RenderContext) => ReactNode;
}

export interface RenderContext {
  boardId: string;
  project: Project;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Viewport {
  zoom: number;
  panX: number;
  panY: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  create: () => Project;
}

export interface RecentProject {
  path: string;
  name: string;
  openedAt: string;
}

export interface RecoverySummary {
  id: string;
  projectName: string;
  savedAt: string;
  fileName: string | null;
  dirty: boolean;
}

export interface RecoveryRecord extends RecoverySummary {
  json: string;
}

export interface AppInfo {
  version: string;
  name: string;
  electron: string;
  chrome: string;
  node: string;
  platform: string;
  arch: string;
  userDataPath: string;
  isPackaged: boolean;
}

export interface ImageFileResult {
  name: string;
  mime: string;
  byteLength?: number;
  dataUrl: string;
}
