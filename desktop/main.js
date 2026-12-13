// desktop/main.js — Electron main: חלון, פרוטוקול app://, סריקת גופני מערכת (M6, 13.12)
'use strict';

const { app, BrowserWindow, ipcMain, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { scanSystemFonts, resolveReplacements } = require('./font-scanner');

const APP_DIR = path.join(__dirname, 'app');
const TABLE = JSON.parse(fs.readFileSync(path.join(__dirname, 'font-replacements.json'), 'utf8'));

/** פרוטוקול מותאם: Worker/WASM אינם עובדים מ-file:// — app:// עם MIME נכון. */
protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true }
}]);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

const CSP = [
  "default-src 'self' app:",
  "script-src 'self' app:",
  "style-src 'self' app: 'unsafe-inline'",
  "img-src 'self' app: data:",
  "font-src 'self' app: data:",
  "connect-src 'self' app:",
  "worker-src 'self' app: blob:",
  "object-src 'none'",
  "base-uri 'self'"
].join('; ');

function safeAppPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const rel = decoded.replace(/^\/+/, '');
  const full = path.resolve(APP_DIR, rel);
  if (!full.startsWith(APP_DIR + path.sep) && full !== APP_DIR) return null;
  return full;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1100,
    minHeight: 700,
    title: 'Imudify — תוכנת עימוד תורנית',
    backgroundColor: '#1f1f1f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });
  win.loadURL('app://imud/index.html');
  return win;
}

let fontCache = new Map();
let fontIndex = null;

function getFonts() {
  if (fontIndex) return fontIndex;
  const fonts = scanSystemFonts({ cache: fontCache });
  const { map, missing } = resolveReplacements(fonts, TABLE);
  fontIndex = {
    fonts: fonts.map((f) => ({ family: f.family, subfamily: f.subfamily })),
    replacements: map,
    missing,
    table: TABLE
  };
  return fontIndex;
}

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    try {
      const url = new URL(request.url);
      if (url.host !== 'imud') return new Response('not found', { status: 404 });
      const rel = url.pathname === '/' ? '/index.html' : url.pathname;
      const full = safeAppPath(rel);
      if (!full) return new Response('forbidden', { status: 403 });
      if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) return new Response('not found', { status: 404 });
      const ext = path.extname(full).toLowerCase();
      const body = fs.readFileSync(full);
      return new Response(body, {
        status: 200,
        headers: { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Security-Policy': CSP }
      });
    } catch (e) {
      return new Response('error', { status: 500 });
    }
  });

  ipcMain.handle('desktop:fonts', () => getFonts());
  ipcMain.handle('desktop:font-bytes', (_ev, family) => {
    const fonts = scanSystemFonts({ cache: fontCache });
    const f = fonts.find((x) => x.family === family);
    if (!f) return null;
    try { return fs.readFileSync(f.path); } catch (e) { return null; }
  });

  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
