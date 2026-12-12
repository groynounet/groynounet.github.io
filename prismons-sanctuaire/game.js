// Prismons – Sanctuaire : prototype jouable façon Merge Dragons (fusion par 3, terre de l'Ombre à purifier,
// Prismons qui récoltent tout seuls). Prototype de test : un seul niveau.
const COLS = 8, ROWS = 11, SAVE = 'prismons-sanctuaire-v1';
const GOAL_PURE = 50;
const GOAL_TYPE = 'braise1'; // Brasinard (le Pyrolion reste un bonus)

// ---------- Objets ----------
const capsule = (c1, c2) => (g, s) => {
  g.save(); g.translate(s / 2, s / 2);
  const r = s * 0.36;
  g.fillStyle = '#f4f2fb'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.fill();
  const gr = g.createLinearGradient(-r, -r, r, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.fill();
  g.strokeStyle = '#3a3350'; g.lineWidth = s * 0.04; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke();
  g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(0, -r * .28); g.lineTo(r * .22, 0); g.lineTo(0, r * .28); g.lineTo(-r * .22, 0); g.closePath(); g.fill(); g.stroke();
  g.restore();
};
const gem = (n, col) => (g, s) => {
  g.save(); g.translate(s / 2, s / 2);
  const pts = [[0, -.4], [.28, -.1], [.18, .38], [-.18, .38], [-.28, -.1]];
  for (let k = 0; k < n; k++) {
    const dx = n === 1 ? 0 : (k - (n - 1) / 2) * s * 0.2, sc = n === 1 ? 1 : 0.75;
    g.beginPath(); pts.forEach(([x, y], i) => { const X = dx + x * s * sc, Y = y * s * sc + (k % 2) * s * .04; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath();
    const gr = g.createLinearGradient(-s * .3, -s * .4, s * .3, s * .4); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(1, col);
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#3a3350'; g.lineWidth = s * .035; g.stroke();
  }
  g.restore();
};
const berries = (n) => (g, s) => {
  g.save(); g.translate(s / 2, s / 2);
  if (n === 3) { g.fillStyle = '#b07a3a'; g.beginPath(); g.ellipse(0, s * .18, s * .36, s * .17, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a3350'; g.lineWidth = s * .035; g.stroke(); }
  const spots = n === 1 ? [[0, 0]] : n === 2 ? [[-.12, .06], [.12, .06], [0, -.12]] : [[-.2, 0], [0, -.06], [.2, 0], [-.1, -.2], [.1, -.2]];
  for (const [x, y] of spots) { g.fillStyle = '#d6336c'; g.beginPath(); g.arc(x * s, y * s, s * (n === 1 ? .2 : .13), 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a3350'; g.lineWidth = s * .03; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x * s - s * .04, y * s - s * .04, s * .035, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#4caf50'; g.beginPath(); g.ellipse(0, -s * .3, s * .1, s * .05, -.5, 0, Math.PI * 2); g.fill();
  g.restore();
};
const bush = (g, s) => {
  g.save(); g.translate(s / 2, s / 2);
  for (const [x, y, r] of [[-.18, .08, .22], [.18, .08, .22], [0, -.12, .26]]) { g.fillStyle = '#2f8a3a'; g.beginPath(); g.arc(x * s, y * s, r * s, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#1d4d24'; g.lineWidth = s * .03; g.stroke(); }
  for (const [x, y] of [[-.15, 0], [.12, -.1], [.05, .15], [-.05, -.22]]) { g.fillStyle = '#d6336c'; g.beginPath(); g.arc(x * s, y * s, s * .05, 0, Math.PI * 2); g.fill(); }
  g.restore();
};
const rock = (g, s) => {
  g.save(); g.translate(s / 2, s / 2);
  g.fillStyle = '#8a8396'; g.beginPath(); g.moveTo(-.36 * s, .3 * s); g.lineTo(-.28 * s, -.12 * s); g.lineTo(-.02 * s, -.32 * s); g.lineTo(.3 * s, -.16 * s); g.lineTo(.38 * s, .3 * s); g.closePath(); g.fill();
  g.strokeStyle = '#3a3350'; g.lineWidth = s * .035; g.stroke();
  g.fillStyle = '#7ad7f0'; g.beginPath(); g.moveTo(.05 * s, -.05 * s); g.lineTo(.15 * s, .12 * s); g.lineTo(-.02 * s, .14 * s); g.closePath(); g.fill(); g.stroke();
  g.restore();
};

const T = {
  capF: { nom: 'Capsule de Feu', draw: capsule('#ff9a3a', '#e0402a'), next: 'braise0', lvl: 0 },
  capE: { nom: 'Capsule d’Eau', draw: capsule('#7ad0ff', '#3a6ae0'), next: 'onde0', lvl: 0 },
  capP: { nom: 'Capsule de Plante', draw: capsule('#a6e36a', '#2f9a4a'), next: 'sylve0', lvl: 0 },
  braise0: { nom: 'Braisillon', img: 'braise0', next: 'braise1', lvl: 1, work: 3600 },
  braise1: { nom: 'Brasinard', img: 'braise1', next: 'braise2', lvl: 2, work: 2600 },
  braise2: { nom: 'Pyrolion', img: 'braise2', next: null, lvl: 3, work: 1600 },
  onde0: { nom: 'Gouttelin', img: 'onde0', next: 'onde1', lvl: 1, work: 3600 },
  onde1: { nom: 'Aquarel', img: 'onde1', next: 'onde2', lvl: 2, work: 2600 },
  onde2: { nom: 'Marévor', img: 'onde2', next: null, lvl: 3, work: 1600 },
  sylve0: { nom: 'Feuillou', img: 'sylve0', next: 'sylve1', lvl: 1, work: 3600 },
  sylve1: { nom: 'Florécor', img: 'sylve1', next: 'sylve2', lvl: 2, work: 2600 },
  sylve2: { nom: 'Sylvarok', img: 'sylve2', next: null, lvl: 3, work: 1600 },
  eclat: { nom: 'Éclat de prisme', draw: gem(1, '#9a7af0'), next: 'cristal', lvl: 0 },
  cristal: { nom: 'Cristal de prisme', draw: gem(2, '#7a5ae0'), next: 'CAPSULE', lvl: 1 },
  geode: { nom: 'Géode de prisme', draw: gem(3, '#5a3ac8'), next: 'CAPSULE', lvl: 2 },
  baie: { nom: 'Baie', draw: berries(1), next: 'grappe', lvl: 0 },
  grappe: { nom: 'Grappe de baies', draw: berries(2), next: 'panier', lvl: 1 },
  panier: { nom: 'Panier de baies', draw: berries(3), next: 'buisson', lvl: 2 },
  buisson: { nom: 'Buisson à baies', draw: bush, next: null, lvl: 3, source: 'baie', charges: 6 },
  rocher: { nom: 'Rocher de prisme', draw: rock, next: null, lvl: 3, source: 'eclat', charges: 9 },
};
const isPrismon = (t) => !!T[t]?.work;

// Rendu des icônes (une fois) : <img> pour les Prismons, dessin pour le reste.
const iconCache = {};
function icon(type) {
  const d = T[type];
  if (d.img) { const im = new Image(); im.src = `assets/${d.img}.webp`; im.alt = d.nom; return im; }
  if (!iconCache[type]) { const c = document.createElement('canvas'); c.width = c.height = 96; d.draw(c.getContext('2d'), 96); iconCache[type] = c.toDataURL(); }
  const im = new Image(); im.src = iconCache[type]; im.alt = d.nom; return im;
}

// ---------- État ----------
let S;
const idx = (x, y) => y * COLS + x;
const xy = (i) => [i % COLS, Math.floor(i / COLS)];
function newState() {
  const cells = Array.from({ length: COLS * ROWS }, () => ({ t: null, dark: true, ch: 0 }));
  // Clairière de départ (bas du plateau)
  for (let y = 7; y <= 10; y++) for (let x = 2; x <= 5; x++) cells[idx(x, y)].dark = false;
  const put = (x, y, t) => { const c = cells[idx(x, y)]; c.t = t; c.ch = T[t].charges || 0; };
  put(2, 8, 'capF'); put(4, 9, 'capF'); put(5, 7, 'capF');
  put(3, 10, 'capE'); put(5, 10, 'capE');
  put(2, 10, 'buisson'); put(5, 8, 'rocher');
  put(3, 7, 'eclat'); put(4, 7, 'eclat');
  // Dans l'Ombre : objets bloqués à libérer
  [[3, 6, 'eclat'], [1, 8, 'capF'], [6, 9, 'capE'], [1, 5, 'capP'], [2, 4, 'capP'], [6, 4, 'capP'], [0, 2, 'rocher'], [7, 6, 'buisson'],
   [4, 3, 'cristal'], [5, 2, 'cristal'], [1, 1, 'baie'], [6, 1, 'grappe'], [3, 0, 'capF'], [0, 7, 'capF'], [7, 8, 'capF'], [4, 5, 'capF'], [5, 5, 'capE'], [7, 10, 'eclat'], [0, 10, 'baie']].forEach(([x, y, t]) => put(x, y, t));
  return { cells, coins: 0, won: false };
}
function load() { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s?.cells?.length === COLS * ROWS) return s; } catch {} return newState(); }
function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch {} }

// ---------- Plateau ----------
const board = document.getElementById('board');
const cellEls = [];
const timers = new Map(); // case -> temps restant avant récolte
function sizeBoard() {
  const top = document.getElementById('top').offsetHeight + document.getElementById('bottom').offsetHeight + 40;
  const s = Math.floor(Math.min((innerWidth - 18) / COLS, (innerHeight - top) / ROWS));
  document.documentElement.style.setProperty('--cell', `${Math.max(30, s)}px`);
}
function build() {
  board.replaceChildren(); cellEls.length = 0;
  for (let i = 0; i < COLS * ROWS; i++) { const e = document.createElement('div'); e.className = 'cell'; e.dataset.i = i; board.appendChild(e); cellEls.push(e); }
  for (let i = 0; i < COLS * ROWS; i++) render(i);
  hud();
}
function render(i, anim) {
  const c = S.cells[i], e = cellEls[i];
  e.classList.toggle('dark', c.dark);
  e.replaceChildren();
  if (c.t) {
    const it = document.createElement('div'); it.className = 'item' + (c.dark ? ' locked' : '') + (anim ? ' ' + anim : '');
    it.appendChild(icon(c.t)); e.appendChild(it);
  }
}
function hud() {
  const pure = Math.round(100 * S.cells.filter((c) => !c.dark).length / S.cells.length);
  const hasPyro = S.cells.some((c) => (c.t === GOAL_TYPE || c.t === 'braise2') && !c.dark);
  document.getElementById('coins').textContent = S.coins;
  document.getElementById('pure').textContent = pure;
  document.getElementById('goal').textContent = `Objectif : faire évoluer un Brasinard ${hasPyro ? '✓' : ''} · purifier ${GOAL_PURE} % du Sanctuaire ${pure >= GOAL_PURE ? '✓' : ''}`;
  if (!S.won && hasPyro && pure >= GOAL_PURE) { S.won = true; save(); setTimeout(win, 600); }
}

// ---------- Fusion ----------
const nbrs = (i) => { const [x, y] = xy(i); return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < ROWS).map(([a, b]) => idx(a, b)); };
function group(start, type, cells = S.cells) {
  const seen = new Set([start]), q = [start];
  while (q.length) { const i = q.pop(); for (const n of nbrs(i)) if (!seen.has(n) && cells[n].t === type) { seen.add(n); q.push(n); } }
  return [...seen];
}
// 3 → 1, 5 → 2 (règle Merge Dragons) ; les objets en trop restent sur place.
const mergeCount = (n) => { const big = Math.floor(n / 5), rest = n % 5; return { results: big * 2 + (rest >= 3 ? 1 : 0), used: big * 5 + (rest >= 3 ? 3 : 0) }; };
const dist = (a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b); return Math.abs(ax - bx) + Math.abs(ay - by); };

function tryMerge(at) {
  const type = S.cells[at].t; if (!type || !T[type].next) return false;
  const g = group(at, type);
  const { results, used } = mergeCount(g.length);
  if (!results) return false;
  const consumed = g.sort((a, b) => dist(a, at) - dist(b, at)).slice(0, used);
  for (const i of consumed) { S.cells[i].t = null; S.cells[i].dark = false; }
  // purifie aussi les voisins directs de la case visée
  for (const n of nbrs(at)) S.cells[n].dark = false;
  let next = T[type].next;
  const spots = [at, ...consumed.filter((i) => i !== at)];
  for (let k = 0; k < results; k++) {
    const t = next === 'CAPSULE' ? ['capF', 'capE', 'capP'][Math.floor(Math.random() * 3)] : next;
    const i = spots[k]; S.cells[i].t = t; S.cells[i].ch = T[t].charges || 0;
  }
  S.coins += (T[type].lvl + 1) * results;
  [...new Set([...consumed, ...nbrs(at)])].forEach((i) => render(i));
  spots.slice(0, results).forEach((i) => { render(i, 'pop'); spark(i); });
  const first = S.cells[at].t;
  if (isPrismon(first) && T[first].lvl === 1 && !S.seen?.[first]) toast(`${T[first].nom} a éclos !`);
  S.seen = { ...(S.seen || {}), [first]: 1 };
  save(); hud();
  return true;
}
function spark(i) {
  const e = document.createElement('div'); e.className = 'spark';
  const s = cellEls[i].offsetWidth; Object.assign(e.style, { left: cellEls[i].offsetLeft + 'px', top: cellEls[i].offsetTop + 'px', width: s + 'px', height: s + 'px' });
  board.appendChild(e); setTimeout(() => e.remove(), 520);
}

// ---------- Glisser-déposer ----------
let drag = null;
const cellAt = (x, y) => { const el = document.elementFromPoint(x, y)?.closest('.cell'); return el ? +el.dataset.i : -1; };
function preview(from, to) {
  cellEls.forEach((e) => e.classList.remove('hl', 'bad'));
  if (to < 0 || to === from) return;
  const type = S.cells[from].t;
  const sim = S.cells.map((c, i) => ({ t: i === from ? (S.cells[to].t && !S.cells[to].dark ? S.cells[to].t : null) : c.t }));
  sim[to].t = type;
  const g = group(to, type, sim);
  const ok = T[type].next && mergeCount(g.length).results > 0;
  if (ok) g.forEach((i) => cellEls[i].classList.add('hl'));
  else if (S.cells[to].dark) cellEls[to].classList.add('bad');
}
board.addEventListener('pointerdown', (e) => {
  const i = cellAt(e.clientX, e.clientY); if (i < 0) return;
  const c = S.cells[i]; if (!c.t) return;
  if (c.dark) { toast(`${T[c.t].nom} est pris dans l’Ombre. Fusionnez à côté pour le libérer.`); return; }
  drag = { from: i, x0: e.clientX, y0: e.clientY, moved: false, ghost: null };
  board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
  if (!drag.moved) {
    drag.moved = true;
    const g = document.createElement('div'); g.className = 'ghost';
    const s = cellEls[0].offsetWidth; g.style.width = g.style.height = s + 'px';
    g.appendChild(icon(S.cells[drag.from].t)); document.body.appendChild(g); drag.ghost = g;
    cellEls[drag.from].querySelector('.item').style.opacity = .3;
  }
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  preview(drag.from, cellAt(e.clientX, e.clientY));
});
board.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const d = drag; drag = null; d.ghost?.remove();
  cellEls.forEach((el) => el.classList.remove('hl', 'bad'));
  if (!d.moved) { const c = S.cells[d.from]; info(c); return; }
  const to = cellAt(e.clientX, e.clientY);
  drop(d.from, to);
});
board.addEventListener('pointercancel', () => { drag?.ghost?.remove(); drag = null; build(); });

function drop(from, to) {
  if (to < 0 || to === from) { render(from); return false; }
  const A = S.cells[from], B = S.cells[to];
  if (B.dark && B.t) { render(from); toast('Cette case est occupée par l’Ombre.'); return false; }
  const before = JSON.stringify(S.cells);
  // déplacement ou échange
  const tmp = { t: B.t, ch: B.ch };
  B.t = A.t; B.ch = A.ch; A.t = tmp.t; A.ch = tmp.ch;
  timers.delete(from); timers.delete(to);
  const merged = tryMerge(to);
  if (!merged && B.dark) { S.cells = JSON.parse(before); render(from); render(to); toast('On ne peut poser sur l’Ombre que pour fusionner.'); return false; }
  render(from); render(to); save(); hud();
  return true;
}

// ---------- Récolte automatique ----------
function harvestTick(dt) {
  S.cells.forEach((c, i) => {
    if (!isPrismon(c.t) || c.dark) return;
    const left = (timers.get(i) ?? T[c.t].work) - dt;
    if (left > 0) { timers.set(i, left); return; }
    timers.set(i, T[c.t].work);
    const src = S.cells.map((s, j) => j).filter((j) => T[S.cells[j].t]?.source && !S.cells[j].dark && S.cells[j].ch > 0).sort((a, b) => dist(a, i) - dist(b, i))[0];
    if (src == null) return;
    const [sx, sy] = xy(src);
    const free = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
      const j = idx(x, y); if (!S.cells[j].t && !S.cells[j].dark) free.push(j);
    }
    if (!free.length) return;
    const j = free[Math.floor(Math.random() * free.length)];
    S.cells[j].t = T[S.cells[src].t].source; S.cells[j].ch = 0;
    S.cells[src].ch -= 1;
    beam(i, src);
    const it = cellEls[i].querySelector('.item'); if (it) { it.classList.remove('work'); void it.offsetWidth; it.classList.add('work'); }
    if (S.cells[src].ch <= 0) { const n = T[S.cells[src].t].nom; S.cells[src].t = null; render(src); toast(`${n} épuisé`); }
    render(j, 'pop'); save();
  });
}
function beam(a, b) {
  const ea = cellEls[a], eb = cellEls[b], s = ea.offsetWidth / 2;
  const x1 = ea.offsetLeft + s, y1 = ea.offsetTop + s, x2 = eb.offsetLeft + s, y2 = eb.offsetTop + s;
  const e = document.createElement('div'); e.className = 'beam';
  Object.assign(e.style, { left: x1 + 'px', top: y1 + 'px', width: Math.hypot(x2 - x1, y2 - y1) + 'px', transform: `rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)` });
  board.appendChild(e); setTimeout(() => e.remove(), 520);
}

// ---------- Interface ----------
function toast(msg) { document.querySelectorAll('.toast').forEach((t) => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2300); }
function info(c) {
  const d = T[c.t];
  if (isPrismon(c.t)) toast(`${d.nom} — récolte toute seule${d.next ? ` · 3 ${d.nom} = ${T[d.next].nom}` : ' · forme finale'}`);
  else if (d.source) toast(`${d.nom} — les Prismons y récoltent (${c.ch} restants)`);
  else toast(`${d.nom}${d.next ? ` · 3 = ${d.next === 'CAPSULE' ? 'une capsule' : T[d.next].nom}` : ''}`);
}
function win() {
  const m = document.createElement('div'); m.className = 'modal'; m.style.justifyContent = 'center';
  m.innerHTML = `<div class="menu"><h2>Sanctuaire purifié !</h2><p class="mt">Vous avez fait évoluer un Brasinard et chassé l’Ombre. Dans le jeu complet, ce niveau débloquerait la zone suivante. Bonus : tentez d’obtenir un Pyrolion !</p><button class="mi">Continuer à jouer</button></div>`;
  m.querySelector('button').onclick = () => m.remove(); document.body.appendChild(m);
}
document.getElementById('reset').onclick = () => { if (confirm('Recommencer le niveau depuis le début ?')) { S = newState(); timers.clear(); save(); build(); } };
document.getElementById('start').onclick = () => document.getElementById('intro').remove();

S = load();
sizeBoard(); build();
addEventListener('resize', () => { sizeBoard(); });
let last = performance.now();
setInterval(() => { const now = performance.now(); if (!document.hidden) harvestTick(now - last); last = now; hud(); }, 250);
window.__g = { get S() { return S; }, drop, tryMerge, T, mergeCount, newState: () => { S = newState(); timers.clear(); build(); } };
