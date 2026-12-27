const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  on: (ch, fn) => ipcRenderer.on(ch, (e, d) => fn(d)),
  send: (ch, d) => ipcRenderer.send(ch, d),
  get: () => ipcRenderer.invoke('get')
});
