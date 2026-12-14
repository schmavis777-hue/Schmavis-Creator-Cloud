/* Alle Schmavis-Apps, die die Creator Cloud kennt.
   Diese Datei wird vom Fenster (renderer) und vom Hauptprozess (src/installer.js) gelesen.
   Neue App? Einfach einen Eintrag hinzufügen – mehr braucht es nicht.

   repo      GitHub-Repo, aus dessen neuestem Release installiert wird
   dirs      Ordnernamen, unter denen Windows die App nach der Installation ablegt
   exe       Name der Programmdatei (ohne .exe), damit die Cloud sie wiederfindet
   web       Adresse, falls die App auch im Browser läuft
*/
(function (root) {
  const GH = 'https://github.com/schmavis777-hue/';
  const CATALOG = [
    {
      id: 'lumen-player', name: 'Lumen Player', a: '#ff4d2e', cat: 'media', ver: '1.6.0',
      icon: 'assets/icons/lumen-player.png', shot: 'assets/shots/lp-player.webp', plats: ['win', 'android'],
      repo: 'schmavis777-hue/Lumen-Player', dirs: ['Lumen Player', 'lumen-player'], exe: ['Lumen Player', 'Lumen'],
      tag: 'Jedes Format. Jedes Video.',
      desc: 'Mediaplayer für Windows und Android mit eingebautem FFmpeg. Spielt praktisch jedes Video- und Audioformat, liest DVDs, zeigt YouTube direkt im Player und lädt Videos, Musik und ganze Playlists herunter.',
      feat: ['Hardware-Wiedergabe für H.264, HEVC, AV1 – alles andere wandelt FFmpeg live um', 'DVDs mit Hauptfilm-Start, Ton- und Untertitelwahl', 'YouTube mit Kanalseiten, Playlists und Qualität bis 4K', 'Downloads als MP4/MKV bis 4K oder MP3 mit 320 kbit/s', '10-Band-Equalizer, Nachtmodus, Lautstärke bis 200 %'],
      stack: ['Electron', 'FFmpeg', 'yt-dlp', 'Android'],
      links: [['GitHub', GH + 'Lumen-Player']]
    },
    {
      id: 'lumen-browser', name: 'Lumen Browser', a: '#ff8a3d', cat: 'media', ver: '1.1.0',
      icon: 'assets/icons/lumen-browser.png', shot: 'assets/shots/lb-start.webp', plats: ['win', 'android'],
      repo: 'schmavis777-hue/Lumen-Browser', dirs: ['Lumen Browser', 'lumen-browser'], exe: ['Lumen Browser'],
      tag: 'Dein Browser. Deine Bühne.',
      desc: 'Eigener Browser im Lumen-Design mit Startseite, Tabs, Lesezeichen, News, Chrome-Erweiterungen, Werbeblocker und eingebautem Lumen Player.',
      feat: ['Startseite mit Uhr, Schnellzugriff und neun Suchmaschinen', 'Erweiterungen aus dem Chrome Web Store', 'Eingebauter Werbeblocker, pro Website abschaltbar', 'Eigene News aus frei wählbaren RSS-Quellen', 'Passwörter verschlüsselt und nur auf deinem PC'],
      stack: ['Electron', 'Chromium', 'Ghostery Adblocker', 'Kotlin'],
      links: [['GitHub', GH + 'Lumen-Browser']]
    },
    {
      id: 'gamehub', name: 'GameHub', a: '#3ee0b4', cat: 'launcher', ver: '0.3.1',
      icon: 'assets/icons/gamehub.png', shot: 'assets/shots/gh-library.webp', plats: ['win', 'android'],
      repo: 'schmavis777-hue/GameHub', dirs: ['GameHub', 'gamehub'], exe: ['GameHub'],
      tag: 'Alle Spiele. Eine Bibliothek.',
      desc: 'Alle PC-Spiele aus Steam, Epic Games, GOG, EA app und Ubisoft Connect in einer Bibliothek – dazu ein eingebauter Minecraft-Launcher mit Profilen, Mods und Skins.',
      feat: ['Erkennt installierte Spiele automatisch', 'Starten, installieren und aktualisieren über den passenden Launcher', 'Shop-Fenster mit allen fünf Stores in Tabs', 'Minecraft mit Profilen, Mod-Loadern, Modrinth und Skins', 'Android-Version mit rund 130 KB'],
      stack: ['Electron', 'Java', 'Modrinth API', 'MIT'],
      links: [['Website', 'https://gamehublauncher.netlify.app/'], ['Android-APK', GH + 'GameHub/releases/download/android/GameHub-Android.apk'], ['GitHub', GH + 'GameHub']]
    },
    {
      id: 'schmavis-client', name: 'Schmavis Client', a: '#8b6cff', cat: 'launcher', ver: '0.6.0',
      icon: 'assets/icons/schmavis-client.png', shot: 'assets/shots/gh-minecraft.webp', plats: ['win'],
      repo: 'schmavis777-hue/Schmavis-Client', dirs: ['Schmavis Client', 'schmavis-client'], exe: ['Schmavis Client', 'schmavis-client'],
      tag: 'Minecraft, wie du es willst.',
      desc: 'Desktop-Launcher für Minecraft: Java Edition, gebaut mit Tauri 2, Rust und React. Getrennte Profile für Vanilla, Fabric, Quilt, Forge und NeoForge, Mods und Modpacks von Modrinth.',
      feat: ['Profile mit eigenem Spielordner für fünf Mod-Loader', 'Lädt Minecraft und die passende Java-Version automatisch', 'Microsoft-Anmeldung im normalen Browser, du bleibst angemeldet', 'Modrinth-Suche für Mods, Shader und Modpacks', 'Skins ansehen und hochladen'],
      stack: ['Tauri 2', 'Rust', 'React', 'TypeScript'],
      links: [['Website', 'https://schmavisclient.netlify.app/'], ['GitHub', GH + 'Schmavis-Client']]
    },
    {
      id: 'blockfront', name: 'Blockfront', a: '#5c9a36', cat: 'games', ver: '1.0.0',
      icon: 'assets/icons/blockfront.png', plats: ['win', 'web'],
      repo: 'schmavis777-hue/Blockfront-Shooter', dirs: ['Blockfront'], exe: ['Blockfront'],
      tag: 'Das Raster wehrt sich.',
      desc: '3D-Ego-Shooter in einer Blockwelt: eine vertonte Kampagne mit 16 Missionen gegen Steinroboter, Drohnen und zwei Riesenbosse, dazu Online-PvP mit Freunden im Netzwerk.',
      feat: ['Story-Kampagne in zwei Kapiteln mit 16 Missionen', 'Acht Waffen, Granaten und zerstörbare Blöcke', 'Online-PvP: jede Blockfront.exe ist zugleich ein Server', 'Sonnige Blockwelt mit Schatten, Regen und Nachtmissionen'],
      stack: ['Go', 'Three.js', 'WebSockets'],
      links: [['GitHub', GH + 'Blockfront-Shooter']]
    },
    {
      id: 'koenigsweg', name: 'Königsweg', a: '#e8b84a', cat: 'games', ver: '1.0.0',
      icon: 'assets/icons/koenigsweg.png', plats: ['win', 'android', 'web'],
      repo: 'schmavis777-hue/Koenigsweg-Chess-Offline', dirs: ['Königsweg', 'Koenigsweg', 'koenigsweg'], exe: ['Königsweg', 'Koenigsweg'],
      web: 'https://koenigswegchess.netlify.app',
      tag: 'Schach. Komplett offline.',
      desc: 'Schach-App mit 60 Bots, 18 Charakter-Bots, Eröffnungstraining, Partie-Analyse und einem Coach mit Stimme – ganz ohne Konto oder Server.',
      feat: ['60 Bots von 150 bis 3000 Elo plus 18 Charakter-Bots', 'Bullet, Blitz und Schnellschach mit Premoves', 'Rund 12’900 Eröffnungslinien in 490 Karten', 'Partie-Analyse von „brillant“ bis „Patzer“', 'Sieben Coach-Persönlichkeiten mit Sprachausgabe'],
      stack: ['Vanilla JS', 'Electron', 'Android'],
      links: [['GitHub', GH + 'Koenigsweg-Chess-Offline']]
    },
    {
      id: 'apex', name: 'Apex Career', a: '#c6f432', cat: 'games', ver: '2.6.0',
      icon: 'assets/icons/apex.svg', plats: ['win', 'android'],
      repo: 'schmavis777-hue/Apex-Career-Game', dirs: ['Apex Career', 'apex-career'], exe: ['Apex Career'],
      tag: 'Vom Nachwuchs in die Königsklasse.',
      desc: '2D-Karriere-Rennspiel durch F3, F2, F1 und Formel E: Training, Qualifying und Rennen mit Reifen, Wetter, Boxenstopps und Safety-Car.',
      feat: ['Vier Serien mit Teams, Fahrern und Aufstieg', 'Prozedurale Strecken oder echte Layouts', 'KI-Gegner, Reifenverschleiss, Wetter und Safety-Car', 'Android mit Touch-Tasten oder Neigungssteuerung'],
      stack: ['Vanilla JS', 'Canvas 2D', 'Electron', 'Android WebView'],
      links: [['GitHub', GH + 'Apex-Career-Game']]
    },
    {
      id: 'glimmertief', name: 'Glimmertief', a: '#ff9a52', cat: 'games', ver: '1.3.0',
      icon: 'assets/icons/glimmertief.png', shot: 'assets/shots/gt-garden.webp', plats: ['win'],
      repo: 'schmavis777-hue/Glimmerdeep', dirs: ['Glimmertief', 'glimmertief'], exe: ['Glimmertief'],
      tag: 'Ein einziger Funke genügt.',
      desc: 'Atmosphärisches 2D-Metroidvania: Als Funke, die letzte wandernde Glut, erkundest du zwölf unterirdische Reiche, bezwingst 40 Wächter und entzündest das erloschene Urlicht neu.',
      feat: ['12 handgezeichnete Gebiete mit rund 250 Räumen', '40 Bosse, Echohalle mit Boss-Rush und Bestzeiten', 'Sprint, Wandsprung, Doppelsprung und Lichtschlag freischalten', '24 Talismane, Händlerin, Kartografin und Kreaturenbuch', 'Grafik bis 4K, Controller, frei belegbare Tasten, Deutsch und Englisch'],
      stack: ['Electron', 'Canvas 2D', 'Web Audio', 'Vanilla JS'],
      links: [['GitHub', GH + 'Glimmerdeep']]
    }
  ];
  const FEATURED = ['lumen-player', 'gamehub', 'lumen-browser', 'blockfront', 'glimmertief', 'koenigsweg', 'schmavis-client', 'apex'];
  if (typeof module !== 'undefined' && module.exports) module.exports = { CATALOG, FEATURED };
  else root.SCC = { CATALOG, FEATURED };
})(typeof window !== 'undefined' ? window : globalThis);
