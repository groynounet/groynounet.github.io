// La forteresse : un plan complet de 24 cases sur 24, posé d'un coup depuis l'Admin.
import { BT, IT, EN } from './data.js';
import { BOSS } from './data9.js';
const UP3 = ['feu', 'menuisier', 'tailleur', 'metier', 'four', 'forge', 'armurier', 'herbo', 'potager', 'chimie', 'pluie'];
const C = { bb: 'barbele', pi: 'piege', mi: 'mine', tf: 'trappef', cl: 'collet', hu: 'huile', ba: 'balancier', pn: 'pneumur', bm: 'bonhomme', T1: 'tourelle', D1: 'tourelled', F1: 'tourelf', P1: 'projo', dl: 'dallage', to: 'torche', dr: 'drapeau', lp: 'lampion', pq: 'parterre', jd: 'jardiniere', eo: 'eolienne', so: 'solaire', tb: 'turbog', ge: 'gene', ph: 'pharef', ra: 'radarb', si: 'sirene', fr: 'foreuse', sc: 'scierie', rf: 'raffin', al: 'alambic', pm: 'puitsm', pl: 'pluie', pt: 'potager', ru: 'ruche', pw: 'poulailler', en: 'enclos', ep: 'epouv', br: 'brouette', ni: 'nichoir', PA: 'pature', BL: 'blinde', mo: 'moto', nc: 'niche', fe: 'feu', bc: 'banc', tn: 'tonnelle', pk: 'picnic', hm: 'hamac', bl: 'balanc', fo: 'fontaine', sp: 'sapin', st: 'socle', tr: 'trophee', li: 'lit', ar: 'armoire', vi: 'vitrine', ca: 'canape', ta: 'table', po: 'poele', tp: 'tapis', me: 'menuisier', tl: 'tailleur', mt: 'metier', fu: 'four', fg: 'forge', am: 'armurier', he: 'herbo', ch: 'chimie', re: 'recycleur', cu: 'piano', rd: 'radio' };
const PILE = { W1: ['wagonc'], K3: ['cfer', 'cfer', 'cfer'], M3: ['malle', 'malle', 'malle'], O3: ['coffre', 'coffre', 'coffre'] };
// de gauche à droite x = -12 … 11, de haut en bas z = -12 … 11
const PLAN = `
T1 .. F1 bb pi bb cl bb tf bb P1 D1 D1 P1 bb tf bb cl bb pi bb F1 .. T1
.. D1 .. to jd P1 jd to jd P1 .. .. .. .. P1 jd to jd P1 jd to .. D1 ..
P1 .. .. .. so tb tb eo tb so ph .. .. ra so tb eo tb ge so .. .. .. P1
bb to .. .. .. .. pq pq pq pq pq .. .. pq pq pq pq pq .. .. ep .. to bb
pi jd fr .. pm .. K3 K3 K3 K3 li ar vi po fg fu fu me .. pt .. pt jd pi
bb P1 .. .. .. .. K3 .. .. K3 .. .. .. .. am .. .. tl .. pt .. pt P1 bb
hu jd sc .. pl .. K3 tp tp K3 ca tp tp ta ch tp tp mt .. pt .. pt jd hu
bb to .. .. .. .. K3 .. .. K3 tr .. .. tr he .. .. ar .. pt .. pt to bb
tf jd rf .. pl .. M3 tp tp M3 st tp tp st re tp tp jd .. .. br .. jd tf
bb P1 .. .. .. .. M3 .. .. M3 to tp tp to cu .. .. rd .. ru .. ru P1 bb
pn jd al .. si .. W1 tp tp .. .. tp tp .. .. tp tp ta .. .. ni .. jd pn
bb to .. .. .. .. M3 .. .. O3 st tp tp st po .. .. ca .. pw .. en to bb
T1 .. .. lp .. .. O3 tp tp O3 dr tp tp dr jd tp tp jd .. .. lp .. .. T1
F1 .. .. pq pq dr pq pq pq pq to dl dl to pq pq pq pq dr pq pq .. .. F1
dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl
dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl dl
F1 .. .. pq pq dr .. .. fo pq st dl dl st pq fo .. .. dr pq pq .. .. F1
T1 .. .. .. .. .. .. tn .. .. pq dl dl pq .. .. nc .. .. .. .. .. .. T1
bb to .. .. .. .. .. .. .. lp st dl dl st lp .. .. .. .. .. .. .. to bb
pn jd .. .. PA .. .. pk .. .. pq dl dl pq .. .. mo .. .. BL .. .. jd pn
bb P1 .. .. .. .. .. .. .. bc st dl dl st bc .. .. .. .. .. .. .. P1 bb
.. .. .. .. .. .. bl .. hm .. pq dl dl pq .. fe .. bc .. bm .. .. .. ..
.. D1 .. to sp jd to jd .. .. .. dl dl .. .. .. jd to jd sp to .. D1 ..
T1 .. F1 bb pi bb ba bb mi T1 P1 dl dl P1 T1 mi bb ba bb pi bb F1 .. T1`.trim().split('\n').map((l) => l.trim().split(/\s+/));
// pièces fermées : [x, z, largeur, profondeur, portes]
const PIECES = [[-12, -12, 3, 3, ['-9,-10,v']], [9, -12, 3, 3, ['9,-10,v']], [-12, 9, 3, 3, ['-9,9,v']], [9, 9, 3, 3, ['9,9,v']], [-2, -12, 4, 2, ['-1,-10,h', '0,-10,h']], [-12, 0, 2, 2, ['-10,1,v']], [-12, 4, 2, 2, ['-10,4,v']], [10, 0, 2, 2, ['10,1,v']], [10, 4, 2, 2, ['10,4,v']], [-3, 10, 2, 2, ['-2,10,h']], [1, 10, 2, 2, ['1,10,h']],
  [-6, -8, 12, 9, ['-1,1,h', '0,1,h', '-4,1,h', '3,1,h', '-1,-8,h']]];
