// Ennemis à comportement propre et mécaniques des boss secrets.
import * as THREE from 'three';
import * as Fo from './formes.js';
const { sin, cos, atan2, hypot, min, max, random, floor, PI, abs } = Math, un = (l) => l[floor(random() * l.length)];
export const TYPES_SPEC = {
  guerisseur: { nom: 'Rebouteux', pv: 46, deg: 6, vit: 3.1, xp: 26, spec: 1 }, rempart: { nom: 'Porte-Rempart', pv: 105, deg: 12, vit: 2.1, xp: 30, spec: 1 }, invocateur: { nom: 'Appelle-Morts', pv: 58, deg: 8, vit: 2.4, xp: 32, spec: 1 }, kamikaze: { nom: 'Outre-Braise', pv: 30, deg: 19, vit: 5.3, xp: 16, spec: 1 },
  tireur: { nom: 'Guetteur', pv: 40, deg: 15, vit: 3.0, xp: 24, spec: 1 }, ombreur: { nom: 'Coupe-Ombre', pv: 52, deg: 14, vit: 4.4, xp: 30, spec: 1 }, colosse: { nom: 'Colosse cornu', pv: 210, deg: 18, vit: 2.0, xp: 55, spec: 1, ech: 1.45 }, fossoyeur: { nom: 'Fossoyeur', pv: 62, deg: 9, vit: 2.5, xp: 34, spec: 1 },
  scorpion: { nom: 'Scorpion de verre', comme: 'loup', pv: 38, deg: 9, vit: 4.0, portee: 2.6, prep: 0.7, cd: 1.9, xp: 14 }, momie: { nom: 'Momie des dunes', comme: 'ecorce', pv: 66, deg: 11, vit: 2.4, portee: 2.0, prep: 0.95, cd: 1.9, xp: 18 }, grimoire: { nom: 'Grimoire affamé', comme: 'sylphe', pv: 32, deg: 8, vit: 3.0, portee: 8.5, prep: 0.95, cd: 2.4, xp: 15 }, copiste: { nom: 'Copiste', comme: 'squelette', pv: 50, deg: 10, vit: 3.0, portee: 2.1, prep: 0.8, cd: 1.8, xp: 16 },
  mirage: { nom: 'Mirage', pv: 60, deg: 12, vit: 0, xp: 5, spec: 1 }, souveraine: { nom: 'La Souveraine de Verre', pv: 3200, deg: 14, vit: 3.0, xp: 720, boss: true }, relieur: { nom: 'Le Relieur', pv: 3500, deg: 15, vit: 2.3, xp: 820, boss: true },
  cierges: { nom: 'La Sœur des Cierges', pv: 2700, deg: 14, vit: 2.8, xp: 700, boss: true }, sonneur: { nom: 'Le Sonneur de Sept Heures', pv: 3300, deg: 15, vit: 2.3, xp: 760, boss: true }, dessous: { nom: 'Celui d’en Dessous', pv: 3700, deg: 15, vit: 2.7, xp: 850, boss: true },
};
export const SPECS = ['guerisseur', 'rempart', 'invocateur', 'kamikaze', 'tireur', 'ombreur', 'colosse', 'fossoyeur'];
export const SECRETS = ['cierges', 'sonneur', 'dessous'];
export const BOSS_SECRETS = {
  souveraine: { col: '#7fe8e0', dit: '« Regarde bien. Laquelle de nous te regarde ? »', ph: ['Le désert se dédouble', 'Tous les miroirs à la fois'], g: { cone: 'balaye', cercle: 'sort', charge: 'balaye', nuee: 'sort', pluie: 'sort', croix: 'sort', spirale: 'brame' }, a: [['cone', 'nuee', 'charge'], ['cone', 'nuee', 'croix', 'pluie'], ['cone', 'charge', 'croix', 'spirale', 'pluie']] },
  relieur: { col: '#5affa0', dit: '« Ton histoire est trop longue. Je vais la couper. »', ph: ['Il tourne la page', 'Dernier chapitre'], g: { cone: 'balaye', cercle: 'frappe', pluie: 'brame', croix: 'frappe', nuee: 'sort', appel: 'brame', portes: 'brame' }, a: [['cone', 'cercle', 'nuee'], ['cone', 'croix', 'nuee', 'appel'], ['cone', 'croix', 'portes', 'pluie', 'nuee']], appel: 'grimoire' },
  cierges: { col: '#ffb04a', dit: '« Ne souffle pas. Surtout, ne souffle pas. »', ph: ['Elle rallume les cierges', 'La cire coule partout'], g: { cone: 'balaye', cercle: 'sort', pluie: 'sort', spirale: 'brame', nuee: 'sort', flaques: 'brame' }, a: [['cone', 'pluie', 'cercle'], ['cone', 'pluie', 'nuee', 'flaques'], ['cone', 'nuee', 'flaques', 'spirale', 'pluie']] },
  sonneur: { col: '#ffd86a', dit: '« Un coup pour toi. Sept pour les autres. »', ph: ['La cloche se fêle', 'Il sonne sans s’arrêter'], g: { cone: 'balaye', cercle: 'frappe', charge: 'vise', croix: 'frappe', saut: 'frappe', pluie: 'frappe' }, a: [['cone', 'cercle', 'charge'], ['cone', 'cercle', 'croix', 'charge'], ['cone', 'croix', 'charge', 'pluie', 'cercle']] },
  dessous: { col: '#3affd0', dit: 'Le sol n’a plus de fond', ph: ['Il respire plus fort', 'Il a toujours été sous tes pieds'], g: { cone: 'balaye', cercle: 'frappe', ombre: 'brame', portes: 'brame', nuee: 'sort', flaques: 'brame', croix: 'frappe' }, a: [['cone', 'ombre', 'flaques'], ['cone', 'ombre', 'portes', 'nuee', 'flaques'], ['ombre', 'croix', 'portes', 'nuee', 'flaques', 'cone']] },
};
export const INDICES = {
  cierges: ['La Sœur des Cierges', 'Au sommet des tours, quelqu’un oublie un cierge noir. Trois cierges, un autel, une église sans toit.'],
  sonneur: ['Le Sonneur de Sept Heures', 'Dans la Ville arrêtée, une cloche attend sur son portique. L’heure n’a jamais dépassé sept.'],
  dessous: ['Celui d’en Dessous', 'Monte une tour jusqu’au sommet sans boire une seule potion. Puis regarde sous tes pieds.'],
};

