// Ce qui change à chaque passage de porte : objectif, dons du voyage, événements en route.
import * as THREE from 'three';
import * as L from './loot.js';
import * as Fo from './formes.js';
import { hasard, portail, coffre } from './world.js';
import { creeObjetQuete, autelPacte, totem, cloche } from './mondes.js';
import { creePnj } from './pnj.js';
import { NOMS } from './histoire.js';
const { sin, cos, atan2, hypot, min, max, random, floor, PI, round, abs } = Math, un = (l) => l[floor(random() * l.length)];

export const OBJECTIFS = {
  cles: { nom: 'La clé brisée', txt: 'Trois éclats de clé, portés par les élites, ouvrent l’autel du boss.' },
  vagues: { nom: 'Tiens la place', txt: 'Rejoins l’arène et résiste à cinq vagues d’ennemis.' },
  escorte: { nom: 'Sous bonne garde', txt: 'Quelqu’un s’est perdu ici. Accompagne-le jusqu’à l’arène.' },
  voleurs: { nom: 'Au voleur !', txt: 'Trois chapardeurs filent avec des sacs pleins. Rattrape-les : chaque coup fait tomber du butin.' },
  sceaux: { nom: 'Les trois sceaux', txt: 'Reste sur chaque sceau pour le refermer, pendant qu’on essaie de t’en chasser.' },
  traque: { nom: 'La bête égarée', txt: 'Le boss d’un autre monde s’est glissé ici. Suis ses traces.' },
  terres: { nom: 'Les Terres mortes', txt: 'Libère les quatre camps pour réveiller le boss de monde.' },
  tour: { nom: 'La tour sans fin', txt: 'Quatre étages à nettoyer, un don à choisir à chaque palier, et le boss au sommet.' },
};
const ORDRE = ['vagues', 'voleurs', 'sceaux', 'escorte', 'tour', 'traque', 'cles'];
export const ETAGES = 5;
// Sept objectifs différents avant d'en revoir un
export const objectifDe = (H, n) => ORDRE[(n + floor(n / 7) * 3 + (H.oo || 0)) % 7];

const st = (nom, txt, f) => ({ nom, txt, f });
const DONS = [
  st('Bras de forgeron', '+25 % de dégâts', (s) => { s.att *= 1.25; }), st('Cœur de chêne', '+35 % de vie', (s) => { s.vieMax = round(s.vieMax * 1.35); }), st('Doigts de vent', '+20 % de vitesse d’attaque', (s) => { s.parSec *= 1.2; }),
  st('Peau de pierre', '15 % de dégâts subis en moins', (s) => { s.resi = min(75, s.resi + 15); }), st('Œil du faucon', '+15 % de critique', (s) => { s.crit += 15; }), st('Colère froide', '+60 % de dégâts critiques', (s) => { s.dcrit += 60; }),
  st('Sablier de poche', '20 % de recharge en moins', (s) => { s.rech = min(60, s.rech + 20); }), st('Verbe haut', '+35 % de dégâts des compétences', (s) => { s.comp += 35; }), st('Bottes légères', '+15 % de déplacement, esquive plus rapide', (s) => { s.dep += 15; s.esq = min(70, s.esq + 20); }),
  st('Lame ardente', 'Chaque coup brûle en plus pour 30 % de tes dégâts', (s) => { s.feu += s.att * 0.3; }), st('Nez creux', '+80 % de chance de butin', (s) => { s.chance += 80; }), st('Chasseur de géants', '+40 % de dégâts aux élites et aux boss', (s) => { s.elite += 40; s.boss += 40; }),
];
const POUV = ['braise', 'orage', 'meteore', 'jumeau', 'marque', 'follet', 'tempete', 'ricochet', 'echo', 'vampire', 'soleil', 'tribut', 'verglas', 'rempart', 'epines'];
const PACTES = [
  { nom: 'Pacte de sang', bon: '+70 % de dégâts', mal: '35 % de vie en moins', f(s) { s.att *= 1.7; s.vieMax = round(s.vieMax * 0.65); } },
  { nom: 'Pacte du joueur', bon: '+200 % de chance de butin', mal: 'Les ennemis frappent 40 % plus fort', deg: 1.4, f(s) { s.chance += 200; } },
  { nom: 'Pacte de hâte', bon: '35 % de recharge en moins, +20 % de déplacement', mal: 'Les ennemis frappent 25 % plus fort', deg: 1.25, f(s) { s.rech = min(65, s.rech + 35); s.dep += 20; } },
  { nom: 'Pacte du verre', bon: '+40 % de critique', mal: 'Plus aucune armure', f(s) { s.crit += 40; s.armure = 0; } },
  { nom: 'Pacte de jeûne', bon: '+50 % de vie et 10 % de dégâts subis en moins', mal: 'Les potions soignent deux fois moins', f(s) { s.vieMax = round(s.vieMax * 1.5); s.resi = min(75, s.resi + 10); s.potion -= 50; } },
];
const AILLEURS = { verre: ['scorpion', 'momie', 'golem'], encre: ['copiste', 'grimoire', 'crapaud'], neige: ['loup', 'sylphe', 'ecorce'], cendre: ['loup', 'golem', 'sylphe'], bourg: ['epouvantail', 'corbeau', 'loup'], marais: ['crapaud', 'garde', 'ecorce'], citadelle: ['garde', 'sylphe', 'golem'], neant: ['spectre', 'squelette', 'loup'], envers: ['squelette', 'spectre', 'garde'] };
const COUL_B = { verre: '#7fe8e0', encre: '#5affa0', neige: '#58b8ff', cendre: '#ff7a3a', bourg: '#d8a657', marais: '#48d6b8', citadelle: '#ffe2a0', neant: '#b06aff', envers: '#ff5a4a' };
const NOM_B = { verre: 'le désert de verre', encre: 'la bibliothèque infinie', neige: 'la forêt', cendre: 'la Route des Cendres', bourg: 'la Ville arrêtée', marais: 'la Cité engloutie', citadelle: 'la citadelle', neant: 'l’Entre-Deux', envers: 'le Manoir à l’envers' };

