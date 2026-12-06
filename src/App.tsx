import { useEffect, useRef } from 'react';
import { TitleBar } from './components/layout/TitleBar';
import { Toolbar } from './components/layout/Toolbar';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { Inspector } from './components/inspector/Inspector';
import { StatusBar } from './components/layout/StatusBar';
import { CanvasStage } from './canvas/CanvasStage';
import { DialogHost } from './components/dialogs/DialogHost';
import { ConfirmDialog } from './components/dialogs/ConfirmDialog';
import { ToastHost } from './components/ui/ToastHost';
import { Resizer } from './components/layout/Resizer';
import { useCommands, type Commands } from './hooks/useCommands';
import { useEditorStore } from './stores/editor';
import { useUiStore } from './stores/ui';
import { getDesktop } from './lib/desktop';
import { deserializeProject, serializeProject } from './lib/project';
import { APP_NAME } from './constants';
import type { EditorTool } from './stores/editor';

const TOOL_KEYS: Record<string, EditorTool> = {
  v: 'select',
  h: 'hand',
  r: 'rectangle',
  o: 'ellipse',
  l: 'line',
  a: 'arrow',
  t: 'text'
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function App() {
  const theme = useUiStore((state) => state.theme);
  const leftOpen = useUiStore((state) => state.leftOpen);
  const rightOpen = useUiStore((state) => state.rightOpen);
  const leftWidth = useUiStore((state) => state.leftWidth);
  const rightWidth = useUiStore((state) => state.rightWidth);
  const prototypeActive = useEditorStore((state) => state.prototypeActive);
  const commands = useCommands();
  const commandsRef = useRef<Commands>(commands);
  commandsRef.current = commands;

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
    };
    apply();
    if (theme !== 'system') return;
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    const desktop = getDesktop();
    if (!desktop) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      const editor = useEditorStore.getState();
      if (!editor.dirty) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        void desktop.recovery.write({
          id: editor.project.id,
          projectName: editor.project.name,
          json: serializeProject(editor.project),
          fileName: editor.filePath,
          dirty: true
        });
      });
    }, 15000);
    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const desktop = getDesktop();
    if (!desktop) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const summaries = await desktop.recovery.list();
        if (cancelled || !summaries.length) return;
        const latest = [...summaries].sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
        const record = await desktop.recovery.read(latest.id);
        if (cancelled || !record) return;
        useUiStore.getState().requestConfirm({
          title: 'Recover unsaved work?',
          message: `${record.projectName} has changes saved from an interrupted session. Recover them?`,
          confirmLabel: 'Recover project',
          action: () => {
            try {
              const project = deserializeProject(record.json);
              useEditorStore.getState().loadProject(project, record.fileName);
              useUiStore.getState().fitToScreen();
              useUiStore.getState().pushToast('Recovered your unsaved project.', 'success');
            } catch {
              useUiStore.getState().pushToast('The recovery file could not be read.', 'error');
            }
          }
        });
      } catch {
        /* recovery is best-effort */
      }
    }, 900);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const desktop = getDesktop();
    if (!desktop) return;
    const offMenu = desktop.events.onMenuAction((action) => commandsRef.current.runMenuAction(action));
    const offOpen = desktop.events.onOpenPath((path) => {
      void commandsRef.current.openPath(path);
    });
    const offClose = desktop.window.onCloseRequested(() => {
      const editor = useEditorStore.getState();
      if (!editor.dirty) {
        void desktop.window.forceClose();
        return;
      }
      useUiStore.getState().requestConfirm({
        title: 'Save before closing?',
        message: 'Your project has unsaved changes. Save them before closing VC-WireFramer?',
        confirmLabel: 'Save and close',
        action: () => {
          void commandsRef.current.save().then((saved) => {
            if (saved) void desktop.window.forceClose();
          });
        }
      });
    });
    return () => {
      offMenu();
      offOpen();
      offClose();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      const target = event.target;
      if (isTypingTarget(target)) return;
      const editor = useEditorStore.getState();
      const ui = useUiStore.getState();
      const key = event.key.toLowerCase();

      if (event.key === 'Escape') {
        if (editor.prototypeActive) {
          editor.stopPrototype();
          return;
        }
        if (ui.dialog) {
          ui.closeDialog();
          return;
        }
        if (editor.selection.length) editor.clearSelection();
        if (editor.tool !== 'select') editor.setTool('select');
        return;
      }

      if (mod) {
        if (key === 'n' && event.shiftKey) {
          event.preventDefault();
          commandsRef.current.addBoard();
          return;
        }
        if (key === 'n') {
          event.preventDefault();
          commandsRef.current.newProject();
          return;
        }
        if (key === 'o') {
          event.preventDefault();
          void commandsRef.current.open();
          return;
        }
        if (key === 's' && event.shiftKey) {
          event.preventDefault();
          void commandsRef.current.save({ saveAs: true });
          return;
        }
        if (key === 's') {
          event.preventDefault();
          void commandsRef.current.save();
          return;
        }
        if (key === 'e' && event.shiftKey) {
          event.preventDefault();
          void commandsRef.current.quickExport();
          return;
        }
        if (key === 'e') {
          event.preventDefault();
          ui.openDialog('export');
          return;
        }
        if (key === 'p') {
          event.preventDefault();
          commandsRef.current.togglePreview();
          return;
        }
        if (key === 'z' && event.shiftKey) {
          event.preventDefault();
          editor.redo();
          return;
        }
        if (key === 'z') {
          event.preventDefault();
          editor.undo();
          return;
        }
        if (key === 'y') {
          event.preventDefault();
          editor.redo();
          return;
        }
        if (key === 'x') {
          event.preventDefault();
          void commandsRef.current.cut();
          return;
        }
        if (key === 'c') {
          event.preventDefault();
          void commandsRef.current.copy();
          return;
        }
        if (key === 'v') {
          event.preventDefault();
          void commandsRef.current.paste();
          return;
        }
        if (key === 'd') {
          event.preventDefault();
          editor.duplicateSelection();
          return;
        }
        if (key === 'a') {
          event.preventDefault();
          editor.selectAll();
          return;
        }
        if (key === 'g' && event.shiftKey) {
          event.preventDefault();
          editor.ungroupSelection();
          return;
        }
        if (key === 'g') {
          event.preventDefault();
          editor.groupSelection();
          return;
        }
        if (key === 'i') {
          event.preventDefault();
          void commandsRef.current.importImages();
          return;
        }
        if (key === ']' && event.shiftKey) {
          event.preventDefault();
          editor.orderSelection('front');
          return;
        }
        if (key === ']') {
          event.preventDefault();
          editor.orderSelection('forward');
          return;
        }
        if (key === '[' && event.shiftKey) {
          event.preventDefault();
          editor.orderSelection('back');
          return;
        }
        if (key === '[') {
          event.preventDefault();
          editor.orderSelection('backward');
          return;
        }
        if (key === 'l') {
          event.preventDefault();
          editor.toggleLockSelection();
          return;
        }
        if (key === '0') {
          event.preventDefault();
          ui.fitToScreen();
          return;
        }
        if (key === '1') {
          event.preventDefault();
          ui.setZoom(1);
          ui.setPan({ x: 0, y: 0 });
          return;
        }
        if (key === '=' || key === '+') {
          event.preventDefault();
          ui.zoomIn();
          return;
        }
        if (key === '-') {
          event.preventDefault();
          ui.zoomOut();
          return;
        }
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (editor.prototypeActive) return;
        if (editor.selection.length) {
          event.preventDefault();
          if (event.shiftKey) editor.toggleHiddenSelection();
          else editor.deleteSelection();
        }
        return;
      }
      if (event.key === 'Enter' || event.key === 'F2') {
        if (editor.selection.length === 1 && !editor.prototypeActive) {
          event.preventDefault();
          editor.setEditing(editor.selection[0]);
        }
        return;
      }
      if (event.key.startsWith('Arrow')) {
        if (!editor.selection.length || editor.prototypeActive) return;
        event.preventDefault();
        const amount = event.shiftKey ? 10 : 1;
        if (event.key === 'ArrowLeft') editor.nudgeSelection(-amount, 0);
        if (event.key === 'ArrowRight') editor.nudgeSelection(amount, 0);
        if (event.key === 'ArrowUp') editor.nudgeSelection(0, -amount);
        if (event.key === 'ArrowDown') editor.nudgeSelection(0, amount);
        return;
      }
      if (event.key === '?' || (event.shiftKey && key === '/')) {
        event.preventDefault();
        ui.openDialog('shortcuts');
        return;
      }
      if (TOOL_KEYS[key] && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        editor.setTool(TOOL_KEYS[key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.title = `${useEditorStore.getState().project.name} - ${APP_NAME}`;
    const unsubscribe = useEditorStore.subscribe((state, prev) => {
      if (state.project.name !== prev.project.name) {
        document.title = `${state.project.name} - ${APP_NAME}`;
      }
    });
    return unsubscribe;
  }, []);

  return (
    <div className={`app${prototypeActive ? ' prototype-active' : ''}`}>
      <TitleBar commands={commands} />
      <div className="app-body">
        {leftOpen ? (
          <>
            <LeftSidebar width={leftWidth} />
            <Resizer side="left" width={leftWidth} onChange={(value) => useUiStore.getState().setLeftWidth(value)} />
          </>
        ) : null}
        <main className="workspace">
          <Toolbar />
          <CanvasStage />
          <StatusBar />
        </main>
        {rightOpen ? (
          <>
            <Resizer side="right" width={rightWidth} onChange={(value) => useUiStore.getState().setRightWidth(value)} />
            <Inspector width={rightWidth} />
          </>
        ) : null}
      </div>
      <DialogHost commands={commands} />
      <ConfirmDialog />
      <ToastHost />
    </div>
  );
}