export function creeSpec(G) {
  const { h, fx, son } = G, ec = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }, vers = (e, a, v, dt, tour = 7) => { e.ang += max(-tour * dt, min(tour * dt, ec(a, e.ang))); if (v) { e.x += sin(a) * v * dt; e.z += cos(a) * v * dt; e.v = abs(v); } };
  const amis = (e, r) => G.ennemis.filter((o) => o !== e && !o.mort && !o.d.boss && hypot(o.x - e.x, o.z - e.z) < r), touche = (e, m) => G.subit(e.deg * m, e.niv);
  // Se tient à distance, tourne autour du héros
  const distance = (e, c, dt, mi, ma) => { const v = e.vit * (e.lent > 0 ? 0.6 : 1); if (c.d > ma) vers(e, c.a, v, dt); else if (c.d < mi) { vers(e, c.a + PI, v, dt, 9); } else { e.ang += ec(c.a, e.ang) * min(1, 6 * dt); const s = sin(G.temps * 0.6 + e.ph) * 1.3; e.x += cos(c.a) * s * dt; e.z -= sin(c.a) * s * dt; e.v = abs(s); } };
  const voile = (e, on) => { e.voile = on; e.R.mat.transparent = true; e.R.mat.opacity = on ? 0.1 : 1; e.R.g.traverse((m) => { if (m.isMesh) m.castShadow = !on; }); };
  const boum = (e) => { if (e.boum) return; e.boum = 1; const r = 3.1 * (e.elite ? 1.3 : 1), x = e.x, z = e.z; fx.anneau(x, z, r + 0.4, '#ff8a2a', 0.45); fx.part(x, 0.6, z, { n: 60, c: '#ff8a2a', v: 7, vy: 5, r: 0.8, d: 0.8, t: 0.4 }); son.choc(); if (hypot(h.x - x, h.z - z) < r) touche(e, 1.25); for (const o of G.ennemis) if (o !== e && !o.mort && !o.d.boss && hypot(o.x - x, o.z - z) < r) G.blesse(o, o.pvM * 0.35, { petit: 1, muet: 1, pasCrit: 1, el: 'f' }); if (!e.mort) { e.pv = 0; G.meurt(e); } };
  const P = {
    mirage(e) { e.v = 0; },
    guerisseur(e, dt, c) {
      const l = amis(e, 10).filter((o) => o.pv < o.pvM * 0.97).sort((a, b) => a.pv / a.pvM - b.pv / b.pvM), b = l[0]; distance(e, c, dt, 6, 9.5); if (e.cd > 0) return; if (!b) { e.cd = 0.5; if (c.d < 9) { e.cd = 2.6; G.acte(e, 'sort', 0.9, () => G.eclatTir(e, atan2(h.x - e.x, h.z - e.z), 6, 0.9)); } return; }
      e.cd = 1.9; G.acte(e, 'sort', 0.75, () => { for (const o of l.slice(0, e.elite ? 4 : 2)) if (!o.mort) { o.pv = min(o.pvM, o.pv + o.pvM * (o.elite ? 0.1 : 0.3)); fx.eclair(e, o); fx.part(o.x, 1, o.z, { n: 14, c: '#6dffa0', v: 0.8, vy: 2.4, r: 0.4, d: 0.8, g: 0 }); fx.texte(o.x, 2.3, o.z, '+', { c: '#6dffa0', e: 1.2 }); } son.givre(); });
    },
    rempart(e, dt, c) {
      const v = e.vit * (e.lent > 0 ? 0.6 : 1); vers(e, c.a, 0, dt, 1.35); if (c.d > 2.5) { e.x += sin(e.ang) * v * dt; e.z += cos(e.ang) * v * dt; e.v = v; } if (e.cd > 0 || c.d > 3 || abs(ec(c.a, e.ang)) > 0.7) return; e.cd = 2.6; const g = e.ang, r = 3.3;
      G.acte(e, 'balaye', 1.0, () => { fx.arc(e.x, e.z, g, r, '#ff9a6a', 1, 1.9, 0.25, 0.8); son.choc(); if (hypot(h.x - e.x, h.z - e.z) < r && abs(ec(atan2(h.x - e.x, h.z - e.z), g)) < 1 && touche(e, 1.1)) { h.dx = sin(g) * 17; h.dz = cos(g) * 17; h.dash = 0.24; } }, [fx.danger(e.x, e.z, r, 0.8, { forme: 1, ang: g, large: 1.9 })]);
    },
    invocateur(e, dt, c) {
      distance(e, c, dt, 6.5, 10); if (e.cd > 0) return; const n = G.ennemis.filter((o) => !o.mort && o.maitre === e).length; if (n > (e.elite ? 7 : 4)) { e.cd = 2.4; G.acte(e, 'sort', 0.9, () => { for (const q of [-0.2, 0.2]) G.eclatTir(e, atan2(h.x - e.x, h.z - e.z) + q, 6, 0.7); }); return; }
      e.cd = 6; const d = 1.7, L = [0, 1, 2].map((i) => { const a = c.a + (i - 1) * 1.1; return { x: e.x + sin(a) * 2.6, z: e.z + cos(a) * 2.6 }; }); G.acte(e, 'brame', d, () => { son.lance(); for (const p of L) { const o = G.ajouteE({ t: 'squelette', x: p.x, z: p.z, petit: 1, invoque: true, biome: 'neant' }); o.maitre = e; o.suit = 1; o.etat = 'chasse'; fx.part(o.x, 0.4, o.z, { n: 22, c: '#c06aff', v: 1.5, vy: 4, r: 0.4, d: 0.8 }); } }, L.map((p) => fx.danger(p.x, p.z, 0.9, d * 0.8, { coul: '#c06aff' })));
    },
    kamikaze(e, dt, c) { const v = e.vit * (e.lent > 0 ? 0.55 : 1); if (c.d > 1.9) return vers(e, c.a + sin(G.temps * 3 + e.ph) * 0.35, v, dt, 9); e.cd = 9; G.acte(e, 'sort', 0.95, () => boum(e), [fx.danger(e.x, e.z, 3.1 * (e.elite ? 1.3 : 1), 0.76)]); },
    tireur(e, dt, c) {
      distance(e, c, dt, 7, 12.5); if (e.cd > 0 || c.d > 15) return; e.cd = 3.2; const g = atan2(h.x + h.mx * 0.5 - e.x, h.z + h.mz * 0.5 - e.z), lg = 18; e.B = { col: '#ffb040' }; e.ang = g;
      G.acte(e, 'vise', 1.35, () => { const u = (h.x - e.x) * sin(g) + (h.z - e.z) * cos(g), w = abs((h.x - e.x) * cos(g) - (h.z - e.z) * sin(g)); fx.eclair(e, { x: e.x + sin(g) * lg, z: e.z + cos(g) * lg }); for (let i = 1; i < lg; i += 1.2) fx.part(e.x + sin(g) * i, 1.1, e.z + cos(g) * i, { n: 2, c: '#ffc060', v: 0.6, d: 0.35 }); son.coupe(); if (u > 0 && u < lg && w < 0.75) touche(e, 1.35); }, [fx.danger(e.x, e.z, lg, 1.08, { forme: 2, ang: g, large: 0.8 })]);
    },
    ombreur(e, dt, c) {
      if (!e.voile && e.cache === undefined) { voile(e, true); e.cache = 0; } const v = e.vit * (e.lent > 0 ? 0.6 : 1); if (!e.voile) { e.cache -= dt; if (e.cache <= 0) { voile(e, true); fx.part(e.x, 1, e.z, { n: 26, c: '#7a5a9a', v: 2, r: 0.5, d: 0.7 }); } else return vers(e, c.a + PI + sin(e.ph) * 0.7, c.d < 8 ? v : 0, dt); }
      const b = h.ang + PI, X = h.x + sin(b) * 1.7, Z = h.z + cos(b) * 1.7, dx = X - e.x, dz = Z - e.z, q = hypot(dx, dz); if (random() < 0.08) fx.part(e.x, 0.2, e.z, { c: '#8a6ab0', v: 0.3, vy: 0.8, d: 0.6 }); if (q > 0.7 && !(c.d < 2 && e.cd < -1.2)) return vers(e, atan2(dx, dz), v * 1.15, dt, 12); if (e.cd > 0) return;
      e.cd = 1.2; const g = c.a; e.ang = g; voile(e, false); e.cache = 2.8; son.esquive(); G.acte(e, 'coup', 0.8, () => { fx.arc(e.x, e.z, g, 2.7, '#ff5a7a', 1, 1.8, 0.2, 0.7); son.coupe(); if (hypot(h.x - e.x, h.z - e.z) < 2.8 && abs(ec(atan2(h.x - e.x, h.z - e.z), g)) < 1) touche(e, 1.5); }, [fx.danger(e.x, e.z, 2.7, 0.64, { forme: 1, ang: g, large: 1.8 })]);
    },
    colosse(e, dt, c) {
      if (e.rue) { const r = e.rue; r.t -= dt; const x = e.x, z = e.z, v = 15; e.x += sin(r.g) * v * dt; e.z += cos(r.g) * v * dt; e.ang = r.g; e.v = 9; fx.part(e.x, 0.3, e.z, { n: 2, c: '#a08a78', v: 2, vy: 2, r: 0.6, d: 0.5 }); if (!r.ok && hypot(h.x - e.x, h.z - e.z) < e.ry + 0.6 && touche(e, 1.5)) { r.ok = 1; h.dx = sin(r.g) * 20; h.dz = cos(r.g) * 20; h.dash = 0.25; } const p = { x: e.x, z: e.z }; G.zone.corrige(p, min(0.8, e.ry * 0.8)); const mur = hypot(p.x - e.x, p.z - e.z) > 0.1; if (mur || r.t <= 0) { e.rue = null; e.x = p.x; e.z = p.z; e.cd = 2; if (mur) { e.stun = 3; e.sonne2 = 3; son.choc(); G.secoue(0.6); fx.anneau(e.x, e.z, 3, '#ffe9a0', 0.4); fx.texte(e.x, 3.2, e.z, 'Assommé', { c: '#ffe9a0', e: 1.2 }); } } return; }
      const v = e.vit * (e.lent > 0 ? 0.6 : 1); vers(e, c.a, c.d > 2.8 ? v : 0, dt, 3); if (e.cd > 0) return; const g = c.a; if (c.d > 4.5 && c.d < 14) { e.cd = 3.4; e.ang = g; G.acte(e, 'vise', 1.25, () => { e.rue = { g, t: 0.95 }; son.brame(); }, [fx.danger(e.x, e.z, 14, 1.0, { forme: 2, ang: g, large: 2.2 })]); }
      else if (c.d < 4) { e.cd = 2.8; const r = 3.6; G.acte(e, 'frappe', 1.2, () => { son.choc(); G.secoue(0.35); fx.anneau(e.x, e.z, r, '#ffb08a', 0.35); if (hypot(h.x - e.x, h.z - e.z) < r) touche(e, 1.2); }, [fx.danger(e.x, e.z, r, 0.96)]); }
    },
    fossoyeur(e, dt, c) {
      distance(e, c, dt, 6, 9); if (e.cd > 0) return; const l = G.corps.filter((k) => hypot(k.x - e.x, k.z - e.z) < 13).slice(0, e.elite ? 5 : 3), n = G.ennemis.filter((o) => !o.mort && o.maitre === e).length; if (!l.length || n > 5) { e.cd = l.length ? 2.5 : 0.6; if (c.d < 10 && l.length) G.acte(e, 'sort', 0.9, () => G.eclatTir(e, atan2(h.x - e.x, h.z - e.z), 6.4, 1)); return; }
      e.cd = 4.2; G.acte(e, 'frappe', 1.3, () => { son.brame(); for (const k of l) { const i = G.corps.indexOf(k); if (i < 0) continue; G.corps.splice(i, 1); const o = G.ajouteE({ t: 'squelette', x: k.x, z: k.z, petit: 1, invoque: true, biome: 'allie' }); o.maitre = e; o.suit = 1; o.etat = 'chasse'; o.cd = 0.8; fx.part(k.x, 0.3, k.z, { n: 26, c: '#8ad8ff', v: 1.4, vy: 4.5, r: 0.4, d: 0.9 }); fx.anneau(k.x, k.z, 1.4, '#8ad8ff', 0.5); } }, l.map((k) => fx.danger(k.x, k.z, 0.8, 1.04, { coul: '#8ad8ff' })));
    },
  };
  /* --- mécaniques des boss secrets --- */
  const cierge = (p) => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.5, 9), new THREE.MeshStandardMaterial({ color: '#efe4c8', roughness: 0.6 })), f = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.2, 0.8) })), d = Fo.disque('#ffb04a', 2); a.position.y = 0.75; a.castShadow = true; f.position.y = 1.75; f.scale.y = 1.7; d.scale.setScalar(1.7); d.position.y = 0.06; g.add(a, f, d); g.position.set(p.x, 0, p.z); G.zone.g.add(g); return { ...p, g, f, d, on: true }; };
  const M = {
    // Trois Souveraines : deux ne sont que du verre
    souveraine(e, dt) {
      e.mi = (e.mi ?? 9) - dt; if (e.mi > 0 || e.acte || e.charge || e.spirale > 0) return; e.mi = e.phase === 3 ? 12 : 17; const a = G.zone.arene, n = e.phase === 3 ? 4 : 3, d = random() * 6.28, L = [...Array(n)].map((_, i) => ({ x: a.x + sin(d + i * 6.283 / n) * 7, z: a.z + cos(d + i * 6.283 / n) * 7 })); fx.part(e.x, 1.6, e.z, { n: 70, c: '#a8f0e8', v: 5, r: 1, d: 0.9 }); son.givre(); for (const o of G.ennemis) if (o.t === 'mirage' && !o.mort) { o.pv = 0; G.meurt(o); }
      const v = floor(random() * n); L.forEach((p, i) => { fx.part(p.x, 1.6, p.z, { n: 40, c: '#ffffff', v: 3, r: 0.8, d: 0.8 }); if (i === v) { e.x = p.x; e.z = p.z; return; } const o = G.ajouteE({ t: 'mirage', x: p.x, z: p.z, invoque: true }); o.suit = 1; o.etat = 'chasse'; o.R.g.traverse((m) => { if (m.isMesh) m.castShadow = false; }); }); G.annonce('Mirages', 'La vraie a une ombre', 2); e.cd = 1.6; return true;
    },
    // Une moitié de l'arène se referme comme une page
    relieur(e, dt) {
      e.pg = (e.pg ?? 8) - dt; if (e.pg > 0) return; e.pg = e.phase === 3 ? 9 : 13; const a = G.zone.arene, R = a.r + 1, page = (s, t, d) => G.planifie(t, () => { if (e.mort) return; fx.danger(a.x + s * R / 2, a.z + R, 2 * R, d, { forme: 2, ang: PI, large: R }); G.planifie(d, () => { if (e.mort) return; son.choc(); G.secoue(0.8); for (let i = 0; i < 40; i++) fx.part(a.x + s * random() * R, 0.2, a.z + (random() - 0.5) * 2 * R, { n: 2, c: '#efe4c8', v: 1.5, vy: 5, r: 0.4, d: 0.8 }); if ((h.x - a.x) * s > -0.1) G.subit(1, e.niv, { sur: true, frac: 0.33 }); }); }), s = h.x > a.x ? 1 : -1, d = e.phase === 3 ? 2.1 : 2.6; son.lance(); G.annonce(s > 0 ? 'Page de droite' : 'Page de gauche', 'Change de côté', 1.6); page(s, 0, d); if (e.phase > 1) page(-s, d + 0.5, d);
    },
    cierges(e, dt) {
      const a = G.zone.arene; if (e.phL !== e.phase) { e.phL = e.phase; if (!e.ci) e.ci = [0, 1, 2, 3].map((i) => cierge({ x: a.x + sin(i * PI / 2 + 0.78) * (a.r - 4), z: a.z + cos(i * PI / 2 + 0.78) * (a.r - 4) })); for (const c of e.ci) { c.on = true; c.t = 0; c.f.visible = c.d.visible = true; } G.planifie(e.phase > 1 ? 1.9 : 2.9, () => G.annonce('Souffle les cierges', 'Elle est intouchable tant qu’ils brûlent', 2.6)); }
      const n = e.ci.filter((c) => c.on).length; for (const c of e.ci) { if (!c.on) continue; c.d.material.uniforms.t.value = G.temps; c.f.scale.y = 1.7 + sin(G.temps * 11 + c.x) * 0.25; if (random() < 0.3) fx.part(c.x, 1.9, c.z, { c: '#ffb04a', v: 0.3, vy: 1.6, r: 0.1, d: 0.6, g: -0.5 }); if (random() < 0.12) fx.part(c.x + (e.x - c.x) * random(), 1.5, c.z + (e.z - c.z) * random(), { c: '#ffcf6a', v: 0.1, d: 0.5, g: 0 }); if (hypot(h.x - c.x, h.z - c.z) < 1.8 && (c.t += dt) > 0.45) { c.on = false; c.f.visible = c.d.visible = false; son.givre(); fx.part(c.x, 1.9, c.z, { n: 26, c: '#8a8494', v: 0.8, vy: 2.4, r: 0.2, d: 1.2, g: -0.4 }); if (n === 1) { G.annonce('Elle vacille', 'Frappe maintenant', 1.8); e.stun = 2.6; e.inv = 0; G.annule(e); return; } } }
      if (e.ci.some((c) => c.on)) e.inv = max(e.inv || 0, 0.25);
    },
    sonneur(e, dt) {
      e.gl = (e.gl ?? 7) - dt; if (e.gl > 0) return; e.gl = e.phase === 3 ? 9.5 : 13; const a = G.zone.arene, d = e.phase === 3 ? 2.9 : 3.5, r = e.phase === 1 ? 3.6 : 3; let p; for (let i = 0; i < 40; i++) { const q = random() * 6.28, l = 4 + random() * 4; p = { x: h.x + sin(q) * l, z: h.z + cos(q) * l }; if (hypot(p.x - a.x, p.z - a.z) < a.r - 2) break; }
      const m = Fo.disque('#ffe08a', 2); m.scale.setScalar(r); m.position.set(p.x, 0.07, p.z); G.zone.g.add(m); const Z = G.zone, pil = Fo.pilier(r * 0.35, '#ffd86a'); pil.position.set(p.x, 5.5, p.z); fx.objet(pil, d, (k) => { pil.material.opacity = 0.5; }); G.annonce('Le glas va sonner', 'Réfugie-toi dans la lumière', d - 0.6); son.lanterne(); for (let i = 1; i < 4; i++) G.planifie(d * i / 4, () => son.clic());
      G.planifie(d, () => { Z.g.remove(m); if (e.mort) return; son.brame(); son.choc(); G.secoue(0.9); fx.anneau(e.x, e.z, 26, '#ffd86a', 0.8); if (hypot(h.x - p.x, h.z - p.z) > r + 0.2) G.subit(1, e.niv, { sur: true, frac: 0.6 }); else { fx.texte(h.x, 2.4, h.z, 'À l’abri', { c: '#ffe08a', e: 1.1 }); e.stun = 1.4; G.annule(e); } });
    },
    dessous(e, dt) {
      if (e.aspire > 0) { e.aspire -= dt; const dx = e.x - h.x, dz = e.z - h.z, d = hypot(dx, dz), f = (e.phase === 3 ? 5.3 : 4.6) * min(1, d / 2); h.x += dx / (d || 1) * f * dt; h.z += dz / (d || 1) * f * dt; for (let i = 0; i < 3; i++) { const a = random() * 6.28, r = 3 + random() * 9; fx.part(e.x + sin(a) * r, 0.2, e.z + cos(a) * r, { c: '#3affd0', v: 0.1, vy: 0.6, d: 0.5, g: 0 }); } if (e.aspire <= 0) { son.nova(); G.secoue(0.8); fx.anneau(e.x, e.z, 6.6, '#3affd0', 0.6); fx.part(e.x, 0.5, e.z, { n: 90, c: '#3affd0', v: 8, vy: 5, r: 1.5, d: 0.9 }); if (hypot(h.x - e.x, h.z - e.z) < 6.4 && touche(e, 1.7)) { e.pv = min(e.pvM, e.pv + e.pvM * 0.05); G.annonce('Il se nourrit', '', 1.2); } e.cd = 1; } return true; }
      e.asp = (e.asp ?? 8) - dt; if (e.asp < 0 && !e.acte) { e.asp = e.phase === 3 ? 9 : 13; e.aspire = 2.7; fx.danger(e.x, e.z, 6.4, 2.7); G.annonce('Fuis', 'Il t’attire sous le sol', 1.6); son.brame(); return true; }
    },
  };
  return {
    pense(e, dt, c) { if (e.sonne2 > 0) e.sonne2 -= dt; P[e.t](e, dt, c); }, meca: (e, dt) => (M[e.t] ? M[e.t](e, dt) : false),
    // Modifie les dégâts reçus : bouclier frontal, colosse assommé, voile levé
    recu(e, o) { if (e.t === 'mirage') { const x = e.x, z = e.z; if (!e.casse) { e.casse = 1; e.pv = 0.5; fx.danger(x, z, 2.8, 0.55); G.planifie(0.55, () => { fx.anneau(x, z, 3, '#a8f0e8', 0.4); if (hypot(h.x - x, h.z - z) < 2.8) G.subit(e.deg, e.niv); }); } return 1; } if (e.t === 'ombreur' && e.voile) { voile(e, false); e.cache = 2; } if (e.t === 'colosse' && e.stun > 0) return 1.6; if (e.t === 'rempart' && !(e.stun > 0) && !o.pasCrit && abs(ec(atan2(h.x - e.x, h.z - e.z), e.ang)) < 1.15) { if (random() < 0.35) fx.texte(e.x, 2.6, e.z, 'Contourne-le', { c: '#c9d2e2', e: 0.8 }); return 0.1; } return 1; },
    mort(e) { if (e.t === 'kamikaze' && !e.boum) { const x = e.x, z = e.z; fx.danger(x, z, 3.1, 0.7); G.planifie(0.7, () => { e.x = x; e.z = z; boum(e); }); } if (e.maitre === undefined && (e.t === 'invocateur' || e.t === 'fossoyeur')) for (const o of G.ennemis) if (o.maitre === e && !o.mort) { o.pv = 0; G.planifie(0.1 + random() * 0.3, () => { if (!o.mort) G.meurt(o); }); } },
    cibles: () => { const b = G.boss; return b && b.ci ? b.ci.filter((c) => c.on) : []; },
    // Un spécialiste rejoint un groupe
    escorte(e, niv) { if (niv < 5 || random() > 0.34 || G.ennemis.filter((o) => o.d.spec && !o.mort).length > 9) return; const l = SPECS.filter((s) => niv >= { kamikaze: 5, tireur: 5, guerisseur: 6, rempart: 7, invocateur: 9, colosse: 11, ombreur: 12, fossoyeur: 14 }[s]), t = un(l), n = t === 'kamikaze' ? 3 : 1; for (let i = 0; i < n; i++) { const a = random() * 6.28, q = G.ajouteE({ t, x: e.x + sin(a) * 2.6, z: e.z + cos(a) * 2.6 }); q.suit = e.suit; q.etat = e.etat; } },
  };
}
