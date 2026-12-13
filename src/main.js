const { app, BrowserWindow, ipcMain, shell, Menu, nativeTheme } = require('electron');
const fs = require('fs');
const path = require('path');
const store = require('./store');
const inst = require('./installer');
const { CATALOG } = require('../renderer/catalog.js');

app.setAppUserModelId('local.schmavis.creatorcloud');
if (!app.requestSingleInstanceLock()) app.quit();

let win;
const busy = new Set();
const latest = {}; // id -> { version, page } | { error }
const appsDir = () => path.join(app.getPath('userData'), 'Apps');

function log(...a) {
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'cloud.log'), `[${new Date().toISOString()}] ${a.map(String).join(' ')}\n`); } catch {}
}

/** Katalog-App oder eigene App (mit GitHub-Repo) aus dem Fenster. */
function resolve(id, meta) {
  const c = CATALOG.find((x) => x.id === id);
  if (c) return c;
  if (meta && /^[\w.-]+\/[\w.-]+$/.test(meta.repo || '') && /^c[a-z0-9]+$/.test(id)) {
    return { id, name: String(meta.name || id).slice(0, 60), repo: meta.repo, dirs: [meta.name], exe: [meta.name] };
  }
  return null;
}

function createWindow() {
  nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 1360, height: 880, minWidth: 900, minHeight: 600, show: false,
    backgroundColor: '#07070a', title: 'Schmavis Creator Cloud',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#07070a', symbolColor: '#f3f1ec', height: 40 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  // Links öffnen sich im normalen Browser, nie im Cloud-Fenster
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(async () => {
  createWindow();
  await detect();
  if (store.load().settings.checkUpdates) checkAll().catch(() => {});
});
app.on('window-all-closed', () => app.quit());

const changed = () => win && !win.isDestroyed() && win.webContents.send('cloud:changed');

/** Erkennt Apps, die schon ohne die Cloud installiert wurden, und räumt verschwundene auf. */
async function detect() {
  const d = store.load();
  let dirty = false;
  for (const [id, rec] of Object.entries(d.installed)) {
    if (!rec.exe || !fs.existsSync(rec.exe)) { delete d.installed[id]; dirty = true; }
  }
  for (const a of CATALOG) {
    if (d.installed[a.id]) continue;
    const f = await inst.findInstalled(a).catch(() => null);
    if (f) { d.installed[a.id] = { version: null, exe: f.exe, dir: f.dir, own: null, kind: 'found', at: Date.now() }; dirty = true; }
  }
  if (dirty) { store.save(d); changed(); }
}

async function checkAll() {
  await Promise.all(CATALOG.map(async (a) => {
    try { const r = await inst.latestRelease(a.repo); latest[a.id] = { version: r.version, page: r.page }; }
    catch (e) { latest[a.id] = { error: e.message }; }
  }));
  changed();
}

ipcMain.handle('cloud:state', () => {
  const d = store.load();
  return { installed: d.installed, latest, busy: [...busy], settings: d.settings, platform: process.platform, version: app.getVersion() };
});

ipcMain.handle('cloud:check', async () => { await checkAll(); return true; });

ipcMain.handle('cloud:install', async (_e, id, meta) => {
  const a = resolve(id, meta);
  if (!a || !a.repo) return { ok: false, error: 'Diese App hat kein GitHub-Repo zum Installieren.' };
  if (process.platform !== 'win32') return { ok: false, error: 'Installieren geht nur unter Windows.' };
  if (busy.has(id)) return { ok: false, error: 'Läuft schon.' };
  busy.add(id);
  const send = (p) => win && !win.isDestroyed() && win.webContents.send('cloud:progress', { id, ...p });
  try {
    fs.mkdirSync(appsDir(), { recursive: true });
    const rec = await inst.install(a, appsDir(), send);
    const d = store.load(); d.installed[id] = rec; store.save(d);
    latest[id] = { ...(latest[id] || {}), version: rec.version };
    log('installiert', id, rec.version, rec.exe);
    return { ok: true, version: rec.version };
  } catch (e) {
    log('Fehler bei', id, e.stack || e);
    send({ phase: 'error', pct: 0, text: '' });
    return { ok: false, error: e instanceof inst.CloudError ? e.message : 'Unerwarteter Fehler: ' + e.message };
  } finally {
    busy.delete(id);
    changed();
  }
});

ipcMain.handle('cloud:launch', (_e, id) => {
  try { inst.launch(store.load().installed[id]); return { ok: true }; }
  catch (e) { return { ok: false, error: e.message }; }
});

ipcMain.handle('cloud:uninstall', async (_e, id) => {
  const d = store.load(); const rec = d.installed[id];
  if (!rec) return { ok: true };
  const ok = await inst.uninstall(rec).catch(() => false);
  if (ok) { delete d.installed[id]; store.save(d); changed(); return { ok: true }; }
  shell.openExternal('ms-settings:appsfeatures');
  return { ok: false, error: 'Bitte in den Windows-Einstellungen unter „Apps“ entfernen – sie sind jetzt geöffnet.' };
});

ipcMain.handle('cloud:folder', (_e, id) => {
  const rec = store.load().installed[id];
  if (rec && rec.dir) shell.openPath(rec.dir);
});

ipcMain.handle('cloud:release', async (_e, id, meta) => {
  const a = resolve(id, meta);
  if (a && a.repo) shell.openExternal(`https://github.com/${a.repo}/releases/latest`);
});

ipcMain.handle('app:openUrl', (_e, url) => { if (/^https?:\/\//i.test(String(url))) shell.openExternal(url); });
ipcMain.handle('app:info', () => ({ version: app.getVersion(), dir: appsDir() }));
ipcMain.handle('app:setting', (_e, key, value) => {
  const d = store.load();
  if (key === 'autostart') { d.settings.autostart = !!value; app.setLoginItemSettings({ openAtLogin: !!value }); }
  if (key === 'checkUpdates') d.settings.checkUpdates = !!value;
  store.save(d);
  return d.settings;
});