const CLOISON = { v: [[-2, -8, 9, [-2]], [2, -8, 9, [-2]]], h: [[-2, -5, 4, [-1, 0]]] };

export function plan(neige) {
  const H = { sol: {}, wa: {}, st: {} }, mur = (k, door) => { H.wa[k] = { l: 4, hp: door ? 1000 : 1200, door: door ? 1 : 0 }; };
  // chemin de ronde et courtine
  for (let i = -11; i < 11; i++) { for (const k of [`${i},-11`, `${i},10`, `-11,${i}`, `10,${i}`]) H.sol[k] = 4; mur(`${i},-11,h`); mur(`${i},11,h`, i === -1 || i === 0); mur(`-11,${i},v`, i === 2 || i === 3); mur(`11,${i},v`, i === 2 || i === 3); }
  for (const [x, z, w, d] of PIECES) for (let a = x; a < x + w; a++) for (let b = z; b < z + d; b++) { H.sol[`${a},${b}`] = 4; delete H.wa[`${a},${b},h`]; delete H.wa[`${a},${b},v`]; }
  for (const [x, z, w, d, P] of PIECES) { const m = (k) => mur(k, P.includes(k)); for (let a = x; a < x + w; a++) { m(`${a},${z},h`); m(`${a},${z + d},h`); } for (let b = z; b < z + d; b++) { m(`${x},${b},v`); m(`${x + w},${b},v`); } }
  for (const [x, z, n, P] of CLOISON.v) for (let b = z; b < z + n; b++) mur(`${x},${b},v`, P.includes(b));
  for (const [x, z, n, P] of CLOISON.h) for (let a = x; a < x + n; a++) mur(`${a},${z},h`, P.includes(a));
  PLAN.forEach((l, j) => l.forEach((c, i) => {
    if (c === '..') return; const x = i - 12, z = j - 12, L = PILE[c], t = L ? L[0] : C[c], b = BT[t]; if (t === 'bonhomme' && !neige) return; if (!b) throw Error(`plan ${c} ${x},${z}`);
    H.st[`${x},${z}`] = { t, hp: b.hp, r: face(x, z, t), ...(UP3.includes(t) ? { l: 3 } : {}), ...(b.cof ? { inv: Array(b.cof).fill(null) } : {}), ...(L?.length > 1 ? { sup: L.slice(1).map((q) => ({ t: q, inv: Array(BT[q].cof).fill(null) })) } : {}) };
  })); return H;
}
// chaque chose regarde l'allée la plus proche
function face(x, z, t) {
  if (t === 'dallage' || t === 'tapis') return 0;
  if (Math.abs(x + .5) > 9.6 && !BT[t].tur) return x < 0 ? 1 : 3;
  if (z >= -7 && z <= 0 && x >= -6 && x <= 5) return x === -6 || x === -2 || x === 2 ? 1 : 3; // salles du donjon
  if (t === 'socle') return x < 0 ? 1 : 3;
  return z === 11 || z === 10 ? (BT[t].tur ? 0 : 2) : 0;
}

