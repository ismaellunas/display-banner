const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const CONFIG_PATH = path.join(app.getPath('userData'), 'banner-config.json');

let controlWindow = null;
let displayWindow = null;

const DEFAULT_CONFIG = {
  text: 'Your message here',
  fontFamily: 'Arial, sans-serif',
  fontSizeUnit: 'relative',
  fontSizeRel: 8,
  fontSizePx: 64,
  fontColor: '#ffffff',
  fontWeight: '700',
  fontStyle: 'normal',
  textAlign: 'center',
  effect: 'steady',
  effectSpeed: 6,
  bgType: 'theme',
  bgTheme: 'midnight',
  bgColor: '#111111',
  bgFile: null,
  bgFit: 'cover',
  bgDim: 30,
  windowWidth: 900,
  windowHeight: 220,
  alwaysOnTop: false
};

function loadConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function saveConfig(config) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  } catch (err) {
    console.error('Failed to save config:', err);
  }
}

function createControlWindow() {
  controlWindow = new BrowserWindow({
    width: 480,
    height: 820,
    title: 'Banner Control Panel',
    webPreferences: {
      preload: path.join(__dirname, 'preload-control.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  controlWindow.loadFile(path.join(__dirname, 'renderer', 'control.html'));

  controlWindow.on('closed', () => {
    controlWindow = null;
    if (displayWindow && !displayWindow.isDestroyed()) {
      displayWindow.close();
    }
  });
}

function createDisplayWindow(config) {
  if (displayWindow && !displayWindow.isDestroyed()) {
    displayWindow.focus();
    sendConfigToDisplay(config);
    return;
  }

  displayWindow = new BrowserWindow({
    width: config.windowWidth || 900,
    height: config.windowHeight || 220,
    frame: false,
    resizable: true,
    alwaysOnTop: !!config.alwaysOnTop,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload-display.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  displayWindow.loadFile(path.join(__dirname, 'renderer', 'display.html'));

  displayWindow.webContents.on('did-finish-load', () => {
    sendConfigToDisplay(config);
  });

  displayWindow.on('maximize', () => {
    displayWindow.webContents.send('window-state', { maximized: true });
  });
  displayWindow.on('unmaximize', () => {
    displayWindow.webContents.send('window-state', { maximized: false });
  });

  displayWindow.on('closed', () => {
    displayWindow = null;
    if (controlWindow && !controlWindow.isDestroyed()) {
      controlWindow.webContents.send('display-closed');
    }
  });
}

function sendConfigToDisplay(config) {
  if (displayWindow && !displayWindow.isDestroyed()) {
    displayWindow.webContents.send('config-update', config);
  }
}

app.whenReady().then(() => {
  createControlWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createControlWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---- IPC: config persistence ----
ipcMain.handle('load-config', () => loadConfig());
ipcMain.handle('save-config', (event, config) => {
  saveConfig(config);
  return true;
});

// ---- IPC: file picker ----
ipcMain.handle('pick-media-file', async () => {
  const result = await dialog.showOpenDialog(controlWindow, {
    title: 'Choose background media',
    properties: ['openFile'],
    filters: [
      { name: 'Images & GIFs', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'] },
      { name: 'Videos', extensions: ['mp4', 'webm', 'mov', 'mkv'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  const filePath = result.filePaths[0];
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const videoExts = ['mp4', 'webm', 'mov', 'mkv'];
  const kind = videoExts.includes(ext) ? 'video' : 'image';
  return { path: filePath, url: 'file://' + filePath, kind };
});

// ---- IPC: present / update / close from control panel ----
ipcMain.on('present', (event, config) => {
  saveConfig(config);
  createDisplayWindow(config);
});

ipcMain.on('update-config', (event, config) => {
  saveConfig(config);
  sendConfigToDisplay(config);
});

ipcMain.on('toggle-display-bar', () => {
  if (displayWindow && !displayWindow.isDestroyed()) {
    displayWindow.webContents.send('toggle-bar');
  }
});

ipcMain.on('close-display', () => {
  if (displayWindow && !displayWindow.isDestroyed()) {
    displayWindow.close();
  }
});

ipcMain.handle('is-display-open', () => {
  return !!(displayWindow && !displayWindow.isDestroyed());
});

// ---- IPC: display window chrome controls (from its own custom titlebar) ----
ipcMain.on('display-minimize', () => {
  if (displayWindow && !displayWindow.isDestroyed()) displayWindow.minimize();
});
ipcMain.on('display-maximize-toggle', () => {
  if (displayWindow && !displayWindow.isDestroyed()) {
    if (displayWindow.isMaximized()) displayWindow.unmaximize();
    else displayWindow.maximize();
  }
});
ipcMain.on('display-close', () => {
  if (displayWindow && !displayWindow.isDestroyed()) displayWindow.close();
});
