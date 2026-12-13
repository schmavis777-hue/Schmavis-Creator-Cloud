// Prüft, dass jede App im Katalog vollständig ist und ihre Bilder existieren.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { CATALOG, FEATURED } = require('../renderer/catalog.js');

const ids = new Set();
for (const a of CATALOG) {
  for (const k of ['id', 'name', 'a', 'cat', 'icon', 'repo', 'tag', 'desc']) assert.ok(a[k], `${a.id || '?'}: Feld "${k}" fehlt`);
  assert.ok(!ids.has(a.id), `doppelte id ${a.id}`); ids.add(a.id);
  assert.match(a.repo, /^[\w.-]+\/[\w.-]+$/, `${a.id}: repo muss besitzer/name sein`);
  assert.ok(Array.isArray(a.dirs) && a.dirs.length, `${a.id}: dirs fehlt`);
  for (const f of [a.icon, a.shot].filter(Boolean)) assert.ok(fs.existsSync(path.join(__dirname, '..', 'renderer', f)), `${a.id}: Bild fehlt: ${f}`);
}
for (const id of FEATURED) assert.ok(ids.has(id), `FEATURED nennt unbekannte App ${id}`);
console.log(`catalog: ${CATALOG.length} Apps geprüft`);