export function forteresse(G) {
  const S = () => G.S, copie = (o) => JSON.parse(JSON.stringify(o)), tir = (H) => Object.values(H.st).filter((s) => BT[s.t].cof).flatMap((s) => [s, ...(s.sup || [])]);
  /** remplace la ferme par H : contenu des coffres, élevage, travaux et statues suivent */
  function pose(H) {
    const A = S().home, objets = tir(A).flatMap((c) => c.inv).filter(Boolean), libre = {}, neufs = tir(H);
    for (const k in A.st) if (!BT[A.st[k].t].cof) (libre[A.st[k].t] ||= []).push(A.st[k]);
    for (const k in H.st) { const s = H.st[k], o = !BT[s.t].cof && libre[s.t]?.shift(); if (o) H.st[k] = { ...o, hp: BT[s.t].hp, r: s.r, ...(s.l || o.l ? { l: Math.max(s.l || 1, o.l || 1) } : {}) }; }
    for (const c of neufs) c.inv = c.inv.map(() => null);
    const ordre = (a) => `${IT[a.id]?.dur ? 1 : 0}${a.id}`; objets.sort((a, b) => ordre(a) < ordre(b) ? -1 : 1);
    let c = 0, i = 0; for (const o of objets) {
      const p = i ? neufs[c].inv[i - 1] : null, st = IT[o.id]?.st || 1; if (p && p.id === o.id && st > 1 && !o.m && !o.r && !p.m && !p.r && p.n + o.n <= st) { p.n += o.n; continue; }
      while (neufs[c] && i >= neufs[c].inv.length) { c++; i = 0; } if (!neufs[c]) { const s = Object.values(H.st).find((q) => BT[q.t].cof), q = { t: 'cfer', inv: Array(BT.cfer.cof).fill(null) }; if (s) (s.sup ||= []).push(q); else { let k = 0; while (H.st[`${k},8`] || H.sol[`${k},8`]) k++; H.sol[`${k},8`] = 1; H.st[`${k},8`] = { ...q, hp: BT.cfer.hp, r: 0 }; } neufs.push(s ? q : H.st[Object.keys(H.st).pop()]); }
      neufs[c].inv[i++] = o;
    }
    H.gone = A.gone || {}; S().home = H;
  }
  function bati() {
    if (!S().homeAv) S().homeAv = copie(S().home); const H = plan(G.hiver('base'));
    const pris = new Set(Object.values(S().home.st).filter((s) => s.t === 'socle' && s.b).map((s) => s.b)), B = BOSS.filter((b) => EN[b] && !pris.has(b)).sort((a, b) => (S().c['k_' + a] ? 0 : 1) - (S().c['k_' + b] ? 0 : 1)); // d'abord ceux qu'il a vaincus
    pose(H); for (const k in H.st) { const s = H.st[k]; if (s.t === 'socle' && !s.b) s.b = B.shift(); if (BT[s.t].tur) s.mu = Math.max(s.mu || 0, 400); if (s.t === 'gene') s.fu = Math.max(s.fu || 0, 72000); if (BT[s.t].mach?.f) s.fu = Math.max(s.fu || 0, 72000); }
    fin();
  }
  function rends() { if (!S().homeAv) return; const H = S().homeAv; delete S().homeAv; pose(H); fin(); }
  function fin() { G.enter('base'); if (S().homeAv) { G.P.x = 0; G.P.z = 25.4; G.P.face = Math.PI; } G.save(); }
  return { bati, rends, plan, pose };
}
