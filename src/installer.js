// Installiert, findet, startet und entfernt Schmavis-Apps unter Windows.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const { compareVersions, cleanVersion, pickAsset, nameMatches, pickExe } = require('./releases');

const UA = { 'User-Agent': 'Schmavis-Creator-Cloud', Accept: 'application/vnd.github+json' };
const cache = new Map(); // repo -> { at, data }

class CloudError extends Error {}

/** Neuestes Release eines Repos (10 Minuten zwischengespeichert). */
async function latestRelease(repo, force = false) {
  const hit = cache.get(repo);
  if (!force && hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: UA, signal: AbortSignal.timeout(20000) });
  } catch {
    throw new CloudError('Keine Verbindung zu GitHub. Bist du online?');
  }
  if (res.status === 404) throw new CloudError('Für diese App gibt es noch kein Release auf GitHub.');
  if (res.status === 403 || res.status === 429) throw new CloudError('GitHub hat zu viele Anfragen gezählt. Versuch es in ein paar Minuten nochmal.');
  if (!res.ok) throw new CloudError(`GitHub antwortet mit Fehler ${res.status}.`);
  const j = await res.json();
  const data = {
    tag: j.tag_name, version: cleanVersion(j.tag_name), page: j.html_url, date: j.published_at,
    assets: (j.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size })),
  };
  cache.set(repo, { at: Date.now(), data });
  return data;
}

async function download(url, file, size, onProgress) {
  const res = await fetch(url, { headers: { 'User-Agent': UA['User-Agent'] } });
  if (!res.ok || !res.body) throw new CloudError(`Download fehlgeschlagen (${res.status}).`);
  const total = Number(res.headers.get('content-length')) || size || 0;
  let got = 0, last = 0;
  const body = Readable.fromWeb(res.body);
  body.on('data', (c) => {
    got += c.length;
    if (Date.now() - last > 120) { last = Date.now(); onProgress(total ? got / total : 0, got, total); }
  });
  await pipeline(body, fs.createWriteStream(file));
  onProgress(1, got, total);
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    let p;
    try { p = spawn(cmd, args, { windowsHide: true, ...opts }); } catch { return resolve(-1); }
    p.on('error', () => resolve(-1));
    p.on('exit', (code) => resolve(code ?? 0));
  });
}

const psq = (s) => `'${String(s).replace(/'/g, "''")}'`;

async function listFiles(dir, depth = 3) {
  const out = [];
  async function walk(d, n) {
    let ents = [];
    try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory() && n > 0 && !/^(locales|resources|swiftshader|node_modules)$/i.test(e.name)) await walk(p, n - 1);
      else if (e.isFile()) out.push(p);
    }
  }
  await walk(dir, depth);
  return out;
}

function roots() {
  const env = process.env;
  return [
    env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, 'Programs'),
    env.LOCALAPPDATA,
    env.ProgramFiles,
    env['ProgramFiles(x86)'],
  ].filter(Boolean);
}

/** Sucht eine bereits installierte App in den üblichen Windows-Ordnern. */
async function findInstalled(app) {
  if (process.platform !== 'win32') return null;
  for (const r of roots()) {
    let ents = [];
    try { ents = await fsp.readdir(r, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      if (!e.isDirectory() || !nameMatches(e.name, app.dirs || [app.name])) continue;
      const dir = path.join(r, e.name);
      const exe = pickExe(await listFiles(dir, 1), app.exe || [app.name]);
      if (exe) return { dir, exe };
    }
  }
  return null;
}

/**
 * Installiert (oder aktualisiert) eine App aus ihrem neuesten GitHub-Release.
 * onProgress({ phase, pct, text })
 */
async function install(app, appsDir, onProgress) {
  onProgress({ phase: 'info', pct: 0, text: 'Suche neuestes Release …' });
  const rel = await latestRelease(app.repo, true);
  const pick = pickAsset(rel.assets);
  if (!pick) throw new CloudError('Im neuesten Release gibt es keine Windows-Datei.');
  const tmp = path.join(os.tmpdir(), 'schmavis-creator-cloud');
  await fsp.mkdir(tmp, { recursive: true });
  const file = path.join(tmp, pick.asset.name);
  await download(pick.asset.url, file, pick.asset.size, (f, got, total) => {
    const mb = (n) => (n / 1048576).toFixed(1).replace('.', ',');
    onProgress({ phase: 'download', pct: Math.round(f * 85), text: total ? `${mb(got)} von ${mb(total)} MB` : `${mb(got)} MB` });
  });
  onProgress({ phase: 'install', pct: 88, text: 'Wird installiert …' });

  let found = null;
  const target = path.join(appsDir, app.id);
  if (pick.kind === 'setup') {
    // NSIS-Installer (electron-builder, Tauri) installieren mit /S still im Hintergrund.
    let code = await run(file, ['/S']);
    if (code === -1) {
      // Installer braucht Administratorrechte: Windows fragt einmal nach (UAC).
      code = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
        `$p = Start-Process -FilePath ${psq(file)} -ArgumentList '/S' -Verb RunAs -Wait -PassThru; exit $p.ExitCode`]);
    }
    found = await findInstalled(app);
    if (!found && code !== 0) {
      // Stille Installation ging nicht: normalen Installer zeigen und danach erneut suchen.
      await run(file, [], { windowsHide: false });
      found = await findInstalled(app);
    }
  } else if (pick.kind === 'msi') {
    await run('msiexec.exe', ['/i', file, '/passive', '/norestart']);
    found = await findInstalled(app);
  } else if (pick.kind === 'zip') {
    await fsp.rm(target, { recursive: true, force: true });
    await fsp.mkdir(target, { recursive: true });
    const code = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command',
      `Expand-Archive -LiteralPath ${psq(file)} -DestinationPath ${psq(target)} -Force`]);
    if (code !== 0) throw new CloudError('Das ZIP liess sich nicht entpacken.');
    const exe = pickExe(await listFiles(target, 3), app.exe || [app.name]);
    if (exe) found = { dir: path.dirname(exe), exe, own: target };
  } else {
    await fsp.mkdir(target, { recursive: true });
    const exe = path.join(target, pick.asset.name);
    await fsp.copyFile(file, exe);
    found = { dir: target, exe, own: target };
  }
  fsp.rm(file, { force: true }).catch(() => {});
  if (!found) throw new CloudError('Installiert, aber die Programmdatei wurde nicht gefunden. Starte die App einmal über das Startmenü.');
  onProgress({ phase: 'done', pct: 100, text: 'Fertig' });
  return { version: rel.version, exe: found.exe, dir: found.dir, own: found.own || null, kind: pick.kind, at: Date.now() };
}

async function uninstall(rec) {
  if (rec.own) { await fsp.rm(rec.own, { recursive: true, force: true }); return true; }
  const files = await listFiles(rec.dir, 0);
  const un = files.find((f) => /^(uninstall|unins).*\.exe$/i.test(path.basename(f)));
  if (un) { await run(un, ['/S']); return !fs.existsSync(rec.exe); }
  return false; // MSI o. Ä.: über die Windows-Einstellungen entfernen
}

function launch(rec) {
  if (!rec || !rec.exe || !fs.existsSync(rec.exe)) throw new CloudError('Die Programmdatei fehlt. Installiere die App neu.');
  const p = spawn(rec.exe, [], { cwd: path.dirname(rec.exe), detached: true, stdio: 'ignore' });
  p.on('error', () => {});
  p.unref();
}

module.exports = { latestRelease, install, uninstall, launch, findInstalled, compareVersions, CloudError };
