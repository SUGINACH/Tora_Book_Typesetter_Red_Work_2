// desktop/preload.js — גשר מינימלי ל-renderer (contextIsolation) — M6, 13.12
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('__toraDesktop', {
  isDesktop: true,
  getFonts: () => ipcRenderer.invoke('desktop:fonts'),
  readFont: (family) => ipcRenderer.invoke('desktop:font-bytes', family),
  getReplacements: () => ipcRenderer.invoke('desktop:fonts').then((r) => r && r.replacements)
});
