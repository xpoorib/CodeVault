import { join } from 'node:path';
import { app, BrowserWindow, dialog } from 'electron';
import type Database from 'better-sqlite3';
import { openDatabase } from './database';
import { registerIpcHandlers } from './ipc';

let database: Database.Database | null = null;

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: '#090b0e',
    title: 'CodeVault',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
    },
  });

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== window.webContents.getURL()) event.preventDefault();
  });
  window.once('ready-to-show', () => window.show());

  if (process.env['ELECTRON_RENDERER_URL']) {
    void window.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    void window.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

app.setName('CodeVault');

void app.whenReady().then(() => {
  try {
    database = openDatabase(join(app.getPath('userData'), 'codevault.sqlite'));
    const workspaceService = registerIpcHandlers(database);
    workspaceService.restoreStartupWorkspace();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  } catch (error) {
    console.error('[CodeVault] Failed to start', error);
    dialog.showErrorBox(
      'CodeVault could not start',
      'The local database could not be opened. Check the application logs and try again.',
    );
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  database?.close();
  database = null;
});
