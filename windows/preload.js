'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('tramoEscritorio', {
  abrir: (url) => ipcRenderer.invoke('abrir', url),
  guardarPdf: () => ipcRenderer.invoke('guardar-pdf'),
  imprimir: () => ipcRenderer.invoke('imprimir')
});
