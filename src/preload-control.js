const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bannerAPI', {
  loadConfig: () => ipcRenderer.invoke('load-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  pickMediaFile: () => ipcRenderer.invoke('pick-media-file'),
  present: (config) => ipcRenderer.send('present', config),
  updateConfig: (config) => ipcRenderer.send('update-config', config),
  closeDisplay: () => ipcRenderer.send('close-display'),
  toggleBar: () => ipcRenderer.send('toggle-display-bar'),
  isDisplayOpen: () => ipcRenderer.invoke('is-display-open'),
  onDisplayClosed: (cb) => ipcRenderer.on('display-closed', cb)
});
