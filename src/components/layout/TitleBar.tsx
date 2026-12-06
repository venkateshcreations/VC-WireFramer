import { useEffect, useRef, useState } from 'react';
import {
  Boxes,
  CloudOff,
  Download,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  PanelLeft,
  PanelRight,
  Play,
  Redo2,
  Sun,
  Undo2,
  X
} from 'lucide-react';
import { APP_NAME } from '../../constants';
import { getDesktop } from '../../lib/desktop';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import type { RecentProject } from '../../types';
import type { Commands } from '../../hooks/useCommands';

interface MenuItem {
  label?: string;
  shortcut?: string;
  action?: () => void;
  disabled?: boolean;
  checked?: boolean;
  danger?: boolean;
  separator?: boolean;
}

function MenuButton({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="menu-root no-drag" ref={ref}>
      <button
        type="button"
        className={`titlebar-menu${open ? ' open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {label}
      </button>
      {open ? (
        <div className="menu-popup" role="menu">
          {items.map((item, index) =>
            item.separator ? (
              <div className="menu-separator" key={`sep-${index}`} />
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className={`menu-item${item.danger ? ' danger' : ''}${item.checked ? ' checked' : ''}`}
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.action?.();
                }}
              >
                <span className="menu-check">{item.checked ? '✓' : ''}</span>
                <span className="menu-label">{item.label}</span>
                {item.shortcut ? <span className="menu-shortcut">{item.shortcut}</span> : null}
              </button>
            )
          )}
        </div>
      ) : null}
    </div>
  );
}

export function TitleBar({ commands }: { commands: Commands }) {
  const project = useEditorStore((state) => state.project);
  const dirty = useEditorStore((state) => state.dirty);
  const filePath = useEditorStore((state) => state.filePath);
  const canUndo = useEditorStore((state) => state.history.length > 0);
  const canRedo = useEditorStore((state) => state.future.length > 0);
  const prototypeActive = useEditorStore((state) => state.prototypeActive);
  const theme = useUiStore((state) => state.theme);
  const leftOpen = useUiStore((state) => state.leftOpen);
  const rightOpen = useUiStore((state) => state.rightOpen);
  const grid = useUiStore((state) => state.grid);
  const [recents, setRecents] = useState<RecentProject[]>([]);
  const [maximized, setMaximized] = useState(false);
  const desktop = getDesktop();

  useEffect(() => {
    if (!desktop) return;
    void desktop.recent.list().then(setRecents).catch(() => undefined);
    void desktop.window.isMaximized().then(setMaximized).catch(() => undefined);
    return desktop.window.onMaximized(setMaximized);
  }, [desktop]);

  const run = (action: string) => commands.runMenuAction(action);
  const ui = useUiStore.getState();
  const editor = useEditorStore.getState();
  const hasSelection = useEditorStore((state) => state.selection.length > 0);
  const singleSelection = useEditorStore((state) => state.selection.length === 1);
  const fileName = filePath ? filePath.split(/[\\/]/).pop() ?? project.name : 'Not saved yet';
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Boxes;

  const recentItems: MenuItem[] = recents.length
    ? [
        { separator: true },
        ...recents.slice(0, 6).map((recent) => ({
          label: recent.name,
          action: () => void commands.openRecent(recent.path)
        }))
      ]
    : [];

  const fileItems: MenuItem[] = [
    { label: 'New Project…', shortcut: 'Ctrl+N', action: () => commands.newProject() },
    { label: 'Open Project…', shortcut: 'Ctrl+O', action: () => void commands.open() },
    ...recentItems,
    { separator: true },
    { label: 'Save', shortcut: 'Ctrl+S', action: () => void commands.save() },
    { label: 'Save As…', shortcut: 'Ctrl+Shift+S', action: () => void commands.save({ saveAs: true }) },
    { separator: true },
    { label: 'Import Images…', shortcut: 'Ctrl+I', action: () => void commands.importImages() },
    { label: 'Export…', shortcut: 'Ctrl+E', action: () => ui.openDialog('export') },
    { label: 'Quick Export PNG', shortcut: 'Ctrl+Shift+E', action: () => void commands.quickExport() },
    { separator: true },
    { label: 'Close Project', action: () => commands.closeProject() }
  ];

  const editItems: MenuItem[] = [
    { label: 'Undo', shortcut: 'Ctrl+Z', action: () => editor.undo(), disabled: !canUndo },
    { label: 'Redo', shortcut: 'Ctrl+Shift+Z', action: () => editor.redo(), disabled: !canRedo },
    { separator: true },
    { label: 'Cut', shortcut: 'Ctrl+X', action: () => void commands.cut(), disabled: !hasSelection },
    { label: 'Copy', shortcut: 'Ctrl+C', action: () => void commands.copy(), disabled: !hasSelection },
    { label: 'Paste', shortcut: 'Ctrl+V', action: () => void commands.paste() },
    { label: 'Duplicate', shortcut: 'Ctrl+D', action: () => editor.duplicateSelection(), disabled: !hasSelection },
    { label: 'Delete', shortcut: 'Del', action: () => editor.deleteSelection(), disabled: !hasSelection, danger: true },
    { separator: true },
    { label: 'Select All', shortcut: 'Ctrl+A', action: () => editor.selectAll() },
    { label: 'Deselect', shortcut: 'Esc', action: () => editor.clearSelection(), disabled: !hasSelection },
    { label: 'Edit Text', shortcut: 'Enter', action: () => run('edit-text'), disabled: !singleSelection }
  ];

  const viewItems: MenuItem[] = [
    { label: 'Zoom In', shortcut: 'Ctrl++', action: () => run('zoom-in') },
    { label: 'Zoom Out', shortcut: 'Ctrl+-', action: () => run('zoom-out') },
    { label: 'Fit to Screen', shortcut: 'Ctrl+0', action: () => run('zoom-fit') },
    { label: 'Actual Size', shortcut: 'Ctrl+1', action: () => run('zoom-actual') },
    { label: 'Zoom to Selection', action: () => run('zoom-selection'), disabled: !hasSelection },
    { separator: true },
    { label: 'Grid', action: () => run('toggle-grid'), checked: grid.visible },
    { label: 'Snap to Objects', action: () => run('toggle-snap'), checked: grid.snapObjects },
    { label: 'Snap to Grid', action: () => ui.setGrid({ snapGrid: !grid.snapGrid }), checked: grid.snapGrid },
    { separator: true },
    { label: 'Components Panel', action: () => run('toggle-left'), checked: leftOpen },
    { label: 'Inspector Panel', action: () => run('toggle-right'), checked: rightOpen },
    { label: 'Cycle Theme', action: () => run('toggle-theme') },
    { separator: true },
    { label: prototypeActive ? 'Stop Prototype' : 'Play Prototype', shortcut: 'Ctrl+P', action: () => run('toggle-preview') }
  ];

  const arrangeItems: MenuItem[] = [
    { label: 'Align Left', action: () => run('align-left'), disabled: !hasSelection },
    { label: 'Align Center', action: () => run('align-center'), disabled: !hasSelection },
    { label: 'Align Right', action: () => run('align-right'), disabled: !hasSelection },
    { label: 'Align Top', action: () => run('align-top'), disabled: !hasSelection },
    { label: 'Align Middle', action: () => run('align-middle'), disabled: !hasSelection },
    { label: 'Align Bottom', action: () => run('align-bottom'), disabled: !hasSelection },
    { separator: true },
    { label: 'Distribute Horizontally', action: () => run('distribute-horizontal'), disabled: !hasSelection },
    { label: 'Distribute Vertically', action: () => run('distribute-vertical'), disabled: !hasSelection },
    { separator: true },
    { label: 'Bring to Front', shortcut: 'Ctrl+Shift+]', action: () => run('bring-front'), disabled: !hasSelection },
    { label: 'Bring Forward', shortcut: 'Ctrl+]', action: () => run('bring-forward'), disabled: !hasSelection },
    { label: 'Send Backward', shortcut: 'Ctrl+[', action: () => run('send-backward'), disabled: !hasSelection },
    { label: 'Send to Back', shortcut: 'Ctrl+Shift+[', action: () => run('send-back'), disabled: !hasSelection },
    { separator: true },
    { label: 'Group', shortcut: 'Ctrl+G', action: () => run('group'), disabled: !hasSelection },
    { label: 'Ungroup', shortcut: 'Ctrl+Shift+G', action: () => run('ungroup'), disabled: !hasSelection },
    { label: 'Lock / Unlock', shortcut: 'Ctrl+L', action: () => editor.toggleLockSelection(), disabled: !hasSelection },
    { label: 'Hide Selection', action: () => editor.toggleHiddenSelection(), disabled: !hasSelection }
  ];

  const boardItems: MenuItem[] = [
    { label: 'New Board', shortcut: 'Ctrl+Shift+N', action: () => run('new-board') },
    { label: 'Duplicate Board', action: () => run('duplicate-board') },
    { label: 'Delete Board', action: () => run('delete-board'), danger: true },
    { separator: true },
    { label: 'Board Settings…', action: () => run('board-settings') },
    { label: 'Set as Prototype Start', action: () => editor.setStartBoard(editor.boardId) },
    { label: 'Show Flow…', action: () => run('show-flow') },
    { separator: true },
    { label: 'Project Settings…', action: () => run('project-settings') }
  ];

  const symbolItems: MenuItem[] = [
    { label: 'Create Symbol from Selection', action: () => run('create-symbol'), disabled: !hasSelection },
    { label: 'Detach Selected Symbol', action: () => run('detach-symbol'), disabled: !hasSelection },
    { separator: true },
    { label: 'Component Library', action: () => ui.setLeftTab('components') },
    { label: 'Asset Library', action: () => run('asset-library') }
  ];

  const helpItems: MenuItem[] = [
    { label: 'User Guide', action: () => run('user-guide') },
    { label: 'Keyboard Shortcuts', shortcut: '?', action: () => run('show-shortcuts') },
    { label: 'Open App Data Folder', action: () => run('open-storage') },
    { separator: true },
    { label: 'About VC-WireFramer', action: () => run('show-about') }
  ];

  return (
    <header
      className="titlebar"
      onDoubleClick={(event) => {
        if ((event.target as HTMLElement).closest('.no-drag')) return;
        if (desktop) void desktop.window.maximize();
      }}
    >
      <div className="titlebar-left no-drag">
        <div className="app-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <rect x="2.5" y="3.5" width="15" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="M6 8h5M6 11h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <rect x="8.5" y="8.5" width="13" height="11" rx="2" fill="var(--surface)" stroke="currentColor" strokeWidth="1.7" />
            <path d="M11.5 12.5h7M11.5 15.5h4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
        <MenuButton label="File" items={fileItems} />
        <MenuButton label="Edit" items={editItems} />
        <MenuButton label="View" items={viewItems} />
        <MenuButton label="Arrange" items={arrangeItems} />
        <MenuButton label="Board" items={boardItems} />
        <MenuButton label="Symbol" items={symbolItems} />
        <MenuButton label="Help" items={helpItems} />
      </div>

      <div className="titlebar-center">
        <button
          type="button"
          className="project-chip no-drag"
          title={fileName}
          onClick={() => useUiStore.getState().openDialog('projectSettings')}
        >
          <span className="project-name">{project.name}</span>
          {dirty ? (
            <span className="dirty-dot" title="Unsaved changes" aria-label="Unsaved changes" />
          ) : (
            <CloudOff size={12} className="saved-mark" aria-label="Saved" />
          )}
        </button>
      </div>

      <div className="titlebar-right no-drag">
        <div className="titlebar-actions">
          <button
            type="button"
            className="icon-button"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={() => editor.undo()}
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            className="icon-button"
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            disabled={!canRedo}
            onClick={() => editor.redo()}
          >
            <Redo2 size={16} />
          </button>
          <span className="titlebar-divider" />
          <button
            type="button"
            className={`icon-button${prototypeActive ? ' active' : ''}`}
            title={prototypeActive ? 'Stop prototype (Esc)' : 'Play prototype (Ctrl+P)'}
            aria-label={prototypeActive ? 'Stop prototype' : 'Play prototype'}
            onClick={() => commands.togglePreview()}
          >
            <Play size={16} />
          </button>
          <button
            type="button"
            className="icon-button"
            title="Export (Ctrl+E)"
            aria-label="Export"
            onClick={() => useUiStore.getState().openDialog('export')}
          >
            <Download size={16} />
          </button>
          <button
            type="button"
            className="icon-button theme-button"
            title={`Theme: ${theme}`}
            aria-label="Cycle theme"
            onClick={() => useUiStore.getState().cycleTheme()}
          >
            <ThemeIcon size={16} />
          </button>
          <span className="titlebar-divider" />
          <button
            type="button"
            className={`icon-button${leftOpen ? ' active' : ''}`}
            title="Toggle components panel"
            aria-label="Toggle components panel"
            onClick={() => useUiStore.getState().toggleLeft()}
          >
            <PanelLeft size={16} />
          </button>
          <button
            type="button"
            className={`icon-button${rightOpen ? ' active' : ''}`}
            title="Toggle inspector"
            aria-label="Toggle inspector"
            onClick={() => useUiStore.getState().toggleRight()}
          >
            <PanelRight size={16} />
          </button>
        </div>
        {desktop ? (
          <div className="window-controls">
            <button
              type="button"
              className="window-button"
              title="Minimize"
              aria-label="Minimize"
              onClick={() => void desktop.window.minimize()}
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              className="window-button"
              title={maximized ? 'Restore' : 'Maximize'}
              aria-label={maximized ? 'Restore' : 'Maximize'}
              onClick={() => void desktop.window.maximize()}
            >
              {maximized ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button
              type="button"
              className="window-button window-close"
              title="Close"
              aria-label="Close"
              onClick={() => void desktop.window.close()}
            >
              <X size={15} />
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
