// Contrats du jour et de la semaine, et la boutique des sceaux.
import * as L from './loot.js';
import { PORTES } from './histoire.js';
import { RITES, APPELS, GEMMES, gemmes, infoRune, image, coulG, nomG, effetG, gemmeAuHasard, runeAuHasard } from './gemmes.js';
const { min, max, floor, round, random } = Math, C = '#ffb45a';
const BI = { foret: 'neige', bourg: 'bourg', marais: 'marais', citadelle: 'citadelle', desert: 'verre', biblio: 'encre' };
// ev : événement suivi ; f : condition ; si : disponible ou non
const M = {
  tuer: { t: 'Vaincs 150 ennemis', n: 150, ev: 'tuer' }, elite: { t: 'Vaincs 8 élites', n: 8, ev: 'elite' }, coffre: { t: 'Ouvre 4 coffres', n: 4, ev: 'coffre' }, boss: { t: 'Bats 3 boss, n’importe où', n: 3, ev: 'boss' },
  sec: { t: 'Bats un boss sans boire une seule potion', n: 1, ev: 'boss', f: (d) => d.sec }, comp: { t: 'Utilise 60 compétences', n: 60, ev: 'comp' }, fusion: { t: 'Fusionne 3 gemmes', n: 3, ev: 'fusion' }, recycle: { t: 'Recycle 20 objets', n: 20, ev: 'recycle' },
  terres: { t: 'Bats le boss des Terres mortes', n: 1, ev: 'boss', f: (d) => d.lieu === 'terres' }, echo: { t: 'Bats un boss renforcé au grand miroir', n: 1, ev: 'echo', si: (H) => H.chap >= 3 }, abime: { t: 'Réussis un palier de l’Abîme à temps', n: 1, ev: 'abime', si: (H) => H.chap >= 4 && H.abMax > 0 },
  spec: { t: 'Vaincs 12 ennemis spéciaux (nom affiché)', n: 12, ev: 'tuer', f: (d) => d.spec, si: (H) => H.niv >= 8 },
};
for (const p in BI) { M['bi_' + p] = { t: 'Vaincs 80 ennemis dans ce lieu : ' + PORTES[p].nom, n: 80, ev: 'tuer', f: (d) => d.biome === BI[p] && d.lieu !== 'terres', si: (H) => !!H.portes[p] }; M['bo_' + p] = { t: 'Bats le boss derrière cette porte : ' + PORTES[p].nom, n: 1, ev: 'boss', f: (d) => d.biome === BI[p] && d.lieu === 'porte', si: (H) => !!H.portes[p] }; }
const W = { boss: { t: 'Bats 12 boss, n’importe où', n: 12, ev: 'boss' }, elite: { t: 'Vaincs 50 élites', n: 50, ev: 'elite' }, tuer: { t: 'Vaincs 1 200 ennemis', n: 1200, ev: 'tuer' }, terres: { t: 'Bats 5 fois le boss des Terres mortes', n: 5, ev: 'boss', f: (d) => d.lieu === 'terres' }, porte: { t: 'Termine 8 portes en battant leur boss', n: 8, ev: 'boss', f: (d) => d.lieu === 'porte' } };
export const jour = (d = new Date()) => floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const sem = (j) => floor((j + 3) / 7); // la semaine commence le lundi
const alea = (g) => () => { g = (g * 1664525 + 1013904223) >>> 0; return g / 4294967296; };
export function contrats(H) {
  const c = (H.ct = Object.assign({ j: 0, l: [], s: 0, fait: {}, w: null }, H.ct || {})), j = jour(); if (H.chap < 2) return c;
  if (j > c.j) { for (let d = max(c.j + 1, j - 2); d <= j && c.l.length <= 6; d++) { c.j = d; const r = alea(d * 7919 + 13), K = Object.keys(M).filter((k) => !M[k].si || M[k].si(H)), ici = []; for (let i = 0; i < 3; i++) { let k, g = 0; do k = K[floor(r() * K.length)]; while (g++ < 40 && (ici.some((x) => M[x].ev === M[k].ev && M[x].n === M[k].n) || ici.includes(k) || c.l.some((x) => x.k === k))); ici.push(k); c.l.push({ k, n: 0, d }); } } for (const d in c.fait) if (+d < j - 90) delete c.fait[d]; }
  const s = sem(j); if (!c.w || (c.w.s < s && !(c.w.n >= W[c.w.k].n && !c.w.pris))) { const K = Object.keys(W); c.w = { s, k: K[s % K.length], n: 0 }; }
  return c;
}
export function suitContrats(H, ev, d, dit) {
  if (H.chap < 2) return; const c = contrats(H), va = (x, D) => { if (D.ev !== ev || x.n >= D.n || (D.f && !D.f(d))) return; x.n++; if (x.n >= D.n) dit(D.t); };
  for (const x of c.l) if (M[x.k]) va(x, M[x.k]); if (c.w && !c.w.pris) va(c.w, W[c.w.k]);
}
export const prets = (H) => { if (H.chap < 2) return 0; const c = contrats(H); return c.l.filter((x) => x.n >= M[x.k].n).length + (c.w.n >= W[c.w.k].n && !c.w.pris ? 1 : 0); };
export const ecransContrats = {
  contrats(m) {
    const { H } = this.j, c = contrats(H), j = jour(), D = W[c.w.k], fini = c.w.n >= D.n, reste = 7 - ((j + 3) % 7), nj = (d) => (d === j ? 'Aujourd’hui' : d === j - 1 ? 'Hier' : 'Plus ancien');
    const ligne = (x, i) => { const d = M[x.k], ok = x.n >= d.n; return `<div class="ct ${ok ? 'ok' : ''}"><div><small>${nj(x.d)}</small><b>${d.t}</b><div class="cobar"><i style="width:${100 * min(1, x.n / d.n)}%;background:${C}"></i></div></div>${ok ? `<button class="prim" data-a="ktpr" data-v="${i}">Récompense</button>` : `<em>${x.n} / ${d.n}</em>`}</div>`; };
    this.ouvre(`${this.tete('Contrats')}<div class="defile">${m ? `<div class="pouv" style="--c:${C}">${m}</div>` : ''}<p>Tu as <b style="color:${C}">${c.s} sceau${c.s > 1 ? 'x' : ''}</b>. Les contrats non faits restent, jusqu’à neuf en attente.</p>
    ${c.l.map(ligne).join('') || '<p>Tout est fait. Trois nouveaux contrats arrivent demain.</p>'}
    <p style="color:var(--doux);font-size:15px">Chaque contrat : 1 sceau, des éclats et une gemme. Les trois d’un même jour : 2 sceaux de plus et une rune.</p>
    <h3 class="sst">Grand contrat</h3><div class="ct ${fini && !c.w.pris ? 'ok' : ''}"><div><small>${c.w.pris ? `Le prochain arrive dans ${reste} jour${reste > 1 ? 's' : ''}` : `Encore ${reste} jour${reste > 1 ? 's' : ''}`}</small><b>${D.t}</b><div class="cobar"><i style="width:${100 * min(1, c.w.n / D.n)}%;background:#ff8fc4"></i></div></div>${c.w.pris ? '<em>Fait</em>' : fini ? '<button class="prim" data-a="ktw">Récompense</button>' : `<em>${c.w.n} / ${D.n}</em>`}</div><p style="color:var(--doux);font-size:15px">10 sceaux et le trésor de boss de ton choix.</p></div>
    <div class="bas"><button class="prim" data-a="ktb">Dépenser mes sceaux</button></div>`, 'sac', true);
  },
  sceaux(m) {
    const { H } = this.j, s = contrats(H).s, l = (k, p, t, x) => `<button class="don co" data-a="ktc" data-v="${k}" style="--c:${C}" ${s < p ? 'disabled' : ''}><b>${t}<em>${p}</em></b><span>${x}</span></button>`;
    this.ouvre(`<div class="tete"><button class="ferme" data-a="contrats">Retour</button><h2>Sceaux : ${s}</h2></div><div class="defile">${m ? `<div class="pouv" style="--c:${C}">${m}</div>` : ''}${l('rune', PRIX.rune, 'Une rune', 'Celle que tu veux.')}${l('gemme', PRIX.gemme, 'Une gemme royale', 'La plus belle taille, au choix.')}${l('leg', PRIX.leg, 'Un légendaire', 'Pour l’emplacement que tu choisis.')}${l('maj', PRIX.maj, 'Un affixe majeur ★', 'Une ligne d’un objet porté vaut une fois et demie plus.')}${l('myt', PRIX.myt, 'Un mythique', 'Celui que tu veux, à coup sûr.')}</div>`, 'sac', true);
  },
  choixSceau(k) {
    const { H } = this.j, b = (v, t, x, c, im = '') => `<button class="don ${im ? 'gs' : ''}" data-a="ktv" data-v="${k}|${v}" style="--c:${c}">${im}${im ? '<span>' : ''}<b>${t}</b>${im ? '' : '<span>'}${x}</span></button>`; let l = '', t = '';
    if (k === 'rune') { t = 'Quelle rune ?'; l = [...Object.keys(RITES), ...Object.keys(APPELS)].map((r) => 'r_' + r).map((r) => b(r, `${nomG(r)}${gemmes(H)[r] ? ` (tu en as ${gemmes(H)[r]})` : ''}`, effetG(r), coulG(r), image(r, 40))).join(''); }
    if (k === 'gemme') { t = 'Quelle gemme ?'; l = Object.keys(GEMMES).map((g) => b(g + 5, nomG(g + 5), `Arme : ${effetG(g + 5, 'arme')}<br>Armure : ${effetG(g + 5, 'armure')}<br>Bijou : ${effetG(g + 5, 'anneau')}`, coulG(g + 5), image(g + 5, 40))).join(''); }
    if (k === 'leg') { t = 'Quel emplacement ?'; l = L.EMPLACEMENTS.map((e) => b(e.id, e.nom, `Légendaire de niveau ${H.niv + 1}`, L.RARETES[3].coul)).join(''); }
    if (k === 'maj') { t = 'Quelle ligne ?'; l = L.EMPLACEMENTS.map((e) => { const o = H.equip[e.id], q = o ? o.caracs.map((c, i) => [c, i]).filter(([c]) => !c.sup) : []; return q.length ? `<h3 class="sst" style="color:${L.RARETES[o.rar].coul}">${o.nom}</h3>${q.map(([c, i]) => b(e.id + ':' + i, L.CARACS[c.k].nom, `${L.court(c.v)} devient ${L.court(max(c.v + 1, round(c.v * 1.5)))}`, '#ffd84f')).join('')}` : ''; }).join('') || '<p>Toutes les lignes de ton équipement sont déjà majeures.</p>'; }
    if (k === 'myt') { t = 'Quel mythique ?'; l = Object.keys(L.MYTHIQUES).map((q) => b(q, L.MYTHIQUES[q].nom + (H.decouv[q] ? '' : ' (jamais trouvé)'), L.MYTHIQUES[q].txt, L.RARETES[4].coul)).join(''); }
    if (k === 'tresor') { t = 'Ton trésor de boss'; const T = L.POUVOIRS_BOSS; l = Object.keys(T).filter((q) => !['cierges', 'sonneur', 'dessous'].includes(T[q].de) || H.decouv[q] || (H.tro || {})[T[q].de]).map((q) => b(q, T[q].nom + (H.decouv[q] ? '' : ' (jamais trouvé)'), T[q].txt, L.RARETES[3].coul)).join(''); }
    this.ouvre(`<div class="tete"><button class="ferme" data-a="${k === 'tresor' ? 'contrats' : 'ktb'}">Retour</button><h2>${t}</h2></div><div class="defile">${k === 'tresor' ? '' : `<p>Prix : <b style="color:${C}">${PRIX[k]} sceaux</b></p>`}${l}</div>`, 'sac', true);
  },
  actionK(a, v) {
    const j = this.j, H = j.H, c = contrats(H), g = gemmes(H), don = (k) => { g[k] = (g[k] || 0) + 1; };
    if (a === 'contrats') this.contrats(); if (a === 'ktb') this.sceaux(); if (a === 'ktw') this.choixSceau('tresor');
    if (a === 'ktc') { if (c.s >= PRIX[v]) this.choixSceau(v); }
    if (a === 'ktpr') { const x = c.l[+v]; if (!x || x.n < M[x.k].n) return; c.l.splice(+v, 1); const e = 30 + H.niv * 6, q = gemmeAuHasard(H.niv); c.s++; H.eclats += e; don(q); let t = `+1 sceau, +${e} éclats, ${nomG(q)}`; c.fait[x.d] = (c.fait[x.d] || 0) + 1; if (c.fait[x.d] === 3) { const r = runeAuHasard(); c.s += 2; don(r); H.runeVu = 1; t += `<br><b>Journée complète</b> : +2 sceaux, ${nomG(r)}`; } j.son.niveau(); j.maj(); this.contrats(t); }
    if (a === 'ktv') {
      const [k, q] = v.split('|'); let t = ''; const p = PRIX[k] || 0; if (k === 'tresor' ? c.w.pris || c.w.n < W[c.w.k].n : c.s < p) return;
      if (k === 'rune' || k === 'gemme') { don(q); if (k === 'rune') H.runeVu = 1; t = nomG(q) + ' rejoint ta réserve'; } if (k === 'leg') t = j.donne(L.creeObjet(H.niv + 1, 3, { slot: q })); if (k === 'myt') t = j.donne(L.creeObjet(H.niv + 2, 4, { pouvoir: q })); if (k === 'tresor') { t = '+10 sceaux, ' + j.donne(L.creeObjet(H.niv + 1, 3, { pouvoir: q })); c.w.pris = 1; c.s += 10; }
      if (k === 'maj') { const [s, i] = q.split(':'), o = H.equip[s], x = o && o.caracs[+i]; if (!x || x.sup) return; x.v = max(x.v + 1, round(x.v * 1.5)); x.sup = true; t = `${L.CARACS[x.k].nom} devient un affixe majeur ★`; }
      c.s -= p; j.son.nova(); j.maj(); if (k === 'tresor') this.contrats(t); else this.sceaux(t);
    }
  },
};
export const PRIX = { rune: 6, gemme: 10, leg: 12, maj: 20, myt: 90 };
