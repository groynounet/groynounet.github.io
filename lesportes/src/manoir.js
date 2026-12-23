// Le manoir vivant : jardin à élixirs, salle des trophées, portail de l'Abîme.
import * as THREE from 'three';
import { P, matiere, maille, boule, boite, cyl, cone, caps, cris, tore } from './models.js';
import * as L from './loot.js';
import { INDICES, SECRETS } from './specialistes.js';
const { sin, cos, PI, min, max, floor, round } = Math, r0 = [0, 0, 0];

/* ---------- Données ---------- */
export const PLANTES = {
  sanguine: { nom: 'Sanguine', c: '#ff4a5a', prix: 12, n: 1, txt: '+35 % de vie', f: (s) => { s.vieMax = round(s.vieMax * 1.35); } },
  braisette: { nom: 'Braisette', c: '#ff8a3a', prix: 14, n: 1, txt: '+30 % de dégâts', f: (s) => { s.att *= 1.3; } },
  menthe: { nom: 'Menthe de givre', c: '#8fdcff', prix: 14, n: 1, txt: '20 % de recharge en moins', f: (s) => { s.rech = min(65, s.rech + 20); } },
  racine: { nom: 'Racine de pierre', c: '#c9b48a', prix: 14, n: 1, txt: '15 % de dégâts subis en moins', f: (s) => { s.resi = min(75, s.resi + 15); } },
  oeil: { nom: 'Œil-de-nuit', c: '#c06aff', prix: 20, n: 2, txt: '+15 % de critique, +50 % de dégâts critiques', f: (s) => { s.crit = min(90, s.crit + 15); s.dcrit += 50; } },
  trefle: { nom: 'Trèfle doré', c: '#ffd84f', prix: 24, n: 2, txt: '+150 % de chance de butin', f: (s) => { s.chance += 150; } },
  lys: { nom: 'Lys des seuils', c: '#ff9ac8', prix: 34, n: 3, txt: 'Te relève une fois par minute au lieu de mourir', f: (s) => { s.pouvoirs.add('sursis'); } },
  rose: { nom: 'Rose d’éclats', c: '#6fa8ff', prix: 20, n: 3, txt: 'Se récolte en éclats, sans élixir', eclats: 1 },
};
const B = (k, nom, txt, s) => ({ k, nom, txt, s });
export const TROPHEES = [
  B('cerf', 'Ramure du Cerf-Roi', '% de dégâts', { deg: 3 }), B('peager', 'Heaume du Péager', '% de chance de butin', { chance: 5 }), B('veuve', 'Plume de la Veuve', '% de dégâts critiques', { dcrit: 5 }), B('vase', 'Œil de la Mère des Vases', '% de vie', { vieP: 3 }), B('batisseur', 'Équerre du Bâtisseur', '% d’armure', { armP: 4 }), B('reflet', 'Éclat de miroir', '% de dégâts des compétences', { comp: 4 }), B('sansseuil', 'Poignée du Sans-Seuil', '% de dégâts aux boss', { boss: 5 }),
  B('souveraine', 'Larme de verre', '% de dégâts critiques', { dcrit: 5 }), B('relieur', 'Page blanche', '% de dégâts des compétences', { comp: 5 }),
  B('cierges', 'Couronne de cire', '% de dégâts', { deg: 4 }), B('sonneur', 'Battant de cloche', '% de vie', { vieP: 4 }), B('dessous', 'Noirceur en bocal', '% de dégâts aux boss', { boss: 6 }),
  B('elite', 'Tableau de chasse', '% de dégâts aux élites', { elite: 4 }), B('voleur', 'Sac du Chapardeur', '% de chance de butin', { chance: 5 }), B('coffre', 'Clé tordue', '% de chance de butin', { chance: 4 }), B('tour', 'Pierre du sommet', '% d’armure', { armP: 4 }), B('abime', 'Fragment d’Abîme', '% de dégâts', { deg: 4 }),
];
const PALIERS = { elite: [10, 50, 200, 800, 3000], coffre: [5, 25, 100, 300, 1000], voleur: [3, 12, 40, 120, 400] }, PAL = [1, 5, 15, 40, 100];
export const paliers = (k) => PALIERS[k] || PAL;
export const palier = (H, k) => { const n = (H.tro || {})[k] || 0; return paliers(k).filter((p) => n >= p).length; };
export const man = (H) => (H.man = Object.assign({ jardin: 0, tro: 0, plots: [], cave: {}, prep: [] }, H.man || {}));
export const palierActif = (H, k) => min(palier(H, k), (H.man && H.man.tro) || 0);
export const COUTS = { jardin: [[50, 0], [160, 0], [420, 2], [1100, 5], [2600, 10]], tro: [[80, 0], [220, 0], [560, 2], [1400, 5], [3200, 10]] };
export const nbPlots = (n) => (n ? n + 1 : 0);
export const nbElixirs = (n) => (n >= 5 ? 3 : n >= 3 ? 2 : 1);
export const prixGraine = (H, k) => round(PLANTES[k].prix * (1 + H.niv * 0.05));
L.setBonusMaison((H) => { const s = {}; for (const t of TROPHEES) { const p = palierActif(H, t.k); if (p) for (const k in t.s) s[k] = (s[k] || 0) + t.s[k] * p; } return s; });
export function reprendTrophees(H, CHAP) { if (H.tro) return; H.tro = {}; for (const c of CHAP) if (H.chap > c.n) H.tro[c.boss] = 1; for (const b in H.echos || {}) H.tro[b] = max(H.tro[b] || 0, H.echos[b]); for (const k in H.decouv) if (k.startsWith('boss_')) H.tro[k.slice(5)] = max(H.tro[k.slice(5)] || 0, 1); }

