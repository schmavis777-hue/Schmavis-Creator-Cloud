const { contextBridge, ipcRenderer } = require('electron');

const call = (ch) => (...args) => ipcRenderer.invoke(ch, ...args);

contextBridge.exposeInMainWorld('cloud', {
  state: call('cloud:state'),
  checkUpdates: call('cloud:check'),
  install: call('cloud:install'),
  launch: call('cloud:launch'),
  uninstall: call('cloud:uninstall'),
  folder: call('cloud:folder'),
  releasePage: call('cloud:release'),
  openUrl: call('app:openUrl'),
  info: call('app:info'),
  setSetting: call('app:setting'),
  onProgress: (fn) => ipcRenderer.on('cloud:progress', (_e, p) => fn(p)),
  onState: (fn) => ipcRenderer.on('cloud:changed', () => fn()),
});
