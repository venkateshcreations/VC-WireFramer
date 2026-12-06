const {
  app,
  BrowserWindow,
  Menu,
  dialog,
  ipcMain,
  shell,
  clipboard,
  nativeImage
} = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { existsSync } = require('node:fs');

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
const gotLock = app.requestSingleInstanceLock();
let mainWindow = null;
let allowClose = false;
let pendingOpenPath = null;
const grantedDirectories = new Set();
const recoveryDir = () => path.join(app.getPath('userData'), 'recovery');
const settingsPath = () => path.join(app.getPath('userData'), 'settings.json');
const MAX_PROJECT_BYTES = 250 * 1024 * 1024;
const MAX_IMAGE_BYTES = 40 * 1024 * 1024;

if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      const file = findProjectArg(argv);
      if (file) sendOpenPath(file);
    }
  });
}

function findProjectArg(argv) {
  return argv.slice(1).find((arg) => /\.vcwf$/i.test(arg) && existsSync(arg)) || null;
}

function projectNameFromPath(filePath) {
  return path.basename(filePath).replace(/\.vcwf$/i, '');
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function writeTextAtomic(file, text) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, text, 'utf8');
  await fs.rename(tmp, file);
}

async function writeJsonAtomic(file, value) {
  await writeTextAtomic(file, JSON.stringify(value, null, 2));
}

async function getSettings() {
  const raw = await readJson(settingsPath(), { recentProjects: [] });
  return { recentProjects: Array.isArray(raw.recentProjects) ? raw.recentProjects : [] };
}

async function saveSettings(settings) {
  await writeJsonAtomic(settingsPath(), settings);
}

async function addRecent(filePath) {
  const settings = await getSettings();
  const name = projectNameFromPath(filePath);
  settings.recentProjects = [
    { path: filePath, name, openedAt: new Date().toISOString() },
    ...settings.recentProjects.filter((p) => p.path !== filePath)
  ].slice(0, 20);
  await saveSettings(settings);
  return settings.recentProjects;
}

function isTrusted(event) {
  return mainWindow && event.sender === mainWindow.webContents;
}

function sendOpenPath(filePath) {
  pendingOpenPath = filePath;
  if (mainWindow && !mainWindow.webContents.isDestroyed()) {
    mainWindow.webContents.send('app:open-path', filePath);
    pendingOpenPath = null;
  }
}

function sanitizeRelativeName(name) {
  const base = path.basename(String(name || 'export')).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_');
  return base.length ? base : 'export';
}

