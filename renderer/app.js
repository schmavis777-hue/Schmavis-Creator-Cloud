/* Schmavis Creator Cloud – Fenster-Logik.
   Läuft als Desktop-App (window.cloud vom Hauptprozess) oder als Vorschau im Browser (Demo-Modus). */
(() => {
  'use strict';
  const { CATALOG, FEATURED } = window.SCC;
  const C = window.cloud || null; // null = Browser-Vorschau
  const DESK = !!C;
  if (DESK) document.body.classList.add('desk');

  const CATS = { media: 'Medien & Web', launcher: 'Launcher', games: 'Spiele', tools: 'Tools' };
  const CATC = { media: '#ff4d2e', launcher: '#3ee0b4', games: '#c6f432', tools: '#8b6cff' };
  const PI = {
    win: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 5.5l7.5-1v7H3zm8.5-1.2L21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zm8.5 0H21V21l-9.5-1.3z"/></svg>',
    android: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 9h10v8a1 1 0 01-1 1h-1v3h-2v-3h-2v3H9v-3H8a1 1 0 01-1-1zm-3 0h2v6H4zm14 0h2v6h-2zM8.2 3.6l1 1.6A6 6 0 0117 8H7a6 6 0 012.2-2.8l-1-1.6z"/></svg>',
    web: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  };
  const PN = { win: 'Windows', android: 'Android', web: 'Web' };
  const COLORS = ['#ff4d2e', '#ff5fa2', '#8b6cff', '#3ee0b4', '#e8b84a', '#c6f432', '#4aa8ff', '#ff8a3d'];

  /* ---------- Speicher: eigene Apps + Bearbeitungen (in beiden Modi), Demo-Installationen (Browser) ---------- */
  const KEY = 'schmavis-cc-v2';
  let S = { custom: [], edits: {}, inst: {} };
  try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) S = Object.assign(S, r); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  /* ---------- Zustand vom Hauptprozess ---------- */
  let M = { installed: {}, latest: {}, busy: [], settings: {} };
  const prog = {}; // id -> { pct, text }
  async function pull() { if (DESK) { M = await C.state(); M.busy.forEach((id) => { prog[id] = prog[id] || { pct: 0, text: '' }; }); } render(); }

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const ini = (n) => { const w = String(n).split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)).toUpperCase(); };
  const cmp = (a, b) => { const p = (v) => String(v || '0').replace(/^[^\d]*/, '').split(/[.\-+]/).map((x) => parseInt(x, 10) || 0); const x = p(a), y = p(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };

  const custom = (c) => ({ id: c.id, name: c.name, a: c.a || '#8b6cff', cat: c.cat || 'tools', ver: c.ver || '', icon: c.icon || '', plats: c.repo ? ['win'] : ['web'], tag: 'Eigene App', desc: c.desc || 'Eigene App.', feat: [], stack: [], repo: c.repo || '', web: c.url || '', links: c.repo ? [['GitHub', 'https://github.com/' + c.repo]] : [], own: 1 });
  const apps = () => [...CATALOG.map((a) => Object.assign({}, a, S.edits[a.id] || {})), ...S.custom.map(custom)];
  const find = (id) => apps().find((a) => a.id === id);
  const meta = (a) => (a.own ? { name: a.name, repo: a.repo } : undefined);

  /* Kann die App echt installiert werden? */
  const real = (a) => DESK && !!a.repo;
  const isInst = (a) => (real(a) ? !!M.installed[a.id] : !!S.inst[a.id]);
  const instVer = (a) => (real(a) ? (M.installed[a.id] || {}).version : S.inst[a.id]);
  const newest = (a) => (M.latest[a.id] && M.latest[a.id].version) || a.ver;
  function st(a) {
    if (prog[a.id]) return 'busy';
    if (!isInst(a)) return 'none';
    const iv = instVer(a);
    if (real(a)) return iv && M.latest[a.id] && M.latest[a.id].version && cmp(M.latest[a.id].version, iv) > 0 ? 'upd' : 'ok';
    return a.ver && iv !== a.ver ? 'upd' : 'ok';
  }

  let view = 'home', cat = null, q = '';
  const logo = (a, cls = '') => a.icon ? `<img class="${cls}" src="${esc(a.icon)}" alt="" loading="lazy">` : `<div class="mono ${cls}" style="--a:${esc(a.a)}">${esc(ini(a.name))}</div>`;
  const plats = (a) => `<span class="plat" title="${a.plats.map((p) => PN[p]).join(', ')}">${a.plats.map((p) => PI[p]).join('')}</span>`;
  const openLabel = (a) => (a.cat === 'games' ? 'Spielen' : 'Öffnen');

  function toast(a, t, bad) {
    const e = $('toast');
    e.className = 'toast' + (bad ? ' bad' : '');
    e.innerHTML = (a ? logo(a) : '') + '<span>' + esc(t) + '</span>';
    requestAnimationFrame(() => e.classList.add('on'));
    clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), bad ? 5200 : 2800);
  }

  /* ---------- Knöpfe ---------- */
  const B = (act, a, label, cls = 'b p s') => `<button class="${cls}" data-act="${act}" data-id="${esc(a.id)}">${label}</button>`;
  function progHtml(a) {
    const p = prog[a.id] || { pct: 0, text: '' };
    return `<div class="prog" style="--a:${esc(a.a)}"><div class="t"><i data-p="${esc(a.id)}" style="width:${p.pct}%"></i></div><span data-pt="${esc(a.id)}">${esc(p.text || p.pct + ' %')}</span></div>`;
  }
  function acts(a, big) {
    const s = st(a), c = big ? 'b p' : 'b p s';
    if (s === 'busy') return progHtml(a);
    if (s === 'none') return B('install', a, a.repo || !a.web ? 'Installieren' : 'Hinzufügen', c);
    const open = B('open', a, openLabel(a), c);
    if (s === 'upd') return B('update', a, 'Aktualisieren', big ? 'b g' : 'b g s') + B('open', a, openLabel(a), big ? 'b' : 'b s');
    return big ? open : open + `<button class="b s more" data-act="info" data-id="${esc(a.id)}" aria-label="Mehr zu ${esc(a.name)}"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>`;
  }
  function badge(a) {
    const s = st(a);
    if (s === 'ok') return '<span class="tag ok">Installiert</span>';
    if (s === 'upd') return '<span class="tag up">Update verfügbar</span>';
    return '';
  }
  const verText = (a) => { const iv = isInst(a) && instVer(a); const n = newest(a); return iv && cmp(n, iv) > 0 ? `v${iv} → v${n}` : `v${iv || n || '–'}`; };

  /* ---------- Startseite: Karussell ---------- */
  function hero() {
    const list = FEATURED.map(find).filter(Boolean);
    $('slides').innerHTML = list.map((a) => `<article class="slide" style="--a:${a.a}"><div><img class="ic" src="${a.icon}" alt=""><div class="kick">${CATS[a.cat]} · v${esc(newest(a))}</div><h2>${esc(a.name)}</h2><p>${esc(a.desc)}</p><div class="hrow" data-hrow="${a.id}"></div></div>${a.shot ? `<div class="shot"><img src="${a.shot}" alt="Screenshot von ${esc(a.name)}"></div>` : `<div class="big"><img src="${a.icon}" alt=""></div>`}</article>`).join('');
    $('dots').innerHTML = list.map((a, i) => `<button aria-label="${esc(a.name)}" data-dot="${i}" aria-current="${i === 0}"></button>`).join('');
  }

  /* ---------- Alles zeichnen ---------- */
  function render() {
    const all = apps(), inst = all.filter(isInst), upd = all.filter((a) => st(a) === 'upd');
    $('nAll').textContent = all.length; $('nInst').textContent = inst.length;
    $('nUpd').textContent = upd.length; $('nUpd').className = 'n' + (upd.length ? ' hot' : '');
    $('cats').innerHTML = Object.keys(CATS).map((k) => { const n = all.filter((a) => a.cat === k).length; return n ? `<button class="nv" data-cat="${k}" aria-current="${view === 'apps' && cat === k}"><span class="dot" style="background:${CATC[k]}"></span>${CATS[k]}<span class="n">${n}</span></button>` : ''; }).join('');
    document.querySelectorAll('aside>.nv[data-go]').forEach((b) => b.setAttribute('aria-current', b.dataset.go === view && !(view === 'apps' && cat)));
    $('diskT').textContent = inst.length + ' von ' + all.length + ' Apps installiert';
    $('diskB').style.width = (all.length ? inst.length / all.length * 100 : 0) + '%';
    $('diskS').textContent = upd.length ? upd.length + (upd.length === 1 ? ' Update bereit' : ' Updates bereit') : inst.length ? 'Alles aktuell' : 'Noch nichts installiert';

    const home = view === 'home' && !q, sets = view === 'set' && !q;
    $('home').hidden = !home; $('settings').hidden = !sets; $('lib').hidden = sets;
    if (home) {
      document.querySelectorAll('[data-hrow]').forEach((r) => { const a = find(r.dataset.hrow); if (a) r.innerHTML = acts(a, true) + `<button class="b" data-act="info" data-id="${a.id}">Details</button>` + plats(a); });
      $('dock').innerHTML = inst.length ? inst.map((a) => `<button class="tile" style="--a:${esc(a.a)}" data-act="open" data-id="${esc(a.id)}">${logo(a)}<span>${esc(a.name)}<small>${st(a) === 'upd' ? 'Update bereit' : openLabel(a)}</small></span></button>`).join('') : '<div class="empty">Noch keine Apps installiert. Klick unten bei einer App auf „Installieren“.</div>';
    }
    if (sets) return;
    let list = view === 'inst' ? inst : view === 'upd' ? upd : cat ? all.filter((a) => a.cat === cat) : all;
    if (q) list = all.filter((a) => [a.name, a.desc, a.tag, CATS[a.cat], ...a.plats.map((p) => PN[p]), ...a.stack, ...a.feat].join(' ').toLowerCase().includes(q));
    $('lTitle').textContent = q ? 'Suchergebnisse' : view === 'inst' ? 'Installiert' : view === 'upd' ? 'Updates' : cat ? CATS[cat] : 'Alle Apps';
    $('lSub').textContent = list.length + (list.length === 1 ? ' App' : ' Apps');
    $('list').innerHTML = list.length ? list.map((a) => `<article class="row" style="--a:${esc(a.a)}" data-act="info" data-id="${esc(a.id)}">${logo(a)}<div><h3>${esc(a.name)} ${badge(a)}</h3><p>${esc(a.desc)}</p><div class="meta">${plats(a)}<span>${CATS[a.cat] || 'Tools'}</span><span>${esc(verText(a))}</span></div></div><div class="acts">${acts(a)}</div></article>`).join('')
      : `<div class="empty">${view === 'upd' && !q ? 'Alles ist auf dem neuesten Stand.' : view === 'inst' && !q ? 'Noch nichts installiert.' : 'Keine App gefunden.'}</div>`;
    if ($('dr').classList.contains('on') && open) detail(find(open), true);
  }

  /* ---------- Aktionen ---------- */
  async function install(a, up) {
    if (prog[a.id]) return;
    prog[a.id] = { pct: 0, text: 'Startet …' }; render();
    if (real(a)) {
      const r = await C.install(a.id, meta(a));
      delete prog[a.id];
      await pull();
      if (r.ok) toast(a, `${a.name} ${up ? 'ist jetzt auf' : 'wurde installiert:'} v${r.version}`);
      else toast(a, r.error || 'Installation fehlgeschlagen', true);
      return;
    }
    // Browser-Vorschau oder App ohne Repo: nur zur Bibliothek hinzufügen
    const tick = () => {
      const p = prog[a.id]; p.pct = Math.min(100, p.pct + 6 + Math.random() * 14); p.text = Math.round(p.pct) + ' %';
      if (p.pct >= 100) { delete prog[a.id]; S.inst[a.id] = a.ver || '1'; save(); render(); toast(a, up ? a.name + ' ist aktuell' : a.name + ' wurde hinzugefügt'); return; }
      paint(a.id); setTimeout(tick, 110);
    };
    setTimeout(tick, 110);
  }
  function paint(id) {
    const p = prog[id]; if (!p) return;
    document.querySelectorAll(`[data-p="${CSS.escape(id)}"]`).forEach((i) => { i.style.width = p.pct + '%'; });
    document.querySelectorAll(`[data-pt="${CSS.escape(id)}"]`).forEach((t) => { t.textContent = p.text || p.pct + ' %'; });
  }
  if (DESK) C.onProgress((p) => { if (!prog[p.id]) { prog[p.id] = p; render(); } else { Object.assign(prog[p.id], p); paint(p.id); } });
  if (DESK) C.onState(pull);

  async function openApp(a) {
    if (real(a) && M.installed[a.id]) { const r = await C.launch(a.id); if (!r.ok) toast(a, r.error, true); else toast(a, a.name + ' startet …'); return; }
    const url = a.web || (a.links.find((l) => /website/i.test(l[0])) || [])[1] || (a.repo ? `https://github.com/${a.repo}/releases/latest` : '');
    if (!url) return;
    if (DESK) C.openUrl(url); else window.open(url, '_blank', 'noopener');
  }
  async function remove(a) {
    if (real(a)) { const r = await C.uninstall(a.id); await pull(); r.ok ? toast(a, a.name + ' wurde deinstalliert') : toast(a, r.error, true); }
    else { delete S.inst[a.id]; save(); render(); toast(a, a.name + ' wurde entfernt'); }
  }

  /* ---------- Detailansicht ---------- */
  let open = null;
  function detail(a, quiet) {
    if (!a) return;
    open = a.id;
    const s = st(a), inst = isInst(a), rec = DESK && M.installed[a.id];
    const err = DESK && M.latest[a.id] && M.latest[a.id].error;
    $('sheet').innerHTML = `<div class="dhead" style="--a:${esc(a.a)}"><button class="b x" data-close aria-label="Schliessen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6 6 18"/></svg></button>${logo(a)}<h2 id="dName">${esc(a.name)}</h2><div class="tl">${esc(a.tag)}</div>
      <div class="links">${acts(a, true)}${a.web && real(a) ? `<button class="b" data-act="web" data-id="${esc(a.id)}">Im Browser</button>` : ''}${inst && s !== 'busy' ? `<button class="b" data-act="remove" data-id="${esc(a.id)}">Deinstallieren</button>` : ''}${rec ? `<button class="b" data-act="folder" data-id="${esc(a.id)}">Ordner</button>` : ''}<button class="b" data-act="edit" data-id="${esc(a.id)}">Bearbeiten</button></div>${err && !inst ? `<div class="err">${esc(err)}</div>` : ''}</div>
      <div class="dbody" style="--a:${esc(a.a)}">
      ${a.shot ? `<div class="dshot"><img src="${a.shot}" alt="Screenshot von ${esc(a.name)}"></div>` : ''}
      <div><h3>Über die App</h3><p>${esc(a.desc)}</p></div>
      <div class="facts"><div><small>${inst ? 'Installiert' : 'Neueste Version'}</small><b>${esc(inst ? (instVer(a) || 'erkannt') : newest(a) || '–')}</b></div><div><small>Plattformen</small><b>${a.plats.map((p) => PN[p]).join(', ')}</b></div><div><small>Quelle</small><b>${a.repo ? 'GitHub' : 'Link'}</b></div></div>
      ${a.feat.length ? `<div><h3>Funktionen</h3><ul class="feat">${a.feat.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
      ${a.stack.length ? `<div><h3>Technik</h3><div class="chips">${a.stack.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>` : ''}
      <div><h3>Downloads und Links</h3><div class="links">${a.repo ? `<a class="b s" href="https://github.com/${esc(a.repo)}/releases/latest" target="_blank" rel="noopener">Release-Seite ↗</a>` : ''}${a.links.map(([t, u]) => `<a class="b s" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join('')}${a.web ? `<a class="b s" href="${esc(a.web)}" target="_blank" rel="noopener">Web-Version ↗</a>` : ''}</div></div>
      </div>`;
    if (!quiet) { $('dr').classList.add('on'); document.body.style.overflow = 'hidden'; $('sheet').querySelector('.x').focus(); }
  }
  function closeDr() { $('dr').classList.remove('on'); document.body.style.overflow = ''; open = null; }

  /* ---------- Karussell ---------- */
  const sl = $('slides'); let idx = 0;
  const go = (i) => { const n = sl.children.length; idx = (i + n) % n; sl.scrollTo({ left: idx * sl.clientWidth, behavior: 'smooth' }); };
  sl.addEventListener('scroll', () => { idx = Math.round(sl.scrollLeft / sl.clientWidth); document.querySelectorAll('[data-dot]').forEach((d) => d.setAttribute('aria-current', +d.dataset.dot === idx)); }, { passive: true });
  $('prev').onclick = () => go(idx - 1); $('next').onclick = () => go(idx + 1);
  const auto = setInterval(() => { if (!$('home').hidden && !$('dr').classList.contains('on') && !document.hidden) go(idx + 1); }, 8000);
  $('home').addEventListener('pointerenter', () => clearInterval(auto), { once: true });

  /* ---------- Klicks ---------- */
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) { closeDr(); return; }
    const d = e.target.closest('[data-dot]'); if (d) { go(+d.dataset.dot); return; }
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); view = g.dataset.go; cat = null; q = ''; $('q').value = ''; closeDr(); render(); if (view === 'set') settings(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const c = e.target.closest('[data-cat]'); if (c) { view = 'apps'; cat = c.dataset.cat; q = ''; $('q').value = ''; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (e.target.closest('a')) return;
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = find(b.dataset.id); if (!a) return;
    const t = b.dataset.act;
    if (t === 'install' || t === 'update') install(a, t === 'update');
    else if (t === 'open') openApp(a);
    else if (t === 'web') DESK ? C.openUrl(a.web) : window.open(a.web, '_blank', 'noopener');
    else if (t === 'remove') remove(a);
    else if (t === 'folder') C.folder(a.id);
    else if (t === 'edit') { closeDr(); openDlg(a); }
    else detail(a);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('dr').classList.contains('on')) closeDr();
    const tag = document.activeElement.tagName;
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); $('q').focus(); }
    if (!$('home').hidden && document.activeElement === document.body) { if (e.key === 'ArrowRight') go(idx + 1); if (e.key === 'ArrowLeft') go(idx - 1); }
  });
  $('q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); render(); });
  $('updAll').onclick = async () => {
    if (DESK) { await C.checkUpdates(); await pull(); }
    const l = apps().filter((a) => st(a) === 'upd');
    l.length ? l.forEach((a) => install(a, true)) : toast(null, 'Alle Apps sind aktuell');
  };

  /* ---------- Einstellungen ---------- */
  async function settings() {
    if (!DESK) { $('appVer').textContent = 'Browser-Vorschau'; $('appsDir').textContent = 'Nur in der Desktop-App'; return; }
    const i = await C.info(); M = await C.state();
    $('appVer').textContent = 'Version ' + i.version; $('appsDir').textContent = i.dir;
    $('sAuto').checked = !!M.settings.autostart; $('sUpd').checked = M.settings.checkUpdates !== false;
  }
  $('sAuto').onchange = (e) => DESK && C.setSetting('autostart', e.target.checked);
  $('sUpd').onchange = (e) => DESK && C.setSetting('checkUpdates', e.target.checked);
  $('checkNow').onclick = async () => {
    if (!DESK) return toast(null, 'Nur in der Desktop-App');
    $('lastCheck').textContent = 'Prüfe …'; await C.checkUpdates(); await pull();
    const n = apps().filter((a) => st(a) === 'upd').length;
    $('lastCheck').textContent = 'Zuletzt geprüft um ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }) + (n ? ` · ${n} Update${n > 1 ? 's' : ''}` : ' · alles aktuell');
  };

  /* ---------- App hinzufügen / bearbeiten ---------- */
  let ed = null, col = COLORS[0], ico = '';
  $('fC').innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  const pv = () => {
    $('fPv').innerHTML = ico ? `<img class="pv" src="${esc(ico)}" alt="">` : `<div class="mono pv" style="--a:${col}">${esc(ini($('fN').value || 'Neu'))}</div>`;
    $('fS').innerHTML = COLORS.map((c) => `<button type="button" style="background:${c}" data-c="${c}" aria-label="Farbe ${c}" aria-pressed="${c === col}"></button>`).join('');
  };
  $('fS').onclick = (e) => { const c = e.target.dataset.c; if (c) { col = c; pv(); } };
  $('fN').oninput = pv;
  $('fIco').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const im = new Image(), r = new FileReader();
    r.onload = () => { im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), s = Math.min(im.width, im.height); x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 128, 128); ico = cv.toDataURL('image/png'); pv(); }; im.src = r.result; };
    r.readAsDataURL(f);
  };
  function openDlg(a) {
    ed = a || null; col = a ? a.a : COLORS[S.custom.length % COLORS.length]; ico = a && a.own ? a.icon : '';
    $('fT').textContent = a ? a.name + ' bearbeiten' : 'App hinzufügen';
    $('fN').value = a ? a.name : ''; $('fR').value = a ? a.repo || '' : ''; $('fU').value = a ? a.web || '' : '';
    $('fC').value = a ? a.cat : 'tools'; $('fD').value = a ? a.desc : '';
    $('fR').parentElement.style.display = a && !a.own ? 'none' : '';
    $('fDel').hidden = !a; $('fDel').textContent = a && !a.own ? 'Zurücksetzen' : 'Entfernen';
    $('fIco').closest('.iconpick').style.display = a && !a.own ? 'none' : '';
    pv(); $('dlg').showModal();
  }
  $('addBtn').onclick = () => openDlg();
  $('fX').onclick = () => $('dlg').close();
  $('fDel').onclick = () => {
    const a = ed; if (!a) return;
    if (a.own) { S.custom = S.custom.filter((c) => c.id !== a.id); delete S.inst[a.id]; toast(null, a.name + ' wurde entfernt'); }
    else { delete S.edits[a.id]; toast(find(a.id), a.name + ' zurückgesetzt'); }
    save(); $('dlg').close(); render();
  };
  $('frm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = $('fU').value.trim(), repo = $('fR').value.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
    if (repo && !/^[\w.-]+\/[\w.-]+$/.test(repo)) return toast(null, 'Repo bitte als besitzer/name angeben', true);
    if (u && !/^https?:\/\//i.test(u)) return toast(null, 'Bitte einen gültigen Link angeben', true);
    if ((!ed || ed.own) && !repo && !u) return toast(null, 'Gib ein GitHub-Repo oder einen Link an', true);
    const d = { name: $('fN').value.trim(), cat: $('fC').value, desc: $('fD').value.trim(), a: col };
    if (ed && !ed.own) { S.edits[ed.id] = Object.assign({}, S.edits[ed.id], d, u ? { web: u } : {}); }
    else if (ed) { Object.assign(S.custom.find((x) => x.id === ed.id), d, { url: u, repo, icon: ico }); }
    else { S.custom.push(Object.assign({ id: 'c' + Date.now().toString(36), url: u, repo, icon: ico, ver: '' }, d)); view = 'apps'; cat = null; }
    save(); $('dlg').close(); render(); toast(find(ed ? ed.id : S.custom.at(-1).id), d.name + ' gespeichert');
  });

  $('modeNote').textContent = DESK
    ? 'Installieren lädt die neueste Windows-Version direkt aus dem GitHub-Release der App.'
    : 'Browser-Vorschau: „Installieren“ nimmt Apps nur in die Liste auf. Echte Installationen gibt es in der Windows-App.';
  hero(); pull();
})();