/* ---------- Décor ---------- */
const PL = [[3.6, 16], [6.6, 16], [9.4, 16], [3.6, 20.4], [6.6, 20.4], [9.4, 20.4]];
const COUL = ['#8a5a3a', '#b8c0cc', '#e8b84a', '#8fdcff', '#ff8ac6'];
const FORMES = {
  cerf: (c) => [-1, 1].flatMap((s) => [P(caps(3), c, [s * 0.2, 0.42, 0], [0, 0, s * -0.7], [0.07, 0.3, 0.07]), P(caps(3), c, [s * 0.42, 0.75, 0], [0, 0, s * 0.15], [0.055, 0.28, 0.055]), P(caps(3), c, [s * 0.55, 0.62, 0.1], [0.5, 0, s * -0.8], [0.04, 0.16, 0.04])]).concat([P(boule(9), '#d8ccb0', [0, 0.18, 0.05], r0, [0.17, 0.22, 0.2])]),
  peager: (c) => [P(cyl(0.24, 0.3, 12), c, [0, 0.35, 0], r0, [1, 0.6, 1]), P(boule(10), c, [0, 0.62, 0], r0, [0.25, 0.2, 0.25]), P(boite(), '#0c0a0c', [0, 0.45, 0.24], r0, [0.34, 0.06, 0.1]), P(cone(6), '#7a1820', [0, 0.92, -0.04], [-0.3, 0, 0], [0.07, 0.4, 0.07])],
  veuve: (c) => [P(caps(3), '#d8ccb0', [0, 0.4, 0], [0, 0, 0.35], [0.025, 0.5, 0.025]), ...[0, 1, 2, 3, 4].map((i) => P(boule(8), c, [0.02 + i * -0.05, 0.3 + i * 0.13, 0], [0, 0, 0.35], [0.17 - i * 0.02, 0.12, 0.03]))],
  vase: (c) => [P(boule(14), '#c8d890', [0, 0.38, 0], r0, 0.33), P(boule(12), c, [0, 0.38, 0.14], r0, [0.22, 0.22, 0.22]), P(boule(8), '#0c0a0c', [0, 0.38, 0.33], r0, [0.05, 0.15, 0.06])],
  batisseur: (c) => [P(boite(), c, [-0.18, 0.45, 0], r0, [0.11, 0.85, 0.09]), P(boite(), c, [0.08, 0.1, 0], r0, [0.62, 0.11, 0.09]), P(tore(0.12), '#ffe08a', [0.12, 0.45, 0], r0, 0.16, 0.6)],
  reflet: (c) => [P(cris(), '#b8a8e8', [0, 0.45, 0], [0, 0.4, 0.15], [0.2, 0.46, 0.07], 0.7), P(tore(0.1), c, [0, 0.1, 0], [PI / 2, 0, 0], 0.24)],
  sansseuil: (c) => [P(cyl(0.22, 0.22, 14), c, [0, 0.42, 0], [PI / 2, 0, 0], [1, 0.07, 1]), P(boule(10), c, [0, 0.42, 0.17], r0, 0.12), P(cyl(0.04, 0.04, 6), c, [0, 0.42, 0.08], [PI / 2, 0, 0], [1, 0.16, 1]), P(boite(), '#1a1014', [0, 0.22, 0.05], r0, [0.05, 0.12, 0.04])],
  souveraine: (c) => [P(cris(), '#a8f0e8', [0, 0.5, 0], [0, 0.4, 0.1], [0.17, 0.46, 0.14], 0.9), P(cris(), c, [0.17, 0.24, 0.05], [0, 0, -0.5], [0.08, 0.22, 0.07]), P(cris(), c, [-0.17, 0.24, 0.03], [0, 0, 0.5], [0.08, 0.22, 0.07])],
  relieur: (c) => [P(boite(), c, [-0.2, 0.3, 0], [0.5, 0, 0.18], [0.4, 0.05, 0.54]), P(boite(), c, [0.2, 0.3, 0], [0.5, 0, -0.18], [0.4, 0.05, 0.54]), P(boite(), '#efe4c8', [-0.19, 0.34, 0.01], [0.5, 0, 0.18], [0.36, 0.05, 0.48]), P(boite(), '#efe4c8', [0.19, 0.34, 0.01], [0.5, 0, -0.18], [0.36, 0.05, 0.48]), P(cyl(0.14, 0.2, 8), '#4a3022', [0, 0.1, 0], r0, [1, 0.2, 1])],
  cierges: (c) => [P(tore(0.09), c, [0, 0.14, 0], [PI / 2, 0, 0], 0.27), ...[0, 1, 2, 3, 4, 5].flatMap((i) => { const a = i * 1.047, h = 0.25 + (i % 3) * 0.08; return [P(cyl(0.045, 0.05, 7), '#efe4c8', [cos(a) * 0.27, 0.14 + h / 2, sin(a) * 0.27], r0, [1, h, 1]), P(boule(6), '#ffb04a', [cos(a) * 0.27, 0.2 + h, sin(a) * 0.27], r0, [0.03, 0.06, 0.03], 3)]; })],
  sonneur: (c) => [P(cyl(0.16, 0.36, 14), c, [0, 0.45, 0], r0, [1, 0.55, 1]), P(tore(0.12), c, [0, 0.2, 0], [PI / 2, 0, 0], 0.35), P(tore(0.2), c, [0, 0.8, 0], r0, 0.09), P(boule(8), '#3a2a20', [0, 0.12, 0], r0, 0.09)],
  dessous: (c) => [P(cyl(0.24, 0.24, 14), '#1c3a38', [0, 0.35, 0], r0, [1, 0.6, 1]), P(boule(10), '#3affd0', [0, 0.35, 0], r0, [0.12, 0.16, 0.12], 2), P(cyl(0.2, 0.26, 12), c, [0, 0.7, 0], r0, [1, 0.12, 1])],
  elite: (c) => [P(boule(10), '#d8ccb0', [0, 0.4, 0], r0, [0.22, 0.25, 0.26]), P(boule(6), '#0c0a0c', [-0.08, 0.42, 0.21], r0, 0.06), P(boule(6), '#0c0a0c', [0.08, 0.42, 0.21], r0, 0.06), P(tore(0.1), c, [0, 0.62, 0], [PI / 2, 0, 0], 0.19)],
  voleur: (c) => [P(boule(10), '#a08050', [0, 0.28, 0], r0, [0.3, 0.28, 0.27]), P(cone(8), '#a08050', [0, 0.6, 0], [PI, 0, 0], [0.14, 0.24, 0.14]), P(tore(0.2), '#5a4030', [0, 0.51, 0], [PI / 2, 0, 0], 0.09), P(cyl(0.09, 0.09, 10), c, [0.28, 0.08, 0.2], [0.3, 0, 0], [1, 0.03, 1]), P(cyl(0.09, 0.09, 10), c, [0.16, 0.05, 0.32], r0, [1, 0.03, 1])],
  coffre: (c) => [P(tore(0.2), c, [0, 0.72, 0], r0, 0.15), P(cyl(0.04, 0.04, 7), c, [0, 0.35, 0], [0, 0, 0.08], [1, 0.62, 1]), P(boite(), c, [0.09, 0.12, 0], r0, [0.18, 0.07, 0.05]), P(boite(), c, [0.07, 0.25, 0], r0, [0.13, 0.06, 0.05])],
  tour: (c) => [P(cyl(0.2, 0.28, 8), '#8a8494', [0, 0.35, 0], r0, [1, 0.6, 1]), ...[0, 1, 2, 3].map((i) => P(boite(), '#8a8494', [cos(i * 1.571) * 0.19, 0.72, sin(i * 1.571) * 0.19], r0, [0.13, 0.15, 0.13])), P(tore(0.1), c, [0, 0.1, 0], [PI / 2, 0, 0], 0.29)],
  abime: (c) => [P(cris(), '#ff4a8a', [0, 0.5, 0], [0.2, 0, 0.2], [0.18, 0.42, 0.18], 1.6), P(cris(), c, [0.2, 0.25, 0.1], [0.3, 0, -0.5], [0.09, 0.22, 0.09]), P(cris(), c, [-0.18, 0.22, -0.05], [0, 0, 0.6], [0.08, 0.2, 0.08])],
};
const pousse = (k, s) => { const c = PLANTES[k].c, o = [], n = s >= 1 ? 7 : s > 0.4 ? 5 : 3, H = 0.28 + s * 0.75; for (let i = 0; i < n; i++) { const a = i * 2.4, d = i ? 0.28 : 0, h = H * (0.75 + (i * 7 % 5) * 0.09), x = cos(a) * d, z = sin(a) * d; o.push(P(cyl(0.025, 0.035, 5), '#3f6a3a', [x, 0.5 + h / 2, z], [sin(a) * 0.15, 0, -cos(a) * 0.15], [1, h, 1]), P(cone(4), '#5a8a48', [x + 0.09, 0.55 + h * 0.4, z], [0.3, a, -0.9], [0.06, 0.32, 0.03]), P(cone(4), '#4a7a42', [x - 0.09, 0.55 + h * 0.6, z], [-0.3, a, 0.9], [0.06, 0.3, 0.03])); if (s >= 1) { o.push(P(boule(8), c, [x, 0.56 + h, z], r0, [0.09, 0.1, 0.09], 1.1)); for (let j = 0; j < 5; j++) o.push(P(boule(6), c, [x + cos(j * 1.257) * 0.11, 0.54 + h, z + sin(j * 1.257) * 0.11], r0, [0.07, 0.03, 0.07], 0.35)); } else if (s > 0.4) o.push(P(boule(6), c, [x, 0.54 + h, z], r0, [0.05, 0.08, 0.05], 0.2)); } return o; };