function buildMenu() {
  const send = (action) => () => {
    if (mainWindow) mainWindow.webContents.send('app:menu-action', action);
  };
  const item = (label, action, extra = {}) => ({
    label,
    click: send(action),
    ...extra
  });
  const template = [
    {
      label: 'File',
      submenu: [
        item('New Project…', 'new-project', { accelerator: 'CmdOrCtrl+N' }),
        item('Open Project…', 'open-project', { accelerator: 'CmdOrCtrl+O' }),
        item('Save', 'save', { accelerator: 'CmdOrCtrl+S' }),
        item('Save As…', 'save-as', { accelerator: 'CmdOrCtrl+Shift+S' }),
        { type: 'separator' },
        item('Import Image…', 'import-image'),
        item('Asset Library…', 'asset-library'),
        { type: 'separator' },
        item('Export…', 'export', { accelerator: 'CmdOrCtrl+E' }),
        item('Export Current Board as PNG', 'quick-export-png'),
        { type: 'separator' },
        item('Close Project', 'close-project'),
        { role: 'quit', label: 'Exit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        item('Undo    Ctrl+Z', 'undo'),
        item('Redo    Ctrl+Y', 'redo'),
        { type: 'separator' },
        item('Cut    Ctrl+X', 'cut'),
        item('Copy    Ctrl+C', 'copy'),
        item('Paste    Ctrl+V', 'paste'),
        item('Duplicate    Ctrl+D', 'duplicate'),
        item('Delete    Del', 'delete'),
        { type: 'separator' },
        item('Select All    Ctrl+A', 'select-all'),
        item('Deselect    Esc', 'deselect'),
        item('Edit Text    F2', 'edit-text')
      ]
    },
    {
      label: 'Insert',
      submenu: [
        item('Add Board', 'new-board'),
        item('Import Image…', 'import-image'),
        { type: 'separator' },
        item('Create Symbol from Selection', 'create-symbol'),
        item('Insert Symbol…', 'insert-symbol'),
        item('Create Link…', 'edit-link')
      ]
    },
    {
      label: 'Arrange',
      submenu: [
        item('Bring to Front    Ctrl+Shift+]', 'bring-front'),
        item('Bring Forward    Ctrl+]', 'bring-forward'),
        item('Send Backward    Ctrl+[', 'send-backward'),
        item('Send to Back    Ctrl+Shift+[', 'send-back'),
        { type: 'separator' },
        item('Group    Ctrl+G', 'group'),
        item('Ungroup    Ctrl+Shift+G', 'ungroup'),
        { type: 'separator' },
        item('Align Left', 'align-left'),
        item('Align Center', 'align-center'),
        item('Align Right', 'align-right'),
        item('Align Top', 'align-top'),
        item('Align Middle', 'align-middle'),
        item('Align Bottom', 'align-bottom'),
        item('Distribute Horizontally', 'distribute-horizontal'),
        item('Distribute Vertically', 'distribute-vertical')
      ]
    },
    {
      label: 'View',
      submenu: [
        item('Zoom In    Ctrl++', 'zoom-in'),
        item('Zoom Out    Ctrl+-', 'zoom-out'),
        item('Zoom to Fit    Ctrl+0', 'zoom-fit'),
        item('Zoom to Selection', 'zoom-selection'),
        item('Actual Size    Ctrl+1', 'zoom-actual'),
        { type: 'separator' },
        item('Toggle Grid', 'toggle-grid'),
        item('Toggle Snap', 'toggle-snap'),
        { type: 'separator' },
        item('Toggle Boards Panel', 'toggle-boards'),
        item('Toggle Component Library', 'toggle-library'),
        item('Toggle Inspector', 'toggle-inspector'),
        item('Toggle Layers', 'toggle-layers'),
        { type: 'separator' },
        item('Prototype Preview    F5', 'toggle-preview'),
        item('Prototype Flow…', 'show-flow'),
        { type: 'separator' },
        item('Settings…', 'project-settings'),
        { role: 'toggleDevTools', label: 'Developer Tools' },
        { role: 'reload', label: 'Reload' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        item('Keyboard Shortcuts', 'show-shortcuts'),
        item('User Guide', 'user-guide'),
        item('Open Storage Folder', 'open-storage'),
        { type: 'separator' },
        item('About VC-WireFramer', 'show-about')
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1540,
    height: 960,
    minWidth: 1080,
    minHeight: 680,
    show: false,
    frame: false,
    backgroundColor: '#161821',
    title: 'VC-WireFramer',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
      webSecurity: true
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('maximize', () => mainWindow.webContents.send('window:maximized', true));
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('window:maximized', false));
  mainWindow.on('close', (event) => {
    if (!allowClose) {
      event.preventDefault();
      mainWindow.webContents.send('app:close-requested');
    }
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.on('did-finish-load', () => {
    const file = pendingOpenPath || findProjectArg(process.argv);
    if (file) {
      sendOpenPath(file);
    }
  });
}

app.setAppUserModelId('com.vcwireframer.studio');

app.on('open-file', (event, filePath) => {
  event.preventDefault();
  sendOpenPath(filePath);
});

app.whenReady().then(async () => {
  buildMenu();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  allowClose = true;
});

ipcMain.handle('window:minimize', (event) => {
  if (isTrusted(event) && mainWindow) mainWindow.minimize();
});
ipcMain.handle('window:maximize', (event) => {
  if (!isTrusted(event) || !mainWindow) return false;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
  return mainWindow.isMaximized();
});
ipcMain.handle('window:close', (event) => {
  if (isTrusted(event) && mainWindow) mainWindow.close();
});
ipcMain.handle('window:force-close', (event) => {
  if (isTrusted(event) && mainWindow) {
    allowClose = true;
    mainWindow.close();
  }
});
ipcMain.handle('window:is-maximized', (event) => {
  if (!isTrusted(event) || !mainWindow) return false;
  return mainWindow.isMaximized();
});

ipcMain.handle('recent:list', async (event) => {
  if (!isTrusted(event)) return [];
  return (await getSettings()).recentProjects;
});
ipcMain.handle('recent:add', async (event, filePath) => {
  if (!isTrusted(event) || typeof filePath !== 'string') return [];
  return addRecent(filePath);
});
ipcMain.handle('recent:clear', async (event) => {
  if (!isTrusted(event)) return;
  const settings = await getSettings();
  settings.recentProjects = [];
  await saveSettings(settings);
});

ipcMain.handle('project:open-dialog', async (event) => {
  if (!isTrusted(event) || !mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Open VC-WireFramer Project',
    filters: [
      { name: 'VC-WireFramer Project', extensions: ['vcwf'] },
      { name: 'JSON', extensions: ['json'] }
    ],
    properties: ['openFile']
  });
  if (result.canceled || !result.filePaths[0]) return null;
  const filePath = result.filePaths[0];
  try {
    const stat = await fs.stat(filePath);
    if (stat.size > MAX_PROJECT_BYTES) throw new Error('Project file is too large.');
    const json = await fs.readFile(filePath, 'utf8');
    await addRecent(filePath);
    return { path: filePath, json };
  } catch (error) {
    await dialog.showMessageBox(mainWindow, {
      type: 'error',
      title: 'Could not open project',
      message: error instanceof Error ? error.message : String(error)
    });
    return null;
  }
});

ipcMain.handle('project:read', async (event, filePath) => {
  if (!isTrusted(event) || typeof filePath !== 'string' || !/\.vcwf$/i.test(filePath)) return null;
  try {
    const stat = await fs.stat(filePath);
    if (stat.size > MAX_PROJECT_BYTES) throw new Error('Project file is too large.');
    const json = await fs.readFile(filePath, 'utf8');
    await addRecent(filePath);
    return { path: filePath, json };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
});

ipcMain.handle('project:save', async (event, payload) => {
  if (!isTrusted(event) || !mainWindow || !payload || typeof payload.json !== 'string') return null;
  let filePath = typeof payload.path === 'string' && payload.path ? payload.path : null;
  if (!filePath) {
    const suggested = sanitizeRelativeName(payload.suggestedName || 'Untitled Project').replace(/\.vcwf$/i, '');
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Save VC-WireFramer Project',
      defaultPath: `${suggested}.vcwf`,
      filters: [{ name: 'VC-WireFramer Project', extensions: ['vcwf'] }]
    });
    if (result.canceled || !result.filePath) return null;
    filePath = result.filePath.endsWith('.vcwf') ? result.filePath : `${result.filePath}.vcwf`;
  }
  try {
    await writeTextAtomic(filePath, payload.json);
    await addRecent(filePath);
    return { path: filePath, name: projectNameFromPath(filePath) };
  } catch (error) {
    await dialog.showMessageBox(mainWindow, {
      type: 'error',
      title: 'Could not save project',
      message: error instanceof Error ? error.message : String(error)
    });
    return null;
  }
});

ipcMain.handle('recovery:write', async (event, payload) => {
  if (!isTrusted(event) || !payload || typeof payload.id !== 'string' || typeof payload.json !== 'string') return false;
  const id = payload.id.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!id) return false;
  try {
    await fs.mkdir(recoveryDir(), { recursive: true });
    const meta = {
      id,
      projectName: String(payload.projectName || 'Untitled'),
      savedAt: new Date().toISOString(),
      fileName: payload.fileName || null,
      dirty: Boolean(payload.dirty),
      json: payload.json
    };
    await writeJsonAtomic(path.join(recoveryDir(), `${id}.json`), meta);
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('recovery:list', async (event) => {
  if (!isTrusted(event)) return [];
  try {
    const names = await fs.readdir(recoveryDir());
    const summaries = [];
    for (const name of names.filter((n) => n.endsWith('.json'))) {
      const data = await readJson(path.join(recoveryDir(), name), null);
      if (data && data.id && data.savedAt) {
        summaries.push({
          id: data.id,
          projectName: data.projectName || 'Untitled',
          savedAt: data.savedAt,
          fileName: data.fileName || null,
          dirty: Boolean(data.dirty)
        });
      }
    }
    return summaries.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
  } catch {
    return [];
  }
});

ipcMain.handle('recovery:read', async (event, id) => {
  if (!isTrusted(event) || typeof id !== 'string') return null;
  const safe = id.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safe) return null;
  return readJson(path.join(recoveryDir(), `${safe}.json`), null);
});

ipcMain.handle('recovery:clear', async (event, id) => {
  if (!isTrusted(event)) return;
  try {
    if (typeof id === 'string') {
      const safe = id.replace(/[^a-zA-Z0-9_-]/g, '');
      if (safe) await fs.rm(path.join(recoveryDir(), `${safe}.json`), { force: true });
    } else {
      await fs.rm(recoveryDir(), { recursive: true, force: true });
    }
  } catch {
    /* ignore */
  }
});

ipcMain.handle('image:open', async (event) => {
  if (!isTrusted(event) || !mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Image',
    filters: [
      { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'] }
    ],
    properties: ['openFile', 'multiSelections']
  });
  if (result.canceled) return [];
  const files = [];
  for (const filePath of result.filePaths) {
    const read = await readImagePath(filePath);
    if (read) files.push(read);
  }
  return files;
});

async function readImagePath(filePath) {
  try {
    const ext = path.extname(filePath).toLowerCase().replace('.', '');
    if (!['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(ext)) throw new Error('Unsupported image type.');
    const stat = await fs.stat(filePath);
    if (stat.size > MAX_IMAGE_BYTES) throw new Error('Image is larger than 40 MB.');
    const bytes = await fs.readFile(filePath);
    const mime =
      ext === 'jpg' || ext === 'jpeg'
        ? 'image/jpeg'
        : ext === 'svg'
          ? 'image/svg+xml'
          : ext === 'webp'
            ? 'image/webp'
            : ext === 'gif'
              ? 'image/gif'
              : 'image/png';
    return {
      name: path.basename(filePath),
      mime,
      byteLength: stat.size,
      dataUrl: `data:${mime};base64,${bytes.toString('base64')}`
    };
  } catch (error) {
    if (mainWindow) {
      await dialog.showMessageBox(mainWindow, {
        type: 'error',
        title: 'Could not import image',
        message: error instanceof Error ? error.message : String(error)
      });
    }
    return null;
  }
}

ipcMain.handle('image:read-path', async (event, filePath) => {
  if (!isTrusted(event) || typeof filePath !== 'string') return null;
  return readImagePath(filePath);
});

ipcMain.handle('export:save', async (event, payload) => {
  if (!isTrusted(event) || !mainWindow || !payload || typeof payload.data !== 'string') return null;
  const filtersByFormat = {
    png: [{ name: 'PNG Image', extensions: ['png'] }],
    svg: [{ name: 'SVG Vector', extensions: ['svg'] }],
    pdf: [{ name: 'PDF Document', extensions: ['pdf'] }],
    project: [{ name: 'VC-WireFramer Project', extensions: ['vcwf'] }]
  };
  const format = String(payload.format || 'png');
  const filters = filtersByFormat[format] || [{ name: 'File', extensions: ['txt'] }];
  const suggested = sanitizeRelativeName(payload.defaultName || 'Export');
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export',
    defaultPath: suggested,
    filters
  });
  if (result.canceled || !result.filePath) return null;
  try {
    const buffer =
      payload.encoding === 'base64' ? Buffer.from(payload.data, 'base64') : Buffer.from(payload.data, 'utf8');
    await fs.writeFile(result.filePath, buffer);
    return { path: result.filePath };
  } catch (error) {
    await dialog.showMessageBox(mainWindow, {
      type: 'error',
      title: 'Export failed',
      message: error instanceof Error ? error.message : String(error)
    });
    return null;
  }
});

ipcMain.handle('export:choose-directory', async (event) => {
  if (!isTrusted(event) || !mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Choose export folder',
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled || !result.filePaths[0]) return null;
  const dir = result.filePaths[0];
  grantedDirectories.add(path.resolve(dir));
  return dir;
});

ipcMain.handle('export:write-into', async (event, payload) => {
  if (!isTrusted(event) || !payload || typeof payload.dir !== 'string') return null;
  const dir = path.resolve(payload.dir);
  if (!grantedDirectories.has(dir)) return null;
  const fileName = sanitizeRelativeName(payload.fileName || 'export.png');
  const target = path.join(dir, fileName);
  if (path.dirname(target) !== dir) return null;
  try {
    const buffer =
      payload.encoding === 'base64' ? Buffer.from(String(payload.data || ''), 'base64') : Buffer.from(String(payload.data || ''), 'utf8');
    await fs.writeFile(target, buffer);
    return { path: target };
  } catch {
    return null;
  }
});

ipcMain.handle('clipboard:write-text', (event, text) => {
  if (!isTrusted(event)) return;
  clipboard.writeText(String(text ?? ''));
});
ipcMain.handle('clipboard:read-text', (event) => {
  if (!isTrusted(event)) return '';
  return clipboard.readText();
});
ipcMain.handle('clipboard:write-image', (event, dataUrl) => {
  if (!isTrusted(event) || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return false;
  try {
    const image = nativeImage.createFromDataURL(dataUrl);
    if (image.isEmpty()) return false;
    clipboard.writeImage(image);
    return true;
  } catch {
    return false;
  }
});
ipcMain.handle('clipboard:read-image', (event) => {
  if (!isTrusted(event)) return null;
  const image = clipboard.readImage();
  if (image.isEmpty()) return null;
  return image.toDataURL();
});

ipcMain.handle('shell:open-external', async (event, url) => {
  if (!isTrusted(event) || typeof url !== 'string') return false;
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    await shell.openExternal(url);
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('shell:open-storage', async (event) => {
  if (!isTrusted(event)) return false;
  try {
    await fs.mkdir(app.getPath('userData'), { recursive: true });
    await shell.openPath(app.getPath('userData'));
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('app:get-info', (event) => {
  if (!isTrusted(event)) return null;
  return {
    version: app.getVersion(),
    name: app.getName(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
    platform: process.platform,
    arch: process.arch,
    userDataPath: app.getPath('userData'),
    isPackaged: app.isPackaged
  };
});
