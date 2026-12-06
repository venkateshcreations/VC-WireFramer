import { useCallback } from 'react';
import { getDesktop, isDesktop, pickImages, downloadData } from '../lib/desktop';
import { deserializeProject, sanitizeFileName, serializeProject } from '../lib/project';
import { createFromTemplate } from '../templates';
import { useEditorStore } from '../stores/editor';
import { useUiStore } from '../stores/ui';
import type { Project } from '../types';

function toast(message: string, tone: 'info' | 'success' | 'error' = 'info') {
  useUiStore.getState().pushToast(message, tone);
}

function confirmDiscard(message: string, action: () => void) {
  const editor = useEditorStore.getState();
  if (!editor.dirty) {
    action();
    return;
  }
  useUiStore.getState().requestConfirm({
    title: 'Discard unsaved changes?',
    message,
    confirmLabel: 'Discard changes',
    danger: true,
    action
  });
}

function readBrowserProject(): Promise<{ path: string; json: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.vcwf,.json,application/json';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve({ path: file.name, json: String(reader.result) });
      reader.onerror = () => resolve(null);
      reader.readAsText(file);
    });
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}

export function useProjectFiles() {
  const save = useCallback(async (options: { saveAs?: boolean } = {}): Promise<boolean> => {
    const editor = useEditorStore.getState();
    const project = editor.project;
    const json = serializeProject(project);
    const desktop = getDesktop();

    if (desktop) {
      const result = await desktop.project.save({
        path: options.saveAs ? null : editor.filePath,
        json,
        suggestedName: project.name
      });
      if (!result) return false;
      useEditorStore.getState().markSaved(result.path);
      void desktop.recovery.clear(project.id);
      toast('Project saved', 'success');
      return true;
    }

    const name = `${sanitizeFileName(project.name)}.vcwf`;
    downloadData(json, name, 'utf8', 'application/json');
    useEditorStore.getState().markSaved(name);
    toast('Project downloaded', 'success');
    return true;
  }, []);

  const loadJson = useCallback((json: string, path: string | null) => {
    try {
      const project = deserializeProject(json);
      useEditorStore.getState().loadProject(project, path);
      useUiStore.getState().setZoom(1);
      useUiStore.getState().setPan({ x: 0, y: 0 });
      useUiStore.getState().fitToScreen();
      toast(`Opened “${project.name}”`, 'success');
      return true;
    } catch (error) {
      toast(error instanceof Error ? error.message : 'That file is not a VC-WireFramer project.', 'error');
      return false;
    }
  }, []);

  const openPath = useCallback(
    async (path: string) => {
      const desktop = getDesktop();
      if (!desktop) {
        toast('Opening local files needs the desktop app.', 'error');
        return;
      }
      try {
        const file = await desktop.project.read(path);
        if (!file || 'error' in file) {
          toast(!file ? 'Could not read that project.' : file.error, 'error');
          return;
        }
        loadJson(file.json, file.path);
      } catch (error) {
        toast(error instanceof Error ? error.message : 'Could not open that project.', 'error');
      }
    },
    [loadJson]
  );

  const open = useCallback(async () => {
    confirmDiscard('Opening another project will replace the current one.', () => {
      void (async () => {
        const desktop = getDesktop();
        if (desktop) {
          const file = await desktop.project.openDialog();
          if (!file) return;
          loadJson(file.json, file.path);
          return;
        }
        const file = await readBrowserProject();
        if (file) loadJson(file.json, file.path);
      })();
    });
  }, [loadJson]);

  const openRecent = useCallback(
    (path: string) => {
      confirmDiscard('Opening another project will replace the current one.', () => {
        void openPath(path);
      });
    },
    [openPath]
  );

  const createProject = useCallback((templateId: string, name?: string) => {
    const project: Project = createFromTemplate(templateId);
    if (name?.trim()) project.name = name.trim();
    useEditorStore.getState().loadProject(project, null);
    useUiStore.getState().setZoom(1);
    useUiStore.getState().setPan({ x: 0, y: 0 });
    useUiStore.getState().fitToScreen();
    useUiStore.getState().closeDialog();
    toast(`Created “${project.name}”`, 'success');
  }, []);

  const newProject = useCallback(() => {
    confirmDiscard('Creating a new project will replace the current one.', () => {
      useUiStore.getState().openDialog('newProject');
    });
  }, []);

  const closeProject = useCallback(() => {
    confirmDiscard('Closing the project will discard the current changes.', () => {
      const project: Project = createFromTemplate('blank');
      useEditorStore.getState().loadProject(project, null);
      useUiStore.getState().setZoom(1);
      useUiStore.getState().setPan({ x: 0, y: 0 });
      useUiStore.getState().fitToScreen();
    });
  }, []);

  const importImages = useCallback(async (at?: { x: number; y: number }) => {
    const assets = await pickImages();
    if (!assets.length) return;
    const editor = useEditorStore.getState();
    const board = editor.project.boards.find((item) => item.id === editor.boardId);
    if (!board) return;
    const originX = at?.x ?? (board.width - 520) / 2;
    const originY = at?.y ?? 96;
    assets.forEach((asset, index) => {
      useEditorStore.getState().addAsset(asset);
      const maxW = 480;
      const maxH = 360;
      const scale = Math.min(1, maxW / Math.max(1, asset.width), maxH / Math.max(1, asset.height));
      const width = Math.max(40, Math.round(asset.width * scale));
      const height = Math.max(30, Math.round(asset.height * scale));
      useEditorStore.getState().addElement('image', originX + index * 24, originY + index * 24, {
        w: width,
        h: height,
        text: asset.name,
        props: { assetId: asset.id, fit: 'cover' }
      });
    });
    toast(assets.length === 1 ? 'Image added' : `${assets.length} images added`, 'success');
  }, []);

  const isDesktopApp = isDesktop;

  return {
    save,
    open,
    openPath,
    openRecent,
    newProject,
    createProject,
    closeProject,
    importImages,
    isDesktopApp
  };
}

export type ProjectFiles = ReturnType<typeof useProjectFiles>;
