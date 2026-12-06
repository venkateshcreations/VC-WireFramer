const { contextBridge, ipcRenderer, webUtils } = require('electron');

const invoke = (channel, ...args) => ipcRenderer.invoke(channel, ...args);

const subscribe = (channel, callback) => {
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

const openPathQueue = [];
let openPathHandler = null;

ipcRenderer.on('app:open-path', (_event, filePath) => {
  if (typeof filePath !== 'string' || !filePath) return;
  if (openPathHandler) openPathHandler(filePath);
  else if (!openPathQueue.includes(filePath)) openPathQueue.push(filePath);
});

contextBridge.exposeInMainWorld('wireframer', {
  platform: process.platform,
  window: {
    minimize: () => invoke('window:minimize'),
    maximize: () => invoke('window:maximize'),
    close: () => invoke('window:close'),
    forceClose: () => invoke('window:force-close'),
    isMaximized: () => invoke('window:is-maximized'),
    onMaximized: (callback) => subscribe('window:maximized', callback),
    onCloseRequested: (callback) => subscribe('app:close-requested', callback)
  },
  project: {
    openDialog: () => invoke('project:open-dialog'),
    read: (filePath) => invoke('project:read', filePath),
    save: (payload) => invoke('project:save', payload)
  },
  recent: {
    list: () => invoke('recent:list'),
    add: (filePath) => invoke('recent:add', filePath),
    clear: () => invoke('recent:clear')
  },
  recovery: {
    write: (payload) => invoke('recovery:write', payload),
    list: () => invoke('recovery:list'),
    read: (id) => invoke('recovery:read', id),
    clear: (id) => invoke('recovery:clear', id)
  },
  image: {
    open: () => invoke('image:open'),
    readPath: (filePath) => invoke('image:read-path', filePath),
    pathForFile: (file) => {
      try {
        return webUtils.getPathForFile(file);
      } catch {
        return '';
      }
    }
  },
  exports: {
    save: (payload) => invoke('export:save', payload),
    chooseDirectory: () => invoke('export:choose-directory'),
    writeInto: (payload) => invoke('export:write-into', payload)
  },
  clipboard: {
    writeText: (text) => invoke('clipboard:write-text', text),
    readText: () => invoke('clipboard:read-text'),
    writeImage: (dataUrl) => invoke('clipboard:write-image', dataUrl),
    readImage: () => invoke('clipboard:read-image')
  },
  shell: {
    openExternal: (url) => invoke('shell:open-external', url),
    openStorage: () => invoke('shell:open-storage')
  },
  app: {
    getInfo: () => invoke('app:get-info')
  },
  events: {
    onMenuAction: (callback) => subscribe('app:menu-action', callback),
    onOpenPath: (callback) => {
      openPathHandler = callback;
      while (openPathQueue.length) callback(openPathQueue.shift());
      return () => {
        if (openPathHandler === callback) openPathHandler = null;
      };
    }
  }
});
