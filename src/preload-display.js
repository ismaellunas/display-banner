const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('displayAPI', {
  onConfigUpdate: (cb) => ipcRenderer.on('config-update', (event, config) => cb(config)),
  onWindowState: (cb) => ipcRenderer.on('window-state', (event, state) => cb(state)),
  onToggleBar: (cb) => ipcRenderer.on('toggle-bar', cb),
  minimize: () => ipcRenderer.send('display-minimize'),
  maximizeToggle: () => ipcRenderer.send('display-maximize-toggle'),
  close: () => ipcRenderer.send('display-close')
});
