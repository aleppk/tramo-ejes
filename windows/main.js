// TRAMO Ejes para Windows: ventana Electron que carga el núcleo web común (copiado en ./web al construir).
'use strict';
const { app, BrowserWindow, shell, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) { app.quit(); }
let win = null;
const esExterno = (url) => /^(https?:|mailto:|tel:)/i.test(url);

function crear() {
  win = new BrowserWindow({
    width: 1180, height: 860, minWidth: 380, minHeight: 560,
    title: 'TRAMO Ejes', backgroundColor: '#F6F4EE', show: false,
    icon: path.join(__dirname, 'web', 'img', 'icono-256.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false
    }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());
  // Los enlaces externos (consulta gratuita, WhatsApp) se abren en el navegador del sistema.
  win.webContents.setWindowOpenHandler(({ url }) => { if (esExterno(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (esExterno(url)) shell.openExternal(url); } });
  win.loadFile(path.join(__dirname, 'web', 'index.html'));
}

ipcMain.handle('abrir', (_e, url) => { if (typeof url === 'string' && /^https:\/\//i.test(url)) shell.openExternal(url); });
ipcMain.handle('guardar-pdf', async () => {
  const fecha = new Date().toISOString().slice(0, 10);
  const r = await dialog.showSaveDialog(win, {
    title: 'Guardar el diagnóstico en PDF',
    defaultPath: path.join(app.getPath('documents'), `TRAMO-Ejes-diagnostico-${fecha}.pdf`),
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (r.canceled || !r.filePath) return { ok: false };
  const datos = await win.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'default' } });
  fs.writeFileSync(r.filePath, datos);
  shell.openPath(r.filePath);
  return { ok: true, ruta: r.filePath };
});
ipcMain.handle('imprimir', () => { win.webContents.print({ printBackground: true }); });

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(crear);
app.on('window-all-closed', () => app.quit());
