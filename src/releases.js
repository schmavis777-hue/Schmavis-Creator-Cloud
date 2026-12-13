// Reine Hilfsfunktionen ohne Electron – werden auch von den Tests benutzt.

/** "v1.6.0" -> [1,6,0]; vergleicht zwei Versionen. >0 wenn a neuer ist. */
function compareVersions(a, b) {
  const p = (v) => String(v || '0').replace(/^[^\d]*/, '').split(/[.\-+]/).map((x) => parseInt(x, 10) || 0);
  const x = p(a), y = p(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d;
  }
  return 0;
}

const cleanVersion = (tag) => String(tag || '').replace(/^[^\d]*/, '') || String(tag || '');

/**
 * Sucht im Release die passende Windows-Datei.
 * Reihenfolge: Setup-Installer (.exe/.msi) -> ZIP für Windows -> sonstige .exe (portable).
 */
function pickAsset(assets) {
  const list = (assets || []).filter((a) => a && a.name && !/(android|\.apk$|mac|darwin|\.dmg$|linux|\.appimage$|\.deb$|\.rpm$|\.blockmap$|\.yml$|\.sig$|source)/i.test(a.name));
  const find = (re) => list.find((a) => re.test(a.name));
  let a;
  if ((a = find(/setup.*\.exe$/i) || find(/install.*\.exe$/i))) return { asset: a, kind: 'setup' };
  if ((a = find(/\.msi$/i))) return { asset: a, kind: 'msi' };
  if ((a = find(/win.*\.zip$/i) || find(/\.zip$/i))) return { asset: a, kind: 'zip' };
  if ((a = find(/\.exe$/i))) return { asset: a, kind: 'exe' };
  return null;
}

/** Prüft, ob ein Ordnername zu einer App passt ("Lumen Player" == "lumen-player"). */
function nameMatches(folder, names) {
  const n = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const f = n(folder);
  return (names || []).some((x) => n(x) === f);
}

/** Wählt aus einer Liste von .exe-Dateien das eigentliche Programm (kein Uninstaller, kein Updater). */
function pickExe(files, names) {
  const exes = files.filter((f) => /\.exe$/i.test(f) && !/(unins|uninstall|update|crashpad|elevate|squirrel|vc_redist)/i.test(f));
  const base = (f) => f.split(/[\\/]/).pop().replace(/\.exe$/i, '');
  return exes.find((f) => nameMatches(base(f), names)) || exes[0] || null;
}

module.exports = { compareVersions, cleanVersion, pickAsset, nameMatches, pickExe };
