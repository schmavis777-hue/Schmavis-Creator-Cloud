<p align="center"><img src="build/icon.png" width="96" alt="Schmavis Creator Cloud"></p>

<h1 align="center">Schmavis Creator Cloud</h1>

<p align="center">
  Alle Apps von <b>Schmavis Creator Studios</b> an einem Ort.<br>
  Installieren, starten und aktualisieren mit einem Klick, direkt aus den GitHub-Releases.<br>
  Für Windows, kostenlos, Open Source.
</p>

<p align="center">
  <a href="https://github.com/schmavis777-hue/Schmavis-Creator-Cloud/releases/latest"><b>Herunterladen</b></a> ·
  <a href="#selbst-bauen">Selbst bauen</a> ·
  <a href="#so-funktioniert-es">So funktioniert es</a> ·
  <a href="#english">English</a>
</p>

![Schmavis Creator Cloud](docs/screenshot.png)

## Enthaltene Apps

| | App | Was sie macht |
|---|---|---|
| <img src="renderer/assets/icons/lumen-player.png" width="32"> | **[Lumen Player](https://github.com/schmavis777-hue/Lumen-Player)** | Mediaplayer mit FFmpeg, DVD, YouTube und Downloads |
| <img src="renderer/assets/icons/lumen-browser.png" width="32"> | **[Lumen Browser](https://github.com/schmavis777-hue/Lumen-Browser)** | Browser mit Startseite, Erweiterungen und Werbeblocker |
| <img src="renderer/assets/icons/gamehub.png" width="32"> | **[GameHub](https://github.com/schmavis777-hue/GameHub)** | Alle PC-Spiele aus fünf Launchern in einer Bibliothek |
| <img src="renderer/assets/icons/schmavis-client.png" width="32"> | **[Schmavis Client](https://github.com/schmavis777-hue/Schmavis-Client)** | Minecraft-Launcher mit Profilen, Mods und Skins |
| <img src="renderer/assets/icons/blockfront.png" width="32"> | **[Blockfront](https://github.com/schmavis777-hue/Blockfront-Shooter)** | 3D-Shooter in einer Blockwelt mit Kampagne und PvP |
| <img src="renderer/assets/icons/koenigsweg.png" width="32"> | **[Königsweg](https://github.com/schmavis777-hue/Koenigsweg-Chess-Offline)** | Schach mit 60 Bots, Eröffnungstraining und Coach |
| <img src="renderer/assets/icons/apex.svg" width="32"> | **[Apex Career](https://github.com/schmavis777-hue/Apex-Career-Game)** | 2D-Karriere-Rennspiel von F3 bis Formel 1 |
| <img src="renderer/assets/icons/glimmertief.png" width="32"> | **[Glimmertief](https://github.com/schmavis777-hue/Glimmerdeep)** | 2D-Metroidvania mit 12 Gebieten, 40 Bossen und Grafik bis 4K |

## Funktionen

- **Ein Klick zum Installieren.** Die Cloud holt die neueste Windows-Datei aus dem GitHub-Release der App und installiert sie im Hintergrund.
- **Updates auf einen Blick.** Beim Start vergleicht die Cloud deine Versionen mit GitHub. Mit **Alle aktualisieren** bringst du alles auf den neuesten Stand.
- **Erkennt vorhandene Apps.** Was du schon vorher installiert hast, taucht automatisch als installiert auf.
- **Starten, Ordner öffnen, deinstallieren** direkt aus der Cloud.
- **Eigene Apps hinzufügen.** Gib einfach ein GitHub-Repo an (`besitzer/name`), dann lässt sich auch dein neues Projekt installieren. Oder nur einen Link für Web-Apps.
- **Startseite mit Karussell**, Kategorien, Suche (Taste <kbd>/</kbd>) und Detailansicht mit Funktionen, Screenshots und Links.
- **Mit Windows starten** und **Update-Prüfung** in den Einstellungen.

## Installieren

1. Unter [Releases](https://github.com/schmavis777-hue/Schmavis-Creator-Cloud/releases/latest) die Datei `Schmavis-Creator-Cloud-Setup-1.0.0.exe` herunterladen. (Noch kein Release da? Dann mit `build.bat` selbst bauen, siehe unten.)
2. Doppelklick und den Schritten folgen. Danach liegt die Cloud im Startmenü und auf dem Desktop.
3. Keine Lust auf Installation? `Schmavis-Creator-Cloud-Portable-1.0.0.exe` läuft direkt.

> Windows SmartScreen meldet „Unbekannter Herausgeber“, weil die Datei nicht signiert ist. Auf **Weitere Informationen → Trotzdem ausführen** klicken.

## Selbst bauen

Du brauchst nur [Node.js LTS](https://nodejs.org).

1. Repo herunterladen (grüner Knopf **Code → Download ZIP**) und entpacken, oder:
   ```
   git clone https://github.com/schmavis777-hue/Schmavis-Creator-Cloud.git
   ```
2. **`build.bat`** doppelklicken. Das Skript
   - prüft, ob Node.js da ist,
   - installiert die Abhängigkeiten (`npm install`),
   - führt die Tests aus (`npm test`),
   - baut den Installer mit electron-builder.
3. Fertig: Der Ordner `dist` öffnet sich mit dem Setup und der Portable-Version.

Zum Ausprobieren ohne Build: **`start.bat`** doppelklicken (oder `npm install` und `npm start`).

### Release veröffentlichen

1. In `package.json` die `version` erhöhen und `build.bat` ausführen.
2. Auf GitHub **Releases → Draft a new release**, Tag z. B. `v1.0.0`.
3. Beide Dateien aus `dist` hochladen und veröffentlichen.

So funktioniert es auch für jede andere Schmavis-App: Sobald ihr Release eine Windows-Datei hat, kann die Cloud sie installieren und aktualisieren.

**Fehler „Cannot create symbolic link“?** `build.bat` per Rechtsklick **Als Administrator ausführen** oder in Windows unter *Einstellungen → System → Für Entwickler* den Entwicklermodus einschalten.

## So funktioniert es

Beim Klick auf **Installieren** fragt die Cloud GitHub nach dem neuesten Release der App und nimmt die passende Windows-Datei:

| Datei im Release | Was die Cloud macht |
|---|---|
| `…Setup….exe` | Installer still mit `/S` ausführen (fragt nur bei Bedarf nach Administratorrechten) |
| `….msi` | Mit `msiexec /passive` installieren |
| `…Windows.zip` | In den Cloud-Ordner entpacken |
| sonstige `.exe` | Als portable App in den Cloud-Ordner kopieren |

Danach sucht die Cloud die Programmdatei und merkt sich Pfad und Version in `%APPDATA%\Schmavis Creator Cloud\cloud.json`. Entpackte und portable Apps liegen in `%APPDATA%\Schmavis Creator Cloud\Apps`.

Damit eine App installierbar ist, braucht ihr GitHub-Repo also nur ein **Release mit einer Windows-Datei**.

### Eine neue App in den Katalog aufnehmen

Alle Apps stehen in [`renderer/catalog.js`](renderer/catalog.js). Einen Eintrag kopieren, anpassen, Logo nach `renderer/assets/icons/` legen, fertig. `npm test` prüft, ob alles vollständig ist.

## Projektaufbau

```
build.bat              Installer bauen (Doppelklick)
start.bat              App ohne Build starten
src/main.js            Hauptprozess: Fenster, Installieren, Starten, Updates
src/installer.js       Download aus GitHub-Releases, Installation, Deinstallation
src/releases.js        Versionsvergleich und Auswahl der Release-Datei
src/store.js           Merkt sich installierte Apps
src/preload.js         Sichere Brücke zwischen Fenster und Hauptprozess
renderer/              Oberfläche (HTML, CSS, JS) und alle Logos, Schriften, Screenshots
renderer/catalog.js    Liste aller Apps
test/                  Tests für Katalog und Release-Logik
build/icon.png         Programm-Icon
```

Gebaut mit Electron 33 und electron-builder. Schriften: Bricolage Grotesque und Atkinson Hyperlegible.

## English

**Schmavis Creator Cloud** is one place for every app by Schmavis Creator Studios: install, launch and update them with one click, straight from their GitHub releases. It works much like Adobe Creative Cloud.

- **Install:** download `Schmavis-Creator-Cloud-Setup-1.0.0.exe` from [Releases](https://github.com/schmavis777-hue/Schmavis-Creator-Cloud/releases/latest).
- **Build it yourself:** install [Node.js LTS](https://nodejs.org) and double-click `build.bat`. The installer appears in `dist`.
- **Try it without building:** double-click `start.bat`.
- **Add your own app:** click *App hinzufügen* and enter a GitHub repo as `owner/name`. Its latest release needs a Windows file (`Setup.exe`, `.msi`, `.zip` or `.exe`).

## Lizenz

[MIT](LICENSE) © 2026 schmavis777-hue