export function aile(z, H, portail) {
  const m = matiere({ rim: 0x5a4a70, rimF: 0.15, gr: 0.75, ech: 0.6 }), F = [], K = [], M = man(H), arche = (x) => F.push(P(cyl(0.28, 0.34, 10), '#7c7484', [x, 1.6, 13.1], r0, [1, 3.2, 1]), P(boite(), '#8d8496', [x, 0.25, 13.1], r0, [0.85, 0.5, 0.85]), P(boite(), '#8d8496', [x, 3.25, 13.1], r0, [0.85, 0.26, 0.85]), P(boule(8), '#ffb95a', [x, 3.55, 13.1], r0, [0.1, 0.17, 0.1], 3));
  for (const x of [-10.6, -1.7, 1.7, 10.6]) { arche(x); z.bloque(x, 13.1, 0.5); }
  // galerie des trophées : dalles sombres et tapis
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) K.push(P(boite(), (i + j) % 2 ? '#3a333f' : '#4a4250', [-10.5 + i * 1.9, -0.1, 13.9 + j * 1.9], r0, [1.86, 0.2, 1.86]));
  K.push(P(boite(), '#5a5262', [0, -0.13, 19], r0, [23.6, 0.2, 13.8]));
  K.push(P(boite(), '#3a2050', [-5.8, 0.01, 19], r0, [9.4, 0.03, 1.8]), P(boite(), '#c79a4a', [-5.8, 0.02, 18.15], r0, [9.4, 0.03, 0.09]), P(boite(), '#c79a4a', [-5.8, 0.02, 19.85], r0, [9.4, 0.03, 0.09]));
  // jardin : terre, herbe et allée de pierre
  K.push(P(boite(), '#2e4030', [6.2, -0.1, 19.6], r0, [10.6, 0.2, 13.2])); for (let i = 0; i < 16; i++) K.push(P(cyl(0.42, 0.45, 7), i % 3 ? '#6a6670' : '#7a7480', [2 + (i % 8) * 1.2, 0.02, 18.2 + (i > 7 ? 4.2 : 0) + sin(i * 5) * 0.12], [0, i, 0], [1 + sin(i) * 0.12, 0.06, 1]));
  for (let i = 0; i < 90; i++) { const x = 1.6 + (i * 37 % 97) / 97 * 9.2, y = 13.8 + (i * 53 % 89) / 89 * 11; K.push(P(cone(4), i % 2 ? '#4a6a40' : '#3c5a38', [x, 0.12, y], [sin(i) * 0.3, i, cos(i) * 0.3], [0.05, 0.3 + (i % 4) * 0.06, 0.03])); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) F.push(P(boite(), i % 2 ? '#3b2720' : '#462f26', [s * 11.45, 0.75, 13.9 + i * 1.95], r0, [0.12, 1.5, 1.85])); F.push(P(boite(), '#4a3b52', [-11.75, 4.2, 19], r0, [0.5, 9, 13]), P(boite(), '#4a3b52', [11.75, 4.2, 19], r0, [0.5, 9, 13]));
  // fontaine au fond du jardin
  F.push(P(cyl(1.0, 1.1, 14), '#6e6a74', [6.6, 0.25, 23.8], r0, [1, 0.5, 1]), P(cyl(0.86, 0.86, 14), '#4a9ab8', [6.6, 0.47, 23.8], r0, [1, 0.08, 1], 0.3), P(cyl(0.12, 0.2, 8), '#6e6a74', [6.6, 0.8, 23.8], r0, [1, 0.9, 1]), P(cyl(0.45, 0.2, 12), '#7c7884', [6.6, 1.25, 23.8], r0, [1, 0.16, 1])); z.bloque(6.6, 23.8, 1.2);
  z.g.add(maille(K, matiere({ rimF: 0.05, gr: 0.9, ech: 0.8 }), false), maille(F, m)); z.feux.push({ x: -1.7, y: 3.5, z: 13.1, e: 0.4 }, { x: 1.7, y: 3.5, z: 13.1, e: 0.4 });
  z.lumieres.push({ c: 0xffa050, i: 24, d: 13, p: [0, 3.4, 14.4], vac: 1 }, { c: 0x9ad8ff, i: 26, d: 13, p: [6.4, 3.6, 19] }, { c: 0xb08aff, i: 26, d: 13, p: [-6, 3.6, 19] });
  z.inter.push({ x: 1.9, z: 14.9, r: 1.6, id: 'jardin', nom: M.jardin ? 'Le jardin' : 'Restaurer le jardin' }, { x: -1.9, z: 14.9, r: 1.6, id: 'trophees', nom: M.tro ? 'Les trophées' : 'Restaurer la galerie' });
  for (const [x, y] of PL) z.bloque(x, y, 0.95); TROPHEES.forEach((t, i) => { const [x, y] = place(i); z.bloque(x, y, 0.42); });
  if (H.chap >= 4) { const p = portail('#ff3a7a', { large: 1.2, haut: 2.8 }); z.ajoute(p, -10.9, 9.6, PI / 2, 0.95); z.portails.push(p); z.bloque(-11, 8.1, 0.5); z.bloque(-11, 11.1, 0.5); z.inter.push({ x: -9.7, z: 9.6, r: 1.7, id: 'abime', nom: 'L’Abîme' }); }
  z.bornes = [-12, -15, 12, 26]; z.sdf = (x, y) => Math.max(Math.abs(x) - 11, Math.abs(y - 6) - 18.9);
  z.vivant = null; majAile(z, H);
}
const place = (i) => [-10 + (i % 6) * 1.64, [15.8, 21.4, 23.6][floor(i / 6)]];
export function majAile(z, H) {
  if (z.vivant) { z.g.remove(z.vivant); z.vivant.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } const M = man(H), F = [], n = nbPlots(M.jardin);
  PL.forEach(([x, y], i) => { const ok = i < n; F.push(P(boite(), ok ? '#6a4a32' : '#3a3230', [x, 0.22, y], r0, [1.7, 0.44, 1.5]), P(boite(), ok ? '#2c1e18' : '#28242a', [x, 0.45, y], r0, [1.5, 0.08, 1.3])); const p = ok && M.plots[i]; if (p) for (const q of pousse(p.k, min(1, 0.15 + 0.85 * p.n / PLANTES[p.k].n))) F.push({ ...q, p: [q.p[0] + x, q.p[1], q.p[2] + y] }); });
  TROPHEES.forEach((t, i) => { const [x, y] = place(i), p = palier(H, t.k); F.push(P(cyl(0.32, 0.38, 10), M.tro ? '#6a6274' : '#38343e', [x, 0.45, y], r0, [1, 0.9, 1]), P(cyl(0.4, 0.4, 10), M.tro ? '#8d8496' : '#48434e', [x, 0.92, y], r0, [1, 0.1, 1])); if (p) for (const q of FORMES[t.k](COUL[p - 1])) F.push({ ...q, p: [q.p[0] * 1.15 + x, q.p[1] * 1.15 + 0.97, q.p[2] * 1.15 + y], s: Array.isArray(q.s) ? q.s.map((v) => v * 1.15) : (q.s ?? 1) * 1.15 }); });
  z.vivant = maille(F, matiere({ rim: 0xb8a8d8, rimF: 0.22, gr: 0.6, ech: 1 })); z.g.add(z.vivant); for (const o of z.inter) { if (o.id === 'jardin') o.nom = M.jardin ? 'Le jardin' : 'Restaurer le jardin'; if (o.id === 'trophees') o.nom = M.tro ? 'Les trophées' : 'Restaurer la galerie'; }
}

