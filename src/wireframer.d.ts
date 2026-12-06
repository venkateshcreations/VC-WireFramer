import type { AppInfo, ImageFileResult, RecentProject, RecoveryRecord, RecoverySummary } from './types';

export interface WireframerApi {
  platform: string;
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<boolean>;
    close: () => Promise<void>;
    forceClose: () => Promise<void>;
    isMaximized: () => Promise<boolean>;
    onMaximized: (callback: (maximized: boolean) => void) => () => void;
    onCloseRequested: (callback: () => void) => () => void;
  };
  project: {
    openDialog: () => Promise<{ path: string; json: string } | null>;
    read: (filePath: string) => Promise<{ path: string; json: string } | { error: string } | null>;
    save: (payload: { path?: string | null; json: string; suggestedName?: string }) => Promise<{ path: string; name: string } | null>;
  };
  recent: {
    list: () => Promise<RecentProject[]>;
    add: (filePath: string) => Promise<RecentProject[]>;
    clear: () => Promise<void>;
  };
  recovery: {
    write: (payload: { id: string; projectName: string; json: string; fileName: string | null; dirty: boolean }) => Promise<boolean>;
    list: () => Promise<RecoverySummary[]>;
    read: (id: string) => Promise<RecoveryRecord | null>;
    clear: (id?: string) => Promise<void>;
  };
  image: {
    open: () => Promise<ImageFileResult[]>;
    readPath: (filePath: string) => Promise<ImageFileResult | null>;
    pathForFile: (file: File) => string;
  };
  exports: {
    save: (payload: {
      data: string;
      encoding?: 'base64' | 'utf8';
      format?: 'png' | 'svg' | 'pdf' | 'project' | string;
      defaultName?: string;
    }) => Promise<{ path: string } | null>;
    chooseDirectory: () => Promise<string | null>;
    writeInto: (payload: {
      dir: string;
      fileName: string;
      data: string;
      encoding?: 'base64' | 'utf8';
    }) => Promise<{ path: string } | null>;
  };
  clipboard: {
    writeText: (text: string) => Promise<void>;
    readText: () => Promise<string>;
    writeImage: (dataUrl: string) => Promise<boolean>;
    readImage: () => Promise<string | null>;
  };
  shell: {
    openExternal: (url: string) => Promise<boolean>;
    openStorage: () => Promise<boolean>;
  };
  app: {
    getInfo: () => Promise<AppInfo | null>;
  };
  events: {
    onMenuAction: (callback: (action: string) => void) => () => void;
    onOpenPath: (callback: (filePath: string) => void) => () => void;
  };
}

declare global {
  interface Window {
    wireframer?: WireframerApi;
  }
}
