export const APP_NAME = 'VC-WireFramer';
export const APP_TAGLINE = 'Wireframe. Prototype. Ship.';
export const PROJECT_EXTENSION = '.vcwf';
export const PROJECT_FORMAT = 'vc-wireframer';
export const PROJECT_VERSION = 1 as const;

export const FONT_WIRE = '"Segoe Print", "Comic Sans MS", "Bradley Hand", cursive';
export const FONT_UI = '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif';
export const FONT_MONO = '"Cascadia Mono", Consolas, "Courier New", monospace';
export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_SKETCH = FONT_WIRE;

export const FONT_OPTIONS = [
  { value: FONT_WIRE, label: 'Wireframe Print' },
  { value: FONT_UI, label: 'System Sans' },
  { value: FONT_MONO, label: 'Monospace' },
  { value: FONT_SERIF, label: 'Serif' }
] as const;

export const INK = '#2b2d33';
export const INK_SOFT = '#6b7078';
export const MUTED = INK_SOFT;
export const PAPER = '#ffffff';
export const PAPER_SOFT = '#f7f7f4';
export const WIREFRAME_BG = PAPER;
export const PLACEHOLDER = '#c9ccd1';
export const LINK_BLUE = '#2563eb';
export const ACCENT = '#4f7cff';
export const ACCENT_SOFT = '#e8eeff';
export const STICKY_YELLOW = '#ffe89a';
export const NOTE_BLUE = '#dbeafe';
export const NOTE_GREEN = '#dcfce7';
export const NOTE_PINK = '#fce7f3';

export const DEFAULT_BOARD_WIDTH = 1440;
export const DEFAULT_BOARD_HEIGHT = 900;
export const DEFAULT_GRID_SIZE = 8;
export const DEFAULT_ZOOM_MIN = 0.05;
export const DEFAULT_ZOOM_MAX = 8;
export const MIN_ELEMENT_SIZE = 4;
export const SNAP_THRESHOLD = 7;
export const HISTORY_LIMIT = 120;

export const BOARD_PRESETS = [
  { name: 'Desktop 1440', width: 1440, height: 900 },
  { name: 'Laptop 1280', width: 1280, height: 800 },
  { name: 'Mobile 390', width: 390, height: 844 },
  { name: 'Tablet 834', width: 834, height: 1112 },
  { name: 'Square 1000', width: 1000, height: 1000 },
  { name: 'Slide 1920 × 1080', width: 1920, height: 1080 }
] as const;

export const DEFAULT_STROKE = '#2b2d33';
export const DEFAULT_FILL = '#ffffff';

export const THEMES = ['system', 'light', 'dark'] as const;
export type ThemeSetting = (typeof THEMES)[number];

export const WIREFRAME_TYPES = new Set([
  'text',
  'richText',
  'heading',
  'paragraph',
  'label',
  'link',
  'button',
  'secondaryButton',
  'iconButton',
  'loadingButton',
  'submit',
  'input',
  'password',
  'search',
  'textarea',
  'checkbox',
  'radio',
  'toggle',
  'dropdown',
  'navbar',
  'topnav',
  'tabs',
  'sticky',
  'callout'
]);