export function creeObjectifs(G) {
  const vide = () => ({ obj: null, dons: [], pactes: [], e: {}, evs: [], fini: false, rate: false, attente: 0, suite: [] });
  let R = vide(), cases = null, parent = null;
  const { h, fx, son } = G, vit = (l) => l.filter((e) => !e.mort), Z = () => G.zone;

  /* --- terrain : cases accessibles depuis l'entrée --- */
  function explore() {
    const z = Z(), clef = (a, b) => a * 1000 + b, ok = (a, b) => { const p = { x: a, z: b }; z.corrige(p, 0.55); return hypot(p.x - a, p.z - b) < 0.12; }, d = [round(z.depart.x), round(z.depart.z)], q = [d]; cases = []; parent = new Map([[clef(...d), null]]);
    for (let i = 0; i < q.length; i++) { const [a, b] = q[i]; cases.push(q[i]); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = clef(a + x, b + y); if (parent.has(k) || !ok(a + x, b + y) || (x && y && (!ok(a + x, b) || !ok(a, b + y)))) continue; parent.set(k, [a, b]); q.push([a + x, b + y]); } }
  }
  const pris = [];
  // Un endroit dégagé, loin de l'entrée, de l'arène et du reste
  function coin(dMin = 12, ecart = 11) {
    const z = Z(), a = z.arene; for (let t = 0; t < 500; t++) { const [x, y] = un(cases), e = t > 250 ? 0.55 : 1; if (hypot(x - z.depart.x, y - z.depart.z) < dMin || hypot(x - a.x, y - a.z) < a.r + 3 || z.sdf(x, y) > -2.2 || pris.some((p) => hypot(p.x - x, p.z - y) < ecart * e) || z.inter.some((p) => hypot(p.x - x, p.z - y) < 4) || z.obst.some((p) => hypot(p.x - x, p.z - y) < p.r + 1.6)) continue; const p = { x, z: y }; pris.push(p); return p; }
    const [x, y] = un(cases); return { x, z: y };
  }
  function trajet(x, y) { let m = null, dm = 9e9; for (const c of cases) { const d = hypot(c[0] - x, c[1] - y); if (d < dm) { dm = d; m = c; } } const l = []; while (m) { l.push({ x: m[0], z: m[1] }); m = parent.get(m[0] * 1000 + m[1]); } l.reverse(); for (let k = 0; k < 6; k++) for (let i = 1; i < l.length - 1; i++) { const p = { x: (l[i - 1].x + l[i].x * 2 + l[i + 1].x) / 4, z: (l[i - 1].z + l[i].z * 2 + l[i + 1].z) / 4 }; if (Z().sdf(p.x, p.z) < -0.8) l[i] = p; } return l; }
  // Des ennemis surgissent autour d'un point
  function surgit(x, z, n, { r = 5, elite = 0, biome, vise, types } = {}) {
    const zo = Z(), T = types || (biome ? AILLEURS[biome] : [...new Set(zo.apparitions.map((a) => a.t))].filter((t) => !['renard', 'voleur'].includes(t))), l = []; const S = T.length ? T : ['loup'];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + random(), p = { x: x + sin(a) * r * (0.8 + random() * 0.4), z: z + cos(a) * r * (0.8 + random() * 0.4) }; if (zo.sdf(p.x, p.z) > -0.6) { p.x = x + (p.x - x) * 0.35; p.z = z + (p.z - z) * 0.35; } zo.corrige(p, 0.6); const e = G.ajouteE({ t: un(S), x: p.x, z: p.z, elite: i < elite, biome }); e.suit = 1; e.etat = 'chasse'; e.ang = atan2(h.x - e.x, h.z - e.z); e.cd = 1 + random(); e.vise = vise || null; l.push(e); if (i % 2 === 0 && !e.elite && e.t !== 'golem') { const k = G.ennemis.length; G.horde(e, 2); l.push(...G.ennemis.slice(k)); } fx.part(e.x, 0.6, e.z, { n: 18, c: COUL_B[biome] || '#c8b8e0', v: 1.8, vy: 3.5, r: 0.5, d: 0.7 }); }
    son.lance(); return l;
  }
  const pose = (m, x, z) => { m.position.set(x, 0, z); Z().g.add(m); return m; };
  const bonus = () => G.S.chance + G.chanceRang(), butin = (p, n, b = 120, plus = 0) => { for (let i = 0; i < n; i++) G.planifie(0.2 + i * 0.2, () => G.lache({ x: p.x, z: p.z + 1 }, L.creeObjet(G.niv + plus, L.tireRarete(bonus() + b, i ? 1 : 2)))); G.H.eclats += 6 + round(G.niv / 2); };

  /* --- dons du voyage --- */
  function tireDons() {
    let s = [...DONS].filter((d) => !R.dons.some((q) => q.nom === d.nom)); if (s.length < 3) s = [...DONS]; const l = []; while (l.length < 2 && s.length) l.push(s.splice(floor(random() * s.length), 1)[0]);
    const p = POUV.filter((k) => L.nomPouvoir(k) && !G.S.pouvoirs.has(k)); if (p.length) { const k = un(p), q = L.nomPouvoir(k); l.push({ nom: 'Écho ' + q.nom, txt: q.txt, rare: 1, f: (o) => o.pouvoirs.add(k) }); } else if (s.length) l.push(un(s)); return l;
  }
  function offre(titre, apres) { R.attente = 1; const l = tireDons(); G.ui.dons(titre, l, (d) => { R.dons.push(d); R.attente = 0; G.maj(); h.pv = min(G.S.vieMax, h.pv + G.S.vieMax * 0.35); fx.anneau(h.x, h.z, 4, '#ffe29a', 0.7); fx.part(h.x, 0.6, h.z, { n: 40, c: '#ffe29a', v: 2, vy: 4, r: 0.6, d: 0.9 }); son.niveau(); if (apres) apres(); }); }
  function reussi(msg) { if (R.fini) return; R.fini = true; G.H.eclats += 8 + G.niv; G.gagneXp(25 * G.niv); G.planifie(0.9, () => { if (!h.mort) offre(msg || 'Objectif atteint', () => G.ui.annonce('Le boss t’attend', 'Suis la flèche jusqu’à l’arène', 2.2)); }); }

  /* --- objectifs --- */
  const O = {
    cles: { texte: () => { const H = G.H; return `Éclats de clé : ${H.cles} sur 3\n${H.cles >= 3 ? 'Va à l’autel' : 'Les ennemis d’élite en portent'}`; }, cibles: () => (G.H.cles >= 3 && Z().autel && !G.bossSpawn ? [Z().autel] : G.eclats.concat(G.ennemis.filter((q) => q.elite && !q.mort))),
      // Jamais à court d'éclats : une élite revient si tout a été ramassé
      pas(e, dt) { if (G.H.cles >= 3 || G.bossSpawn || G.eclats.length || G.ennemis.some((q) => q.elite && !q.mort)) { e.t = 4; return; } e.t = (e.t ?? 4) - dt; if (e.t < 0) { surgit(h.x, h.z, 1, { r: 6, elite: 1 }); G.ui.annonce('Une élite t’a trouvé', '', 1.6); } } },
    vagues: {
      debut(e) { e.v = 0; e.l = []; e.t = 0; }, texte: (e) => (e.v ? `Vague ${e.v} sur 5\nEncore ${vit(e.l).length} ennemis` : 'Rejoins l’arène'), cibles: (e) => (e.v ? vit(e.l).slice(0, 6) : [Z().arene]),
      pas(e, dt) { const a = Z().arene, ici = hypot(h.x - a.x, h.z - a.z) < a.r - 3; if (!e.v && !ici) return; e.t -= dt; const n = vit(e.l).length; if (e.v && n && (e.t > 0 || e.v === 5)) return; if (e.v === 5) return reussi('La place est à toi'); if (e.v && !e.p) { e.p = 1; G.planifie(1.4, () => { e.p = 0; e.v++; lance(); }); return; } if (!e.v) { e.v = 1; lance(); }
        function lance() { e.t = 24; e.l = vit(e.l).concat(surgit(a.x, a.z, 3 + e.v, { r: a.r - 4, elite: e.v === 3 || e.v === 5 ? 1 : 0 })); G.ui.annonce(`Vague ${e.v}`, e.v === 5 ? 'La dernière' : '', 1.4); } },
    },
    voleurs: {
      debut(e) { e.l = [0, 1, 2].map(() => { const p = coin(16, 16), q = G.ajouteE({ t: 'voleur', x: p.x, z: p.z }); q.seuil = 0.75; return q; }); }, texte: (e) => `Voleurs rattrapés : ${3 - vit(e.l).length} sur 3\nCoince-les contre un mur`, cibles: (e) => vit(e.l),
      pas(e) { if (!vit(e.l).length) reussi('Tout est récupéré'); },
    },
    sceaux: {
      debut(e) { e.s = [0, 1, 2].map(() => { const p = coin(12, 15), g = pose(creeObjetQuete('sceau'), p.x, p.z), d = Fo.disque('#ff6a5a', 2); d.scale.setScalar(3); d.position.y = 0.06; g.add(d); return { ...p, g, d, k: 0, t: 0 }; }); }, texte: (e) => { const s = e.s.find((q) => q.k > 0 && !q.ok); return `Sceaux refermés : ${e.s.filter((q) => q.ok).length} sur 3\n${s ? `Tiens bon : ${round(s.k * 100)} %` : 'Reste dans le cercle'}`; }, cibles: (e) => e.s.filter((q) => !q.ok),
      pas(e, dt) { for (const s of e.s) { s.d.material.uniforms.t.value = G.temps; if (s.ok) continue; const ici = hypot(h.x - s.x, h.z - s.z) < 3; if (ici) { if (!s.vu) { s.vu = 1; s.t = 3; surgit(s.x, s.z, 3, { r: 7 }); G.ui.annonce('Ils arrivent', 'Reste dans le cercle', 1.5); } s.k = min(1, s.k + dt / 9); s.t -= dt; if (s.t <= 0 && s.k < 0.85) { s.t = 3.2; surgit(s.x, s.z, 2, { r: 7 }); } if (random() < 0.5) { const a = random() * 6.28; fx.part(s.x + sin(a) * 3, 0.1, s.z + cos(a) * 3, { c: '#ffd890', v: 0.1, vy: 3, d: 0.8, g: -0.4 }); } } else s.k = max(0, s.k - dt / 14); s.d.material.uniforms.c.value.set('#ff6a5a').lerp(new THREE.Color('#ffe29a'), s.k); if (s.k >= 1) { s.ok = 1; s.g.userData.anim && s.g.userData.anim(1); s.d.visible = false; fx.anneau(s.x, s.z, 5, '#ffe29a', 0.7); son.nova(); G.zoneDeg(s.x, s.z, 6, G.S.att * 3, { stun: 1.5, recul: 7 }); G.H.eclats += 5; if (e.s.every((q) => q.ok)) reussi('Les sceaux tiennent'); } } },
    },
    escorte: {
      debut(e) { const z = Z(), a = z.arene; e.k = un(['bastien', 'odile', 'gaspard', 'marchand'].filter((k) => !z.pnj.some((p) => p.k === k))); e.nom = e.k === 'marchand' ? 'Le colporteur' : NOMS[e.k].split(',')[0]; e.ch = trajet(a.x, a.z + a.r - 4); e.i = min(5, e.ch.length - 1); const p = e.ch[e.i]; e.x = p.x; e.z = p.z; e.pv = 100; e.g = creePnj(e.k); e.g.g.userData.r0 = 0; pose(e.g.g, e.x, e.z); e.emb = [0.28, 0.55, 0.8]; e.bulle = 0; }, texte: (e) => (R.rate ? 'Continue seul jusqu’à l’arène' : `${e.nom} : ${round(e.pv)} % de vie\n${hypot(h.x - e.x, h.z - e.z) > 9 ? 'Reviens à ses côtés' : e.peur ? 'Protège ton compagnon' : 'Avance à ses côtés'}`), cibles: (e) => (R.rate ? [Z().arene] : hypot(h.x - e.x, h.z - e.z) > 9 ? [e] : e.peur ? vit(e.pres) : [Z().arene]),
      pas(e, dt) {
        if (e.fin) return; const pres = G.ennemis.filter((q) => !q.mort && q.etat !== 'dort' && hypot(q.x - e.x, q.z - e.z) < 7), dh = hypot(h.x - e.x, h.z - e.z); e.pt = pres.length ? (e.pt || 0) + dt : 0; e.peur = pres.length > 0 && e.pt < 14; e.pres = pres; let v = 0;
        if (!e.peur && dh < 9 && e.i < e.ch.length - 1) { const p = e.ch[e.i + 1], dx = p.x - e.x, dz = p.z - e.z, d = hypot(dx, dz); v = 3.1; if (d < 0.3) e.i++; else { e.x += dx / d * v * dt; e.z += dz / d * v * dt; e.ang = atan2(dx, dz); } }
        const g = e.g.g; g.position.set(e.x, v ? abs(sin(G.temps * 7)) * 0.07 : 0, e.z); const o = v ? e.ang : atan2(h.x - e.x, h.z - e.z); e.g.anime(G.temps, dt, sin(o), cos(o));
        const f = e.i / (e.ch.length - 1); if (e.emb.length && f > e.emb[0]) { e.emb.shift(); surgit(e.x, e.z, 4 + (2 - e.emb.length), { r: 7, elite: e.emb.length === 0 ? 1 : 0, vise: e }); G.ui.annonce('Embuscade', `Protège ${e.nom === 'Le colporteur' ? 'le colporteur' : e.nom}`, 1.5); }
        if (e.pv <= 0) { e.fin = 1; R.rate = true; R.fini = true; fx.part(e.x, 0.9, e.z, { n: 40, c: '#c8c0d8', v: 2, r: 0.5, d: 1 }); Z().g.remove(g); G.ui.annonce(`${e.nom} s’est enfui`, 'Le boss t’attend quand même', 2.6); }
        else if (e.i >= e.ch.length - 1) { e.fin = 1; butin(e, 2, 160); G.ui.annonce(`${e.nom} est sauvé`, 'Un cadeau pour toi', 2); G.planifie(1, () => reussi('Merci pour l’escorte')); }
      },
      // Un ennemi d'embuscade s'en prend au compagnon tant que le héros ne s'en mêle pas
      menace(q, dt) { const e = R.e; if (e.fin || q.pv < q.pvM || hypot(h.x - q.x, h.z - q.z) < 2.6) { q.vise = null; return false; } const dx = e.x - q.x, dz = e.z - q.z, d = hypot(dx, dz); q.ang = atan2(dx, dz); if (d > 1.4 + q.ry) { q.x += dx / d * q.vit * 0.85 * dt; q.z += dz / d * q.vit * 0.85 * dt; q.v = q.vit; } else { q.v = 0; q.tape = (q.tape || 0.8) - dt; if (q.tape <= 0) { q.tape = 1.3; e.pv = max(0, e.pv - 3); fx.part(e.x, 1.1, e.z, { n: 8, c: '#ff8a7a', v: 2, d: 0.35 }); fx.texte(e.x, 2.2, e.z, '-3', { c: '#ff8a7a', e: 0.9 }); } } return true; },
    },
    traque: {
      debut(e) { const z = Z(); e.b = un(['cerf', 'peager', 'veuve', 'vase', 'batisseur', 'souveraine', 'relieur'].filter((b) => b !== z.boss)); z.boss = e.b; e.c = { cerf: '#58b8ff', peager: '#ff7a3a', veuve: '#c06aff', vase: '#b6ff5a', batisseur: '#7fe0ff', souveraine: '#7fe8e0', relieur: '#5affa0' }[e.b]; e.s = [0, 1, 2].map((i) => { const p = coin(12, 15), d = Fo.disque(e.c, 1); d.scale.setScalar(1.6); pose(d, p.x, p.z); d.position.y = 0.06; const o = { ...p, d, r: 2.2, id: 'ev', nom: 'Examiner la trace', f: () => { o.fait = true; e.n = (e.n || 0) + 1; d.visible = false; fx.anneau(p.x, p.z, 3, e.c, 0.6); surgit(p.x, p.z, 4, { r: 6, elite: i === 2 ? 1 : 0 }); G.ui.annonce(TRACES[e.b][e.n - 1], `${e.n} sur 3`, 2.4); if (e.n >= 3) reussi('Tu sais où elle se cache'); } }; z.inter.push(o); return o; }); },
      texte: (e) => (R.fini ? `${G.nomBoss(e.b)} est dans l’arène` : `Traces trouvées : ${e.n || 0} sur 3`), cibles: (e) => e.s.filter((q) => !q.fait), pas(e) { for (const s of e.s) s.d.material.uniforms.t.value = G.temps; },
    },
    tour: {
      debut(e) { e.l = G.ennemis.slice(); }, texte: (e) => { const n = G.lieu.etage; return n >= ETAGES ? 'Le sommet' : `Étage ${n} sur ${ETAGES}\n${e.ouvert ? 'Prends l’escalier' : `Encore ${vit(e.l).length} ennemis`}`; }, cibles: (e) => (e.ouvert ? Z().inter.filter((q) => q.id === 'ev') : vit(e.l)),
      pas(e) { if (G.lieu.etage >= ETAGES) { if (!R.fini) R.fini = true; return; } if (e.ouvert || vit(e.l).length || R.attente) return; e.ouvert = 1; G.H.eclats += 4 + round(G.niv / 3); offre(`Étage ${G.lieu.etage} nettoyé`, () => { const s = Z().sortieT, p = portail('#ffe29a'); p.scale.setScalar(0.9); pose(p, s.x, s.z); Z().portails.push(p); fx.anneau(s.x, s.z, 4, '#ffe29a', 0.8); Z().inter.push({ x: s.x, z: s.z + 1.4, r: 2.2, id: 'ev', nom: 'Monter', f: () => G.entre({ ...G.lieu, etage: G.lieu.etage + 1 }) }); }); },
    },
  };
  const TRACES = { souveraine: ['Du sable, là où il n’y en a jamais eu', 'Un éclat de miroir qui te regarde', 'La Souveraine a traversé'], relieur: ['Une page arrachée, encore humide', 'Ton nom, écrit trois fois', 'Le Relieur corrige ici'], cerf: ['Du givre, en plein milieu du chemin', 'Un bois cassé, encore froid', 'Le Cerf-Roi n’est pas chez lui'], peager: ['Des pièces brûlantes, en tas de trois', 'Une barrière plantée de travers', 'Le Péager a changé de route'], veuve: ['Des plumes noires, toutes tournées vers toi', 'Une montre arrêtée à sept heures', 'La Veuve cherche quelqu’un'], vase: ['Des empreintes pleines d’eau', 'Une odeur de marais', 'La Mère des Vases a débordé'], batisseur: ['Une équerre gravée dans la pierre', 'Une porte dessinée à la craie', 'Le Bâtisseur prend des mesures'] };

  O.terres = {
    debut(e) {
      const z = Z(); e.t = 40; e.rep = 0; if (!e.g) e.g = z.camps.map((c) => pose(totem(), c.x, c.z)); e.c = z.camps.map((c, i) => { const g = e.g[i]; g.visible = true; const l = []; for (let k = 0; k < 5; k++) { const a = k * 1.257, q = G.ajouteE({ t: un(['loup', 'ecorce', 'garde', 'squelette', 'spectre']), x: c.x + sin(a) * 5, z: c.z + cos(a) * 5, elite: k === 0, biome: un(['cendre', 'envers', 'neant']) }), n = G.ennemis.length; l.push(q); if (k) G.horde(q, 2); l.push(...G.ennemis.slice(n)); } return { ...c, l, g }; });
      if (!e.cr) { e.cr = z.cryptes.map((c) => { const p = portail('#8a1a20'); pose(p, c.x, c.z - 1); z.portails.push(p); z.bloque(c.x - 1.6, c.z - 1, 0.5); z.bloque(c.x + 1.6, c.z - 1, 0.5); z.inter.push({ x: c.x, z: c.z + 0.6, r: 2, id: 'ev', nom: 'Descendre dans la crypte', f: () => G.entre({ nom: 'porte', porte: un(['foret', 'bourg', 'marais', 'citadelle', 'desert', 'biblio']), rang: G.H.rang, obj: 'tour', niv: G.niv + 1 }) }); return c; }); for (let i = 0, n = 0; i < 400 && n < 11; i++) { const p = un(cases), a = z.arene; if (hypot(p[0] - z.depart.x, p[1] - z.depart.z) < 13 || z.sdf(p[0], p[1]) > -3 || hypot(p[0] - a.x, p[1] - a.z) < a.r + 4 || G.ennemis.some((q) => hypot(q.x - p[0], q.z - p[1]) < 13)) continue; n++; const t = un(['loup', 'ecorce', 'garde', 'squelette', 'spectre', 'epouvantail']), b = un(['cendre', 'envers', 'neant']), q = G.ajouteE({ t, x: p[0], z: p[1], elite: n % 4 === 0, biome: b }); G.horde(q, 4 + floor(random() * 4)); } for (let i = 0; i < 4; i++) EV[un(['marchand', 'maudit', 'pacte', 'invasion', 'follets'])](); }
    },
    texte: (e) => (R.fini ? (G.bossSpawn ? 'Le boss de monde est éveillé' : 'Rejoins l’arène, au nord') : `Camps libérés : ${e.c.filter((c) => c.ok).length} sur 4\nCryptes et rencontres en chemin`), cibles: (e) => e.c.filter((c) => !c.ok),
    pas(e, dt) {
      for (const c of e.c) if (!c.ok && !vit(c.l).length) { c.ok = 1; c.g.visible = false; fx.part(c.x, 2, c.z, { n: 80, c: '#ff4a3a', v: 5, r: 1, d: 1.2 }); son.nova(); butin(c, 4, 180, 1); G.H.eclats += 12 + G.niv; G.evt('elite'); G.ui.annonce('Camp libéré', `${e.c.filter((q) => q.ok).length} sur 4`, 2.2); if (e.c.every((q) => q.ok)) reussi('Les Terres respirent'); }
    },
    toujours(e, dt) {
      e.t -= dt; if (e.t < 0) { e.t = 16; if (vit(G.ennemis).length < 70) { const p = un(cases), d = hypot(p[0] - h.x, p[1] - h.z), a = Z().arene; if (d > 26 && Z().sdf(p[0], p[1]) < -2 && hypot(p[0] - a.x, p[1] - a.z) > a.r + 4) { const q = G.ajouteE({ t: un(['loup', 'ecorce', 'garde', 'squelette', 'spectre', 'golem']), x: p[0], z: p[1], elite: random() < 0.2, biome: un(['cendre', 'envers', 'neant']) }); G.horde(q, 3 + floor(random() * 4)); } } }
      if (Z().sortie) { e.rep += dt; if (e.rep > 25 && !G.ennemis.some((q) => q.d.boss)) { const g = e.g, cr = e.cr, dons = R.dons; G.finCycle(); R.fini = false; R.dons = dons; Object.assign(R.e, { g, cr }); O.terres.debut(R.e); G.ui.annonce('Les camps sont retombés', 'Un nouveau boss de monde attend son heure', 2.8); } }
    },
  };

  /* --- événements en route --- */
  const EV = {
    marchand() { const p = coin(), g = creePnj('marchand'), z = Z(); g.g.userData.r0 = random() * 6; pose(g.g, p.x, p.z); z.bloque(p.x, p.z, 0.5); const l = []; for (let i = 0; i < 4; i++) { const o = L.creeObjet(G.niv + (i === 3 ? 2 : 1), i === 3 ? 3 : i ? 2 : 1); l.push({ o, prix: round([14, 30, 34, 95][i] * (1 + G.niv * 0.09)) }); } z.anims.push((t, dt) => g.anime(t, dt, h.x - p.x, h.z - p.z)); z.inter.push({ ...p, r: 2.3, id: 'ev', nom: 'Marchander', f: () => G.ui.marchand(l) }); return { ...p, c: '#8ff0a4' }; },
    maudit() { const p = coin(), c = coffre(true), z = Z(), d = Fo.disque('#ff4a6a', 2); pose(c, p.x, p.z); c.scale.setScalar(1.25); d.scale.setScalar(2.2); pose(d, p.x, p.z); d.position.y = 0.06; z.bloque(p.x, p.z, 0.7); const o = { ...p, r: 2.2, id: 'ev', nom: 'Ouvrir le coffre maudit', f: () => { o.fait = true; G.ui.annonce('Le coffre était gardé', 'Bats-les tous pour l’ouvrir', 2.2); fx.anneau(p.x, p.z, 6, '#ff4a6a', 0.8); son.brame(); const l = surgit(p.x, p.z, 8, { r: 6, elite: 1 }); R.suite.push(() => { d.material.uniforms.t.value = G.temps; if (vit(l).length) return false; d.visible = false; const q = c.userData.couv; let k = 0; z.anims.push((t, dt) => { if (k < 1) { k = min(1, k + dt * 3); q.rotation.x = -1.9 * k; } }); son.coffre(); butin(p, 4, 260, 1); G.evt('coffre'); G.ui.annonce('Malédiction levée', '', 1.8); return true; }); } }; z.inter.push(o); return { ...p, c: '#ff4a6a' }; },
    pacte() { const p = coin(), z = Z(); pose(autelPacte(), p.x, p.z); z.bloque(p.x, p.z, 0.9); const l = [...PACTES], ch = [0, 1].map(() => l.splice(floor(random() * l.length), 1)[0]), o = { ...p, r: 2.5, id: 'ev', nom: 'Écouter l’autel', f: () => G.ui.pacte(ch, (q) => { o.fait = true; R.pactes.push(q); G.maj(); fx.anneau(h.x, h.z, 4, '#ff5a6a', 0.7); son.brame(); G.ui.annonce(q.nom, 'Jusqu’à la fin de ce voyage', 2); }) }; z.inter.push(o); return { ...p, c: '#ff8aa0' }; },
    invasion() { const p = coin(14), z = Z(), b = un(Object.keys(AILLEURS).filter((k) => k !== z.biome)), m = portail(COUL_B[b]); m.scale.setScalar(1.05); pose(m, p.x, p.z); z.portails.push(m); z.bloque(p.x - 1.7, p.z, 0.5); z.bloque(p.x + 1.7, p.z, 0.5); let v = 0, l = [], dodo = 0; R.suite.push((dt) => { if (!v && hypot(h.x - p.x, h.z - p.z) > 9) return false; dodo -= dt; if (vit(l).length > (v < 3 ? 1 : 0) || dodo > 0) return false; if (v < 3) { v++; dodo = 1.2; if (v === 1) { G.ui.annonce('Invasion', `Quelque chose arrive depuis ${NOM_B[b]}`, 2.4); son.brame(); } l = vit(l).concat(surgit(p.x, p.z + 2.5, 3 + v, { r: 3, biome: b, elite: v === 3 ? 1 : 0 })); return false; } fx.part(p.x, 1.6, p.z, { n: 70, c: COUL_B[b], v: 4, r: 1.2, d: 1 }); z.g.remove(m); son.nova(); butin({ x: p.x, z: p.z + 1.5 }, 3, 200, 1); G.ui.annonce('Le passage se referme', '', 1.8); return true; }); return { ...p, c: COUL_B[b] }; },
    follets() { const p = coin(), z = Z(), m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3, 2) })); pose(m, p.x, p.z); m.position.y = 1.1; const o = { ...p, r: 2.2, id: 'ev', nom: 'Suivre le feu follet', f: () => { o.fait = true; let n = 0, t = 7, c = { x: p.x, z: p.z }; const saut = () => { for (let i = 0; i < 300; i++) { const [x, y] = un(cases), d = hypot(x - c.x, y - c.z); if (d > 6 && d < 9.5 && z.sdf(x, y) < -1.4) { c = { x, z: y }; break; } } }; saut(); G.ui.annonce('Suis-le', 'Avant qu’il ne s’éteigne', 1.6); R.suite.push((dt) => { t -= dt; const q = m.position; q.x += (c.x - q.x) * min(1, dt * 9); q.z += (c.z - q.z) * min(1, dt * 9); fx.part(q.x, q.y, q.z, { c: '#8affc8', v: 0.3, vy: 0.6, r: 0.1, d: 0.7, g: 0 }); R.follet = { ...c, t, n }; if (t <= 0) { R.follet = null; m.visible = false; G.ui.annonce('Il s’est éteint', `${n} sur 8`, 1.6); if (n > 2) butin(c, 1, 60); return true; } if (hypot(h.x - c.x, h.z - c.z) < 1.5) { n++; t = min(6, t + 2.6); son.lanterne(); fx.anneau(c.x, c.z, 1.8, '#8affc8', 0.35); if (n >= 8) { R.follet = null; m.visible = false; butin(c, 4, 260, 1); G.ui.annonce('Le follet te confie son trésor', '', 2.2); return true; } saut(); } return false; }); } }; z.inter.push(o); z.anims.push((t) => { if (!o.fait) m.position.y = 1.1 + sin(t * 2.4) * 0.2; }); return { ...p, c: '#8affc8' }; },
  };

  // Groupes d'ennemis posés au hasard ; « loin » : hors de vue du héros
  function peuple(n, loin) { if (!cases) explore(); const z = Z(), a = z.arene, T = [...new Set(z.apparitions.map((q) => q.t))].filter((t) => !['renard', 'voleur'].includes(t)); for (let i = 0, k = 0; i < 500 && k < n; i++) { const p = un(cases), d = hypot(p[0] - h.x, p[1] - h.z); if (d < 13 || (loin && d > 30) || z.sdf(p[0], p[1]) > -1.6 || hypot(p[0] - a.x, p[1] - a.z) < a.r || (!loin && G.ennemis.some((q) => hypot(q.x - p[0], q.z - p[1]) < 7))) continue; k++; const e = G.ajouteE({ t: T.length ? un(T) : 'loup', x: p[0], z: p[1], elite: random() < (loin ? 0.2 : 0.3) }); G.horde(e, 3 + floor(random() * 4)); } }
  const RINGS = ['Une heure. Rien ne bouge.', 'Deux heures. Un volet claque.', 'Trois heures. La poussière retombe à l’envers.', 'Quatre heures. Quelqu’un marche derrière toi.', 'Cinq heures. Les corbeaux se taisent.', 'Six heures. La corde est chaude.'];
  return {
    peuple, get R() { return R; }, get degE() { return R.pactes.reduce((a, p) => a * (p.deg || 1), 1); }, get fini() { return R.fini; }, EV, O,
    applique(s) { for (const d of [...R.dons, ...R.pactes]) d.f(s); return s; },
    // garde : on monte d'un étage, les dons restent
    reset(garde) { const d = garde ? { dons: R.dons, pactes: R.pactes } : {}; R = Object.assign(vide(), d); cases = null; pris.length = 0; },
    prepare(l) { R.obj = l.obj; explore(); if (l.obj === 'terres') { const a = Z().autelE; Z().inter.push({ x: a.x, z: a.z + 1.6, r: 2.2, id: 'ev', nom: 'L’autel de l’église', f: () => { const n = (G.H.sec || {}).cierge || 0; if (n < 3) return G.ui.dit('Trois bougeoirs vides', n ? `Tu poses la main sur l’autel. Il te manque ${3 - n} cierge${n < 2 ? 's' : ''} noir${n < 2 ? 's' : ''}.` : 'La cire a coulé sur la pierre, noire et encore tiède. On y a gravé une tour.'); G.H.sec.cierge = 0; G.entre({ nom: 'secret', boss: 'cierges' }); } }); }
      if (l.porte === 'bourg' && l.obj !== 'tour') { const p = coin(8, 9), z = Z(); pose(cloche(), p.x, p.z); z.bloque(p.x, p.z, 0.8); let n = 0; const o = { ...p, r: 2.4, id: 'ev', nom: 'Sonner la cloche', f: () => { n++; son.lanterne(); son.choc(); fx.anneau(p.x, p.z, 3 + n, '#ffd86a', 0.8); if (n < 7) G.ui.annonce(RINGS[n - 1], '', 1.7); else { o.fait = true; G.ui.annonce('Sept heures.', 'Il arrive', 1.6); G.planifie(1.4, () => G.entre({ nom: 'secret', boss: 'sonneur' })); } } }; z.inter.push(o); } if (l.obj !== 'cles') G.sansAutel(); if (l.obj === 'vagues' || l.obj === 'escorte') { const e = G.ennemis; for (let i = e.length - 1; i >= 0; i--) if (!e[i].elite && i % 3 === 0) { G.retireE(e[i]); e.splice(i, 1); } } O[l.obj].debut && O[l.obj].debut(R.e); if (l.obj !== 'tour' && l.obj !== 'terres') { const k = Object.keys(EV), r = hasard(G.H.essais * 97 + 5); for (let i = 0; i < 2; i++) R.evs.push(EV[k.splice(floor(r() * k.length), 1)[0]]()); } },
    pas(dt) { if (!R.obj || h.mort) return; const o = O[R.obj]; if (o.toujours) o.toujours(R.e, dt); if (o.pas && (!R.fini || R.obj === 'escorte')) o.pas(R.e, dt); for (let i = R.suite.length - 1; i >= 0; i--) if (R.suite[i](dt)) R.suite.splice(i, 1); const a = Z().arene; if (R.fini && !R.attente && R.obj !== 'cles' && !G.bossSpawn && hypot(h.x - a.x, h.z - a.z) < a.r - 3 && (R.dons.length || R.rate || R.obj === 'tour')) G.apparaitBoss(); },
    menace: (q, dt) => O.escorte.menace(q, dt), texte() { if (Z().sortie) return 'Ramasse ton butin et rentre'; return R.follet ? `Feu follet : ${R.follet.n} sur 8\nIl s’éteint dans ${Math.ceil(R.follet.t)} s` : O[R.obj].texte && (R.fini && R.obj !== 'cles' && !(R.obj === 'traque') && !(R.obj === 'tour') ? 'Va affronter le boss' : O[R.obj].texte(R.e)); },
    cibles() { if (!R.obj) return []; if (R.follet) return [R.follet]; return R.fini && R.obj !== 'cles' ? (G.bossSpawn ? [] : [Z().arene]) : O[R.obj].cibles(R.e); },
    get compagnon() { return R.obj === 'escorte' && !R.e.fin ? R.e : null; },
  };
}
