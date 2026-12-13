// Speichert, welche Apps installiert sind: %APPDATA%\Schmavis Creator Cloud\cloud.json
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const file = () => path.join(app.getPath('userData'), 'cloud.json');
const empty = () => ({ installed: {}, settings: { checkUpdates: true, autostart: false } });

function load() {
  try {
    const d = JSON.parse(fs.readFileSync(file(), 'utf8'));
    return { ...empty(), ...d, settings: { ...empty().settings, ...(d.settings || {}) } };
  } catch { return empty(); }
}

function save(data) {
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file() + '.tmp', JSON.stringify(data, null, 2));
    fs.renameSync(file() + '.tmp', file());
  } catch { /* nie abstürzen, nur weil gespeichert wird */ }
}

module.exports = { load, save };
