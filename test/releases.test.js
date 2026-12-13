// Prüft Versionsvergleich, Auswahl der Release-Datei und das Wiederfinden von Programmen.
const assert = require('assert');
const { compareVersions, cleanVersion, pickAsset, nameMatches, pickExe } = require('../src/releases');

assert.ok(compareVersions('v1.6.1', '1.6.0') > 0);
assert.ok(compareVersions('1.10.0', '1.9.9') > 0);
assert.strictEqual(compareVersions('v2.0', '2.0.0'), 0);
assert.ok(compareVersions('0.3.1', '0.6.0') < 0);
assert.strictEqual(cleanVersion('v1.2.3'), '1.2.3');

const a = (...n) => n.map((name) => ({ name, url: 'x', size: 1 }));
assert.strictEqual(pickAsset(a('GameHub-Portable-0.3.1.exe', 'GameHub-Setup-0.3.1.exe', 'latest.yml')).kind, 'setup');
assert.strictEqual(pickAsset(a('GameHub-Portable-0.3.1.exe', 'GameHub-Setup-0.3.1.exe')).asset.name, 'GameHub-Setup-0.3.1.exe');
assert.strictEqual(pickAsset(a('Blockfront-Windows.zip')).kind, 'zip');
assert.strictEqual(pickAsset(a('Schmavis Client_0.6.0_x64_en-US.msi')).kind, 'msi');
assert.strictEqual(pickAsset(a('Apex-Career.exe', 'Apex-Career.apk')).kind, 'exe');
assert.strictEqual(pickAsset(a('App.apk', 'App.dmg', 'Source code.zip')), null);
assert.strictEqual(pickAsset([]), null);

assert.ok(nameMatches('Lumen Player', ['lumen-player']));
assert.ok(nameMatches('Königsweg', ['Koenigsweg', 'Konigsweg']) || nameMatches('Königsweg', ['Königsweg']));
assert.ok(!nameMatches('GameHub2', ['GameHub']));

assert.strictEqual(pickExe(['C:\\x\\Uninstall GameHub.exe', 'C:\\x\\GameHub.exe'], ['GameHub']), 'C:\\x\\GameHub.exe');
assert.strictEqual(pickExe(['C:\\x\\elevate.exe', 'C:\\x\\Blockfront.exe'], ['Nix']), 'C:\\x\\Blockfront.exe');
assert.strictEqual(pickExe(['C:\\x\\readme.txt'], ['x']), null);

console.log('releases: alle Tests bestanden');