/* ---------- L'Abîme : donjons à clés ---------- */
export const nivAbime = (p) => 18 + 2 * p;
export const DUREE = 300;
export const chanceAbime = (p) => 120 + p * 15;

/* ---------- Écrans ---------- */
export const ecransManoir = {
  prixBat(k) { const M = man(this.j.H), c = COUTS[k][M[k]]; return c ? `<button class="prim" data-a="bat" data-v="${k}" ${this.j.H.eclats < c[0] || (this.j.H.coeurs || 0) < c[1] ? 'disabled' : ''}>${M[k] ? 'Agrandir' : 'Restaurer'} (${c[0]} éclats${c[1] ? `, ${c[1]} cœurs d’Abîme` : ''})</button>` : '<button disabled>Au maximum</button>'; },
  bourse() { const { H } = this.j; return `<p>Tu as <b>${L.court(H.eclats)} éclats</b>${H.coeurs ? ` et <b>${H.coeurs} cœurs d’Abîme</b>` : ''}.</p>`; },
  jardin(pl) {
    const { H } = this.j, M = man(H), n = nbPlots(M.jardin); this.jp = pl;
    if (pl !== undefined && pl !== null) return this.ouvre(`<div class="tete"><button class="ferme" data-a="jret">Retour</button><h2>Planter</h2></div><div class="defile">${this.bourse()}<p>Une plante grandit chaque fois que tu bats un boss, n’importe où.</p>${Object.entries(PLANTES).map(([k, p]) => `<button class="don" data-a="plante" data-v="${k}" style="--c:${p.c}" ${H.eclats < prixGraine(H, k) ? 'disabled' : ''}><b>${p.nom} · ${prixGraine(H, k)} éclats</b><span>${p.txt}. Mûrit en ${p.n} boss.</span></button>`).join('')}</div>`, 'dons');
    const cave = Object.keys(M.cave).filter((k) => M.cave[k] > 0), ne = nbElixirs(M.jardin);
    this.ouvre(`${this.tete('Le jardin')}<div class="defile">${this.bourse()}${n ? `<h3 class="sst">Parcelles</h3>${[...Array(n)].map((_, i) => { const p = M.plots[i], q = p && PLANTES[p.k], mur = p && p.n >= q.n; return `<div class="lot" style="--c:${q ? q.c : '#8a7a60'}"><div><b>${q ? q.nom : 'Parcelle libre'}</b><small>${q ? (mur ? 'Mûre' : `Encore ${q.n - p.n} boss`) : 'Prête à recevoir une graine'}</small></div><button data-a="${mur ? 'recolte' : 'parcelle'}" data-v="${i}" ${p && !mur ? 'disabled' : ''}>${mur ? 'Récolter' : p ? 'Pousse' : 'Planter'}</button></div>`; }).join('')}<h3 class="sst">Élixirs à emporter (${M.prep.length} sur ${ne})</h3>${cave.length ? cave.map((k) => `<div class="lot" style="--c:${PLANTES[k].c}"><div><b>${PLANTES[k].nom}</b> × ${M.cave[k]}<small>${PLANTES[k].txt}</small></div><button data-a="prep" data-v="${k}">${M.prep.includes(k) ? 'Retirer' : 'Emporter'}</button></div>`).join('') : '<p>Récolte une plante mûre pour obtenir un élixir.</p>'}<p>Les élixirs choisis se boivent en quittant le manoir et durent jusqu’à ton retour.</p>` : '<p>Les parcelles sont en friche. Restaure le jardin pour cultiver des plantes, et en tirer des élixirs qui t’aident pendant toute une sortie.</p>'}</div><div class="bas">${this.prixBat('jardin')}</div>`, 'plein');
  },
  trophees() {
    const { H } = this.j, M = man(H); this.ouvre(`${this.tete('La galerie des trophées')}<div class="defile">${this.bourse()}<p>${M.tro ? `Galerie de niveau ${M.tro} : elle active les trophées jusqu’au palier ${M.tro}. Les bonus sont permanents.` : 'La galerie est vide. Restaure-la pour exposer tes victoires : chaque trophée donne un bonus permanent.'}</p>${TROPHEES.map((t) => { const n = (H.tro || {})[t.k] || 0, p = palier(H, t.k), a = palierActif(H, t.k), s = paliers(t.k), v = Object.values(t.s)[0], sec = SECRETS.includes(t.k) && !n; return `<div class="lot" style="--c:${p ? COUL[p - 1] : '#5a5560'}"><div><b>${sec ? 'Trophée inconnu' : t.nom}</b> ${p ? `<em class="pal">Palier ${p}</em>` : ''}<small>${sec ? INDICES[t.k][1] : `${a ? `<span class="plus">+${v * a} ${t.txt}</span>` : p ? `+${v * p} ${t.txt}, galerie à agrandir` : `+${v} ${t.txt} par palier`} · ${p < 5 ? `${n} sur ${s[p]}` : `${n}, au maximum`}`}</small></div>${SECRETS.includes(t.k) && n ? `<button data-a="revanche" data-v="${t.k}">Revanche</button>` : ''}</div>`; }).join('')}</div><div class="bas">${this.prixBat('tro')}</div>`, 'plein');
  },
  abime() {
    const { H, S } = this.j, mx = this.j.ouvreAbime(); this.pa = max(1, min(this.pa || mx, mx)); const p = this.pa, n = nivAbime(p), f = this.j.nivForce();
    this.ouvre(`${this.tete('L’Abîme')}<div class="defile"><p>Cinq minutes pour remplir la jauge en abattant tout ce qui bouge, puis vaincre le gardien. Réussis à temps et un palier plus profond s’ouvre.</p><div class="rangs"><button data-a="abm" data-v="-1" ${p < 2 ? 'disabled' : ''} aria-label="Palier inférieur">−</button><b>Palier ${p}</b><button data-a="abm" data-v="1" ${p >= mx ? 'disabled' : ''} aria-label="Palier supérieur">+</button></div>${mx > 10 ? '<p><button class="pt" data-a="abm" data-v="-10">−10</button> <button class="pt" data-a="abm" data-v="10">+10</button></p>' : ''}
      <table><tr><td>Niveau des ennemis</td><td class="${n <= f + 1 ? 'plus' : 'moins'}">${n}</td></tr><tr><td>Niveau que tu peux affronter</td><td>${f}</td></tr><tr><td>Chance de butin</td><td>+${chanceAbime(p)} %</td></tr><tr><td>Cœurs d’Abîme</td><td>${2 + floor(p / 4)} si tu réussis</td></tr><tr><td>Meilleur temps</td><td>${this.temps((H.abT || {})[p])}</td></tr><tr><td>Tes clés d’Abîme</td><td>${H.clesA || 0}</td></tr></table>
      <p>Une clé par descente. Elles viennent des boss de monde, du sommet des tours, des boss secrets et, à partir du rang 5, des boss des portes.</p></div><div class="bas"><button class="prim" data-a="abok" ${H.clesA > 0 ? '' : 'disabled'}>${H.clesA > 0 ? 'Descendre (1 clé)' : 'Il te faut une clé'}</button></div>`);
  },
  actionManoir(a, v) {
    const j = this.j, { H } = j, M = man(H);
    if (a === 'bat') { const c = COUTS[v][M[v]]; if (c && H.eclats >= c[0] && (H.coeurs || 0) >= c[1]) { H.eclats -= c[0]; H.coeurs = (H.coeurs || 0) - c[1]; M[v]++; j.son.niveau(); j.maj(); j.majAile(); } return v === 'tro' ? this.trophees() : this.jardin(); }
    if (a === 'jret') this.jardin(); if (a === 'parcelle') this.jardin(+v);
    if (a === 'plante') { const p = prixGraine(H, v); if (H.eclats >= p && this.jp < nbPlots(M.jardin) && !M.plots[this.jp]) { H.eclats -= p; M.plots[this.jp] = { k: v, n: 0 }; j.son.clic(); j.sauve(); j.majAile(); } this.jardin(); }
    if (a === 'recolte') { const p = M.plots[+v]; if (p && p.n >= PLANTES[p.k].n) { M.plots[+v] = null; if (PLANTES[p.k].eclats) { const g = round((60 + 9 * H.niv)); H.eclats += g; this.prise(`+${g} éclats`, '#9fd8ff'); } else { M.cave[p.k] = (M.cave[p.k] || 0) + 1; this.prise(`Élixir de ${PLANTES[p.k].nom}`, PLANTES[p.k].c); } j.son.equipe(); j.sauve(); j.majAile(); } this.jardin(); }
    if (a === 'prep') { const i = M.prep.indexOf(v); if (i >= 0) M.prep.splice(i, 1); else { if (M.prep.length >= nbElixirs(M.jardin)) M.prep.shift(); M.prep.push(v); } j.sauve(); this.jardin(); }
    if (a === 'abm') { this.pa += +v; this.abime(); } if (a === 'abok' && H.clesA > 0) { H.clesA--; this.p.hidden = true; j.entre({ nom: 'abime', p: this.pa }); } if (a === 'revanche') { this.p.hidden = true; j.entre({ nom: 'secret', boss: v }); }
  },
};
