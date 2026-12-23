// Les lieux : le hall du manoir, la forêt sous la neige, la Route des Cendres.
import * as THREE from 'three';
import { panneaux, matiereSol, uT, SOLS, dessin } from './sprites.js';
import { P, fusion, matiere, maille, boule, boite, cyl, cone, caps, roc, cris, tore, tour } from './models.js';

export const hasard = (g) => { let s = g >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const bruit = (x, z) => Math.sin(x * 0.9 + Math.sin(z * 0.7) * 1.7) * 0.5 + Math.sin(z * 1.1 + Math.sin(x * 0.53) * 2.1) * 0.5;
export const uHeros = { value: new THREE.Vector3(0, 0, 10) };

export const seg = (px, pz, c) => { const [ax, az, bx, bz, r] = c, dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; let t = ((px - ax) * dx + (pz - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(px - ax - dx * t, pz - az - dz * t) - r; };

// melange(x, z, d) renvoie les poids des quatre matières ; relief en bordure
const min9 = (v) => Math.min(9, v);
export function sol(z, noms, melange, talus) {
  const [x0, z0, x1, z1] = z.bornes, w = x1 - x0, h = z1 - z0, nx = Math.round(w * (z.res || 1.7)), nz = Math.round(h * (z.res || 1.7));
  const g = new THREE.PlaneGeometry(w, h, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, c = new Float32Array(p.count * 4), o = [0, 0, 0, 0];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getZ(i), d = z.sdf(x, y); p.setY(i, z.vide ? (d > 0.9 ? -min9((d - 0.9) * 8) : 0) : d > 0 ? Math.min(1, d / 5) ** 1.3 * talus * (0.8 + 0.35 * bruit(x * 0.6, y * 0.6)) : 0); melange(x, y, d, o); c.set(o, i * 4); }
  if (z.vide) { const I = g.index.array, k = []; for (let i = 0; i < I.length; i += 3) if (z.sdf(p.getX(I[i]), p.getZ(I[i])) < 2.2) k.push(I[i], I[i + 1], I[i + 2]); g.setIndex(k); }
  g.setAttribute('mel', new THREE.BufferAttribute(c, 4)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, matiereSol(noms)); m.receiveShadow = true; z.g.add(m); return m;
}
export const lisse = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function semis(grp, geo, mat, L, ombre = true) {
  if (!L.length) return; const m = new THREE.InstancedMesh(geo, mat, L.length), o = new THREE.Object3D(), c = new THREE.Color();
  L.forEach((a, i) => { o.position.set(a.x, a.y || 0, a.z); o.rotation.set(a.rx || 0, a.r || 0, a.rz || 0); o.scale.setScalar(a.s || 1); if (a.sy) o.scale.y = a.sy; o.updateMatrix(); m.setMatrixAt(i, o.matrix); const v = a.v ?? 1; m.setColorAt(i, c.setRGB(v, v, v)); });
  m.castShadow = ombre; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); return m;
}

/* ---------- Pièces de décor ---------- */
export function portail(coul, { sceau = false, mur = false, large = 1.35, haut = 3.0 } = {}) {
  const g = new THREE.Group(), pi = '#77747f', pf = '#565460', L = [];
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) L.push(P(boite(), i % 2 ? pi : pf, [s * (large + 0.22), 0.28 + i * (haut / 5.2), 0], [0, (i % 3 - 1) * 0.05, 0], [0.55 - (i % 2) * 0.05, haut / 5.3, 0.62])); L.push(P(boite(), pf, [s * (large + 0.22), 0.1, 0.05], [0, 0, 0], [0.8, 0.24, 0.9])); }
  const n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * (i + 0.5) / n; L.push(P(boite(), i === 4 ? '#94909c' : i % 2 ? pi : pf, [Math.cos(a) * (large + 0.22), haut + Math.sin(a) * (large + 0.22), 0], [0, 0, a - Math.PI / 2], [0.6, 0.56, i === 4 ? 0.8 : 0.62])); }
  L.push(P(cris(), coul, [0, haut + large + 0.24, 0.42], [0, 0, 0], [0.13, 0.19, 0.07], sceau || mur ? 0.12 : 2));
  g.add(maille(L, matiere({ rim: 0x4a5a80, rimF: 0.12, gr: 0.8, ech: 0.6 })));
  const f = new THREE.Shape(); f.moveTo(-large, 0); f.lineTo(-large, haut); f.absarc(0, haut, large, Math.PI, 0, true); f.lineTo(large, 0);
  if (mur) { const M = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const px = (x - 2) * 0.56 + (y % 2) * 0.18, py = 0.26 + y * 0.52; if (py < haut + 0.7 && (py < haut || Math.hypot(px, py - haut) < large)) M.push(P(boite(), ['#6b625e', '#7a6f69', '#5c5552'][(x + y * 2) % 3], [px, py, -0.05 + ((x * 7 + y * 3) % 5) * 0.02], [0, 0, ((x * 5 + y) % 5 - 2) * 0.012], [0.53, 0.48, 0.3])); } g.add(maille(M, matiere({ rimF: 0.2 }))); }
  else if (sceau) { const M = [P(new THREE.ExtrudeGeometry(f, { depth: 0.14, bevelEnabled: false }), '#43302a', [0, 0, -0.1])]; for (let i = -2; i <= 2; i++) M.push(P(boite(), i % 2 ? '#543c33' : '#4b352d', [i * large * 0.38, haut * 0.6, 0.06], [0, 0, 0], [large * 0.35, haut * 1.2, 0.05])); for (const y of [0.7, haut * 0.9]) M.push(P(boite(), '#2c2a30', [0, y, 0.11], [0, 0, 0], [large * 1.96, 0.13, 0.05])); M.push(P(tore(0.12), coul, [0, haut * 0.52, 0.16], [0, 0, 0], 0.32, 0.35), P(cris(), coul, [0, haut * 0.52, 0.16], [0, 0, 0], [0.12, 0.2, 0.06], 0.6)); g.add(maille(M, matiere({ rimF: 0.2 }))); }
  else {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(f, 20), new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(coul) } }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t;uniform vec3 c;float n(vec2 q){return sin(q.x*2.1+t)*sin(q.y*1.7-t*.8)+.5*sin(q.x*4.3-t*1.3+q.y*3.1);}void main(){vec2 q=p-vec2(0.,${(haut * 0.62).toFixed(2)});float r=length(q*vec2(1.,.72)),a=atan(q.y,q.x);float s=.5+.5*sin(a*3.+r*6.-t*2.4+n(p*1.2));float k=smoothstep(1.9,.2,r);vec3 o=mix(c*.16,c*1.5,s*k*.8)+vec3(1.)*pow(max(0.,1.-r*.85),4.)*.9;gl_FragColor=vec4(o,.94);}` }));
    m.position.z = -0.02; g.add(m); g.userData.surf = m;
  }
  return g;
}
const coffreGeo = (c, a, l) => [[P(boite(), c, [0, 0.26, 0], [0, 0, 0], [0.95, 0.5, 0.62]), ...[-0.4, 0, 0.4].map((x) => P(boite(), a, [x, 0.26, 0], [0, 0, 0], [0.09, 0.53, 0.66], l * 0.3))], [P(cyl(0.31, 0.31, 12), c, [0, 0, 0.31], [0, 0, Math.PI / 2], [1, 0.95, 1]), ...[-0.4, 0, 0.4].map((x) => P(cyl(0.335, 0.335, 12), a, [x, 0, 0.31], [0, 0, Math.PI / 2], [1, 0.09, 1], l * 0.3)), P(boite(), a, [0, -0.02, 0.65], [0, 0, 0], [0.16, 0.2, 0.07], l)]];
export function coffre(rare) {
  const g = new THREE.Group(), m = matiere({ rim: rare ? 0xffa040 : 0x7fb0ff, rimF: 0.7 }), [b, c] = coffreGeo(rare ? '#5a2a1c' : '#6a4a30', rare ? '#ffb040' : '#9a9aa8', rare ? 1.2 : 0.2);
  g.add(maille(b, m)); const co = new THREE.Group(); co.position.set(0, 0.5, -0.31); co.add(maille(c, m)); g.add(co); g.userData.couv = co; return g;
}
export function lanternePied(allume) {
  const g = new THREE.Group(); g.add(maille([P(roc(), '#6d7688', [0, 0.1, 0], [0, 0, 0], [0.42, 0.24, 0.42]), P(cyl(0.06, 0.08, 7), '#33343d', [0, 0.95, 0], [0, 0, 0], [1, 1.7, 1]), P(cyl(0.08, 0.24, 6), '#33343d', [0, 2.33, 0], [0, 0, 0], [1, 0.2, 1]), P(cyl(0.2, 0.13, 6), '#33343d', [0, 1.83, 0], [0, 0, 0], [1, 0.09, 1]), ...[0, 1, 2, 3, 4, 5].map((i) => P(boite(), '#33343d', [Math.cos(i * 1.047) * 0.18, 2.05, Math.sin(i * 1.047) * 0.18], [0, 0, 0], [0.025, 0.42, 0.025]))], matiere({ rimF: 0.2, neige: 0.8 })));
  const f = new THREE.Mesh(boule(10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.7, 0.7) })); f.position.y = 2.04; f.scale.set(0.12, 0.17, 0.12); f.visible = allume; g.add(f); g.userData.flamme = f; return g;
}

/* ---------- Socle d'une zone ---------- */
export class Zone {
  constructor(nom) { this.nom = nom; this.g = new THREE.Group(); this.obst = []; this.inter = []; this.apparitions = []; this.anims = []; this.portails = []; this.lumieres = []; }
  libere() { const g = new Set(), m = new Set(); this.g.traverse((o) => { if (o.geometry) g.add(o.geometry); if (o.material) m.add(o.material); if (o.isInstancedMesh) o.dispose(); }); g.forEach((x) => { if (!x.userData.garde) x.dispose(); }); m.forEach((x) => x.dispose()); }
  ajoute(o, x, z, r = 0, e = 1, y = 0) { o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(e); this.g.add(o); return o; }
  bloque(x, z, r) { const o = { x, z, r }; this.obst.push(o); return o; }
  // Repousse un corps dans la zone praticable
  corrige(p, r) {
    for (let k = 0; k < 3; k++) { const d = this.sdf(p.x, p.z) + r; if (d <= 0) break; const e = 0.12, gx = this.sdf(p.x + e, p.z) - this.sdf(p.x - e, p.z), gz = this.sdf(p.x, p.z + e) - this.sdf(p.x, p.z - e), l = Math.hypot(gx, gz) || 1; p.x -= gx / l * d; p.z -= gz / l * d; }
    for (const o of this.obst) { const dx = p.x - o.x, dz = p.z - o.z, m = o.r + r, l = dx * dx + dz * dz; if (l < m * m && l > 1e-6) { const s = Math.sqrt(l); p.x = o.x + dx / s * m; p.z = o.z + dz / s * m; } }
  }
  update(t, dt) { uT.value = t; for (const f of this.anims) f(t, dt); for (const p of this.portails) if (p.userData.surf) p.userData.surf.material.uniforms.t.value = t; }
}

/* ---------- Hall du manoir ---------- */
export function hall(ouvertes = {}, chap = 1) {
  const z = new Zone('hall'); z.titre = 'Le manoir'; z.bornes = [-12, -15, 12, 13];
  z.sdf = (x, y) => Math.max(Math.abs(x) - 11, Math.abs(y + 0.5) - 12.4);
  z.depart = { x: 0, z: 7 }; z.fond = 0x0d0b14; z.brume = [26, 60];
  z.ciel = [0x6a5a80, 0x2a1c18, 1.15]; z.soleil = [0xffd9a8, 1.5, [5, 14, 7]]; z.neige = 0; z.ambiance = 'hall';
  const r = hasard(12), m = matiere({ rim: 0x5a4a70, rimF: 0.15, gr: 0.75, ech: 0.6 });
  // sol en damier
  const D = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) { const c = (i + j) % 2 ? ['#4b4350', '#50475a', '#463f4c'][(i * 3 + j) % 3] : ['#8c8090', '#94889a', '#857a8b'][(i + j * 2) % 3]; D.push(P(boite(), c, [(i - 5.5) * 1.9, -0.1, (j - 6.9) * 1.9], [0, 0, 0], [1.86, 0.2, 1.86])); }
  D.push(P(boite(), '#2a242e', [0, -0.16, -0.5], [0, 0, 0], [23.6, 0.2, 26]));
  const s = maille(D, matiere({ rimF: 0.05, rug: 0.32, gr: 0.6, ech: 0.4 }), false); z.g.add(s);
  // tapis
  z.g.add(maille([P(boite(), '#6e1f2b', [0, 0.01, -1.5], [0, 0, 0], [3.4, 0.03, 20]), P(boite(), '#c79a4a', [-1.55, 0.02, -1.5], [0, 0, 0], [0.12, 0.03, 20]), P(boite(), '#c79a4a', [1.55, 0.02, -1.5], [0, 0, 0], [0.12, 0.03, 20]), ...[0, 1, 2, 3, 4, 5].map((i) => P(boite(), '#c79a4a', [0, 0.02, -9 + i * 3.2], [0, Math.PI / 4, 0], [0.7, 0.03, 0.7])), ...[0, 1, 2, 3, 4, 5].map((i) => P(boite(), '#6e1f2b', [0, 0.03, -9 + i * 3.2], [0, Math.PI / 4, 0], [0.46, 0.03, 0.46]))], matiere({ rimF: 0.05, gr: 0.9, ech: 1.1 }), false));
  // murs, boiseries, colonnes
  const M = [P(boite(), '#4a3b52', [0, 4.2, -13.45], [0, 0, 0], [23.6, 9, 0.5]), P(boite(), '#4a3b52', [-11.75, 4.2, -0.5], [0, 0, 0], [0.5, 9, 26]), P(boite(), '#4a3b52', [11.75, 4.2, -0.5], [0, 0, 0], [0.5, 9, 26])];
  for (let i = 0; i < 12; i++) M.push(P(boite(), i % 2 ? '#3b2720' : '#462f26', [(i - 5.5) * 1.95, 0.75, -13.12], [0, 0, 0], [1.85, 1.5, 0.12]));
  for (const sx of [-1, 1]) for (let i = 0; i < 13; i++) M.push(P(boite(), i % 2 ? '#3b2720' : '#462f26', [sx * 11.45, 0.75, -12.4 + i * 1.95], [0, 0, 0], [0.12, 1.5, 1.85]));
  M.push(P(boite(), '#2c1d18', [0, 1.55, -13.05], [0, 0, 0], [23, 0.12, 0.25]), P(boite(), '#2c1d18', [0, 6.6, -13.0], [0, 0, 0], [23, 0.35, 0.6]));
  for (const x of [-10.2, -6.05, -2.55, 2.55, 6.05, 10.2]) M.push(P(cyl(0.3, 0.36, 12), '#7c7484', [x, 3.4, -12.75], [0, 0, 0], [1, 6.2, 1]), P(boite(), '#8d8496', [x, 0.3, -12.7], [0, 0, 0], [0.9, 0.6, 0.9]), P(boite(), '#8d8496', [x, 6.3, -12.7], [0, 0, 0], [0.95, 0.4, 0.95]));
  for (const [x, y] of [[-6.6, -5], [6.6, -5], [-6.6, 3.2], [6.6, 3.2]]) { M.push(P(cyl(0.5, 0.56, 14), '#7c7484', [x, 1.7, y], [0, 0, 0], [1, 3.4, 1]), P(boite(), '#8d8496', [x, 0.28, y], [0, 0, 0], [1.4, 0.56, 1.4]), P(tore(0.14), '#c79a4a', [x, 0.72, y], [1.57, 0, 0], 0.55), P(cyl(0.75, 0.5, 14), '#8d8496', [x, 3.5, y], [0, 0, 0], [1, 0.35, 1])); z.bloque(x, y, 0.75); }
  z.g.add(maille(M, m));
  // portes
  const PO = [[-8.1, 'bourg', '#d8a657', 'La Ville arrêtée', 'Derrière le bois, une horloge bat à l’envers.'], [-4.3, 'foret', '#58b8ff', 'La forêt sous la neige', 'Un froid vif passe sous la porte.'], [0, 'route', '#ff7a3a'], [4.3, 'marais', '#48d6b8', 'La Cité engloutie', 'De l’eau perle sous le battant.'], [8.1, 'citadelle', '#b48aff', 'La Porte murée', 'Quelqu’un l’a bouchée de l’intérieur. Les briques sont tièdes.']];
  for (const [x, id, c, titre, txt] of PO) {
    const ok = id === 'route' || ouvertes[id], p = portail(c, id === 'route' ? { large: 1.75, haut: 3.4 } : ok ? {} : id === 'citadelle' ? { mur: true } : { sceau: true }); z.ajoute(p, x, -12.7); z.portails.push(p);
    z.inter.push({ x, z: -11.3, r: 1.9, id: id === 'route' ? 'route' : 'porte', porte: id, ok, nom: id === 'route' ? 'La grande porte rouge' : ok ? titre : 'Porte close', titre, txt });
  }
  // mobilier
  const F = [P(boite(), '#5d5560', [-10.9, 1.3, -1], [0, 0, 0], [1.3, 2.6, 3.6]), P(boite(), '#6d6470', [-10.8, 2.7, -1], [0, 0, 0], [1.6, 0.28, 4]), P(boite(), '#0d0808', [-10.35, 0.9, -1], [0, 0, 0], [0.3, 1.5, 2]), P(boite(), '#5d5560', [-11.1, 4.6, -1], [0, 0, 0], [0.9, 3.6, 2.2])];
  for (let i = 0; i < 4; i++) F.push(P(cyl(0.11, 0.11, 7), '#3a2418', [-10.15, 0.3 + (i % 2) * 0.15, -1.5 + i * 0.33], [1.45, 0.3 * i, 0], [1, 1.1, 1]));
  for (const k of [0, 1]) { const y = -9.5 + k * 3.9; F.push(P(boite(), '#3b261c', [11.05, 2, y], [0, 0, 0], [0.9, 4, 3.3])); for (let e = 0; e < 4; e++) { F.push(P(boite(), '#533728', [10.65, 0.5 + e * 0.95, y], [0, 0, 0], [0.75, 0.09, 3.1])); for (let i = 0; i < 13; i++) if (r() > 0.1) F.push(P(boite(), ['#7a2b2b', '#2f4a6b', '#6b5a2c', '#3e5a3b', '#5a3560'][Math.floor(r() * 5)], [10.55, 0.86 + e * 0.95, y - 1.4 + i * 0.23], [(r() - 0.5) * 0.15, 0, 0], [0.42, 0.5 + r() * 0.2, 0.15 + r() * 0.05])); } }
  F.push(P(cyl(1.5, 1.4, 16), '#4b3022', [7.6, 0.95, 7.2], [0, 0, 0], [1, 0.14, 1]), P(cyl(0.22, 0.6, 10), '#3b261c', [7.6, 0.45, 7.2], [0, 0, 0], [1, 0.9, 1]), P(boite(), '#d9c79c', [7.4, 1.04, 7.1], [0, 0.4, 0], [1.5, 0.02, 1.0]), P(boite(), '#8a3b2c', [7.9, 1.06, 7.5], [0, -0.3, 0], [0.5, 0.1, 0.36]), P(cyl(0.06, 0.08, 8), '#c79a4a', [8.2, 1.12, 6.7], [0, 0, 0], [1, 0.2, 1]), P(cyl(0.04, 0.04, 8), '#f1e6cf', [8.2, 1.32, 6.7], [0, 0, 0], [1, 0.25, 1]), P(boule(7), '#ffc46b', [8.2, 1.5, 6.7], [0, 0, 0], [0.035, 0.07, 0.035], 4));
  for (const [x, y, a] of [[-8, 1.6, 2.4], [-8, -3.6, 0.75]]) { const q = (dx, dz) => [x + Math.cos(a) * dx + Math.sin(a) * dz, y - Math.sin(a) * dx + Math.cos(a) * dz]; const c1 = '#5b2434'; let [u, v] = q(0, 0); F.push(P(boite(), c1, [u, 0.42, v], [0, a, 0], [1.1, 0.4, 1])); [u, v] = q(0, -0.45); F.push(P(boite(), c1, [u, 1.0, v], [0, a, 0], [1.1, 1.2, 0.24])); for (const s2 of [-1, 1]) { [u, v] = q(s2 * 0.55, 0); F.push(P(boite(), '#472029', [u, 0.68, v], [0, a, 0], [0.2, 0.5, 1])); } z.bloque(x, y, 0.75); }
  for (const [x, y] of [[10.6, 12], [10.6, 0.9]]) F.push(P(tour([[0, 0], [0.4, 0.05], [0.5, 0.5], [0.3, 0.95], [0.36, 1.05]], 12), '#35506e', [x, 0, y]), ...[0, 1, 2, 3, 4, 5].map((i) => P(cone(5), '#4f7a4a', [x + Math.sin(i) * 0.3, 1.5, y + Math.cos(i) * 0.3], [Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5], [0.13, 1.1, 0.05])));
  // tableaux
  for (const [x, c] of [[-6.05, '#31506b'], [6.05, '#6b3b31']]) F.push(P(boite(), '#b98d42', [x, 4.6, -12.35], [0, 0, 0], [1.25, 1.6, 0.1]), P(boite(), c, [x, 4.6, -12.29], [0, 0, 0], [1.0, 1.35, 0.05]), P(boule(8), '#d9c3a2', [x, 4.75, -12.27], [0, 0, 0], [0.2, 0.26, 0.03]), P(cone(8), '#1d1a22', [x, 4.25, -12.27], [0, 0, 0], [0.4, 0.7, 0.03]));
  z.g.add(maille(F, m)); z.bloque(-10.6, -1, 1.6); z.bloque(7.6, 7.2, 1.6); z.bloque(10.7, 12, 0.7); z.bloque(10.7, 1, 0.7); z.bloque(11, -9.5, 1.4); z.bloque(11, -5.6, 1.4);
  // chandeliers sur pied
  for (const [x, y] of [[-2.7, -9.6], [2.7, -9.6], [-2.7, 1], [2.7, 1]]) { z.g.add(maille([P(cyl(0.05, 0.06, 7), '#a5803c', [x, 0.8, y], [0, 0, 0], [1, 1.6, 1]), P(cyl(0.12, 0.34, 9), '#a5803c', [x, 0.07, y], [0, 0, 0], [1, 0.14, 1]), P(tore(0.08, Math.PI), '#a5803c', [x, 1.65, y], [Math.PI, 0, 0], 0.3), ...[-0.3, 0, 0.3].flatMap((d) => [P(cyl(0.045, 0.045, 7), '#f1e6cf', [x + d, 1.76, y], [0, 0, 0], [1, 0.22, 1]), P(boule(7), '#ffb95a', [x + d, 1.94, y], [0, 0, 0], [0.04, 0.085, 0.04], 4)])], m)); z.bloque(x, y, 0.3); }
  z.feux = [{ x: -10.1, y: 0.35, z: -1, t: 'feu', e: 1.3 }];
  z.lumieres = [{ c: 0xff9040, i: 42, d: 17, p: [-8.8, 1.8, -1], vac: 1 }, { c: 0x58b8ff, i: 26, d: 11, p: [-4.3, 2, -10.8] }, { c: 0xff7a3a, i: 26, d: 11, p: [0, 2.2, -10.8] }];
  z.pnj = [{ k: 'maud', x: -5.4, z: 1.6, r: 0.75 }]; z.objets = {}; z.bloque(-5.4, 1.6, 0.5);
  // le manoir se remplit au fil des chapitres
  for (const [k, c, x, y, a] of [['bastien', 2, 6.2, -1.6, -0.7], ['odile', 3, -8.2, 7.2, 0.7], ['lise', 3, -3.4, 6.2, 0.4], ['gaspard', 4, 4.6, 9.4, -0.5], ['aurelien', 6, -4.2, 3.9, 0.3], ['isaure', 7, 6.4, -8.4, -0.4], ['salome', 8, 7.6, 1.6, -0.6], ['ambroise', 9, -8.6, -8.6, 0.6]]) if (chap >= c) { z.pnj.push({ k, x, z: y, r: a }); z.bloque(x, y, 0.45); }
  if (chap >= 2) { const p = portail('#c8202a', { large: 1.2, haut: 2.8 }); z.ajoute(p, -10.9, 3.4, Math.PI / 2, 0.95); z.portails.push(p); z.bloque(-11, 1.9, 0.5); z.bloque(-11, 4.9, 0.5); z.inter.push({ x: -9.7, z: 3.4, r: 1.7, id: 'terres', nom: 'Les Terres mortes' }); }
  for (const [id, c, y, ch, titre, txt] of [['desert', '#7fe8e0', 4.4, 7, 'Le désert de verre', 'Du sable passe sous la porte. Il est tiède, et il brille.'], ['biblio', '#5affa0', 9.4, 8, 'La bibliothèque infinie', 'Derrière le bois, quelqu’un tourne une page.']]) if (chap >= ch) { const ok = !!ouvertes[id], p = portail(c, { ...(ok ? {} : { sceau: true }) }); z.ajoute(p, 10.9, y, -Math.PI / 2, 0.86); z.portails.push(p); z.bloque(11, y - 1.45, 0.45); z.bloque(11, y + 1.45, 0.45); z.inter.push({ x: 9.7, z: y, r: 1.6, id: 'porte', porte: id, ok, nom: ok ? titre : 'Porte close', titre, txt }); }
  // tableau des contrats
  if (chap >= 2) { const r2 = hasard(5), T = [P(cyl(0.07, 0.09, 7), '#3a2418', [-0.95, 0.95, 0], [0, 0, 0], [1, 1.9, 1]), P(cyl(0.07, 0.09, 7), '#3a2418', [0.95, 0.95, 0], [0, 0, 0], [1, 1.9, 1]), P(boite(), '#6a4630', [0, 1.55, 0], [-0.12, 0, 0], [2.1, 1.35, 0.1]), P(boite(), '#8a6040', [0, 2.3, -0.08], [-0.12, 0, 0], [2.35, 0.14, 0.24])]; for (let i = 0; i < 7; i++) { const x = -0.7 + (i % 4) * 0.46 + (i > 3 ? 0.2 : 0), y = i > 3 ? 1.22 : 1.86, a = (r2() - 0.5) * 0.3; T.push(P(boite(), i % 3 ? '#e8dcc0' : '#d8c094', [x, y, 0.07 - (y - 1.55) * 0.12], [-0.12, 0, a], [0.36, 0.48, 0.02]), P(boule(8), '#b8202a', [x, y - 0.16, 0.095 - (y - 1.55) * 0.12], [0, 0, 0], [0.055, 0.055, 0.025], 0.4)); } z.ajoute(maille(T, m), 3.7, -6.2, 0, 1); z.bloque(3.7, -6.2, 0.8); z.bloque(3.1, -6.2, 0.4); z.bloque(4.3, -6.2, 0.4); z.inter.push({ x: 3.7, z: -5.1, r: 1.6, id: 'contrats', nom: 'Les contrats' }); }
  // le grand miroir : défis de la semaine et boss renforcés
  if (chap >= 3) { const p = portail('#d8a8ff', { large: 1.1, haut: 2.6 }); z.ajoute(p, 10.9, -2.2, -Math.PI / 2, 0.9); z.portails.push(p); z.inter.push({ x: 9.6, z: -2.2, r: 1.8, id: 'miroir', nom: 'Le grand miroir' }); }
  return z;
}

/* ---------- Végétation d'une zone ouverte ---------- */
// libre : lieux à laisser dégagés [x, z, rayon] ; bosquets au milieu des clairières, forêt dense en bordure
export function plante(z, r, st, libre, chemins) {
  const L = {}, met = (k, o) => (L[k] = L[k] || []).push(o), [x0, z0, x1, z1] = z.bornes, pas = 2.3, choix = (a) => a[Math.floor(r() * a.length)];
  const degage = (x, y, m) => libre.every((q) => Math.hypot(q[0] - x, q[1] - y) > q[2] + m) && chemins.every((c) => seg(x, y, c) > m);
  if (st.arbre.length) for (let x = x0; x < x1; x += pas) for (let y = z0; y < z1; y += pas) {
    const X = x + (r() - 0.5) * 1.8, Y = y + (r() - 0.5) * 1.8, d = z.sdf(X, Y); if (d < 0.7 || d > 15 || (d > 8 && r() < 0.35)) continue; const bas = z.sdf(X, Y - 3.4) < 0.2 && r() < 0.62, h = Math.min(1, d / 5) ** 1.3 * 0.9 * z.talus;
    if (bas) met(choix(r() < 0.5 ? st.roc : st.buis), { x: X, z: Y, y: h * 0.7, s: 0.8 + r() * 0.6, m: r() < 0.5, v: 0.9 + r() * 0.15 }); else met(choix(r() < st.rare ? st.nu : st.arbre), { x: X, z: Y, y: h * 0.8, s: 0.85 + r() * 0.5, m: r() < 0.5, v: 0.86 + r() * 0.2 });
  }
  // bosquets et rochers isolés, qu'on contourne
  let n = 0; for (let e = 0; e < 900 && n < st.bosquets; e++) { const X = x0 + r() * (x1 - x0), Y = z0 + r() * (z1 - z0); if (z.sdf(X, Y) > -3.6 || !degage(X, Y, 2.2)) continue; n++; const k = r() < 0.3 ? 0 : 2 + Math.floor(r() * 4); if (!k) { const s = 1 + r() * 0.8; met(choix(st.roc), { x: X, z: Y + s * 0.5, s, m: r() < 0.5 }); z.bloque(X, Y, s * 0.62); } for (let i = 0; i < k; i++) { const a = i / k * 6.28 + r(), q = i ? 1.1 + r() * 1.3 : 0, u = X + Math.cos(a) * q, w = Y + Math.sin(a) * q; if (z.sdf(u, w) > -1.6) continue; met(choix(r() < st.rare ? st.nu : st.arbre), { x: u, z: w, s: 0.7 + r() * 0.45, m: r() < 0.5, v: 0.92 + r() * 0.14 }); z.bloque(u, w, 0.42); } if (r() < 0.6) met(choix(st.buis), { x: X + 1.6 - r() * 3.2, z: Y + 1.5, s: 0.8 + r() * 0.4 }); }
  for (let e = 0; e < 60; e++) { const X = x0 + r() * (x1 - x0), Y = z0 + r() * (z1 - z0); if (z.sdf(X, Y) > -1.2 || !degage(X, Y, 1)) continue; met(st.souche, { x: X, z: Y, s: 0.8 + r() * 0.4, m: r() < 0.5 }); z.bloque(X, Y - 0.1, 0.4); if (e > 40) break; }
  // herbes et fleurs là où le sol est herbeux
  for (let x = x0; x < x1; x += 0.85) for (let y = z0; y < z1; y += 0.75) { const X = x + r() * 0.8, Y = y + r() * 0.7, d = z.sdf(X, Y); if (d > 1.5) continue; const q = z.herbe(X, Y); if (q > 0.42 && r() < 0.75 && degage(X, Y, -0.6)) met(choix(st.touffe), { x: X, z: Y, s: 0.8 + r() * 0.5, m: r() < 0.5, v: 0.9 + r() * 0.2 }); else if (st.fleur && q > 0.2 && q < 0.42 && r() < 0.1) met(choix(st.fleur), { x: X, z: Y, s: 0.9 + r() * 0.4 }); else if (q > -1 && q <= 0.2 && r() < 0.012 && d < -0.5) met(choix(st.touffe), { x: X, z: Y, s: 0.5 + r() * 0.3 }); }
  const an = Math.atan2(z.soleil[2][0], z.soleil[2][2]) * -1; for (const k in L) { const a = /sapin|vert|nu|mort|autom|mar\d|cyp/.test(k), t = /touffe/.test(k), f = /fleur/.test(k); panneaux(z.g, k, L[k], uHeros, { haut: /cyp/.test(k) ? 7.2 : a ? 5.6 : /rose/.test(k) ? 1.9 : /citr|champ/.test(k) ? 1.15 : /buis/.test(k) ? 1.5 : /roc/.test(k) ? 1.75 : t ? 1.0 : f ? 0.7 : 1.05, ombre: !t && !f, vent: t ? 0.07 : a ? 0.006 : f ? 0.05 : 0, angle: -an, perce: a }); }
}
// Le sol sous chaque arbre isolé : ombre douce
export function ombres(z) { const L = z.obst.filter((o) => o.r < 1.2); if (!L.length) return; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(20,24,44,.5)'); g.addColorStop(1, 'rgba(20,24,44,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const p = new THREE.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); const I = new THREE.InstancedMesh(p, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), L.length), o = new THREE.Object3D(); L.forEach((q, i) => { o.position.set(q.x, 0.03, q.z); o.scale.set(q.r * 4.4 + 0.6, 1, q.r * 3 + 0.5); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.frustumCulled = false; I.renderOrder = 1; z.g.add(I); }

/* ---------- Forêt sous la neige ---------- */
export function foret(graine) {
  const z = new Zone('foret'), r = hasard(graine); z.pnj = []; z.objets = {}; z.boss = 'cerf'; z.biome = 'neige'; const mx = r() < 0.5 ? 1 : -1; z.titre = 'La forêt sous la neige'; z.miroir = mx; z.talus = 1.3;
  const M = (c) => [c[0] * mx, c[1], c[2] * mx, c[3], c[4]], pos = (x, y) => [x * mx, y];
  // grandes clairières qui se rejoignent largement
  const C = [[0, 0, 0, 0, 10], [-2, -22, -2, -22, 15], [0, -8, -2, -16, 8], [-30, -32, -30, -32, 14], [-10, -24, -24, -30, 8.5], [27, -26, 27, -26, 15], [6, -22, 20, -25, 8.5], [13, -54, 13, -54, 15], [24, -34, 16, -46, 8.5], [-20, -58, -20, -58, 13], [-29, -40, -22, -52, 8], [-12, -57, 6, -55, 8], [2, -36, 6, -46, 6], [10, -66, 2, -78, 6], [0, -94, 0, -94, 16], [38, -18, 47, -12, 6], [49, -10, 49, -10, 7]].map(M);
  const S0 = M([-37, -41, -45, -47, 2.6]), S1 = M([-50, -51, -50, -51, 6.5]), V0 = M([26, -58, 35, -61, 2.6]), V1 = M([41, -63, 41, -63, 6.5]);
  z.capsules = [...C, S0, S1, V0, V1]; z.bornes = [-68, -120, 68, 18]; z.sdf = (x, y) => { let d = 99; for (const c of z.capsules) { const e = seg(x, y, c); if (e < d) d = e; } return d + bruit(x * 0.42, y * 0.42) * 0.9 * Math.min(1, Math.max(0, d + 5) / 4); };
  z.arene = { x: 0, z: -94, r: 14.5 }; z.depart = { x: 0, z: 3 };
  z.fond = 0xa9bbd4; z.brume = [27, 74]; z.ciel = [0xcfdcf6, 0x8f98b0, 0.95]; z.lampe = 0.12; z.soleil = [0xffe9c8, 1.55, [-8, 13, 6]]; z.neige = 1; z.ambiance = 'foret';
  const lac = pos(28, -29), VOIES = [[0, 6, -2, -20, 0], [-2, -20, -28, -31, 0], [-2, -20, 24, -24, 0], [24, -24, 14, -52, 0], [-28, -31, -20, -57, 0], [-20, -57, 13, -54, 0], [12, -56, 1, -84, 0], [26, -22, 48, -11, 0]].map(M), dl = (x, y) => Math.hypot((x - lac[0]) / 1.25, y - lac[1]) + bruit(x * 0.8, y * 0.8) * 0.5;
  z.herbe = (x, y) => { const v = Math.min(...VOIES.map((c) => seg(x, y, c))); if (dl(x, y) < 7.6 || Math.hypot(x - z.arene.x, y - z.arene.z) < 14) return -2; if (v < 1.7) return 0; return lisse(0.12, 0.62, bruit(x * 0.21 + graine % 7, y * 0.24 + 3) + bruit(x * 0.6, y * 0.6) * 0.2); };
  const st = { arbre: ['sapin0', 'sapin1', 'sapin2', 'sapin0', 'sapin1'], nu: ['nu0', 'nu1'], rare: 0.13, buis: ['buis0', 'buis1'], roc: ['roc0', 'roc1', 'roc2'], souche: 'souche', touffe: ['touffe0', 'touffe1', 'touffe2'], fleur: ['fleur0', 'fleur1'], bosquets: 34 };
  sol(z, ['neige', 'herbe', 'terre', 'glace'], (x, y, d, o) => {
    const v = Math.min(...VOIES.map((c) => seg(x, y, c))) + bruit(x * 0.9, y * 0.9) * 0.5, a = Math.hypot(x - z.arene.x, y - z.arene.z), l = dl(x, y);
    o[3] = Math.max(1 - lisse(6.6, 7.4, l), (1 - lisse(11.5, 13, a)) * (0.75 + 0.25 * bruit(x * 0.5, y * 0.5))); o[2] = (1 - lisse(0.9, 2.1, v)) * (0.72 + 0.28 * bruit(x * 0.3, y * 0.3)) * (1 - o[3]); if (d > -0.5) o[2] *= 0.3; const s = Math.hypot(x - S1[0], y - S1[1]); if (s < 5) o[3] = Math.max(o[3], 1 - lisse(3, 4.4, s));
    o[1] = Math.max(0, z.herbe(x, y)) * (1 - o[2]) * (1 - o[3]); o[0] = Math.max(0, 1 - o[1] - o[2] - o[3]);
  }, z.talus);
  const dec = matiere({ rim: 0xdfeaff, rimF: 0.12, neige: 0.9, gr: 0.75, ech: 0.55 }), gla = matiere({ rim: 0xeafaff, rimF: 0.7, plat: true, gr: 0.3, rug: 0.25 }), libre = [[...pos(0, 0), 6]];
  // camp
  const [cx, cy] = pos(-3, -23); z.g.add(maille([P(cone(7), '#8a5a3e', [cx - 5, 1.35, cy - 3.4], [0, 0.5, 0], [2, 2.7, 2]), P(cone(4), '#1d1210', [cx - 4.1, 0.75, cy - 2.05], [0.15, 0.6, 0], [0.62, 1.5, 0.35]), ...[0, 1, 2].map((i) => P(cyl(0.05, 0.06, 6), '#4a3224', [cx - 5 + (i - 1) * 0.12, 2.75, cy - 3.4], [i * 0.3 - 0.3, 0, i * 0.3 - 0.3], [1, 0.9, 1])), P(caps(2.6), '#6a4a34', [cx + 2.9, 0.3, cy - 2], [0, 0.5, 1.57], [0.3, 0.46, 0.3]), P(caps(2.6), '#5e402c', [cx - 1, 0.28, cy - 3], [0, -0.1, 1.57], [0.28, 0.42, 0.28]), P(boite(), '#7a5638', [cx + 4.4, 0.4, cy - 4], [0, 0.4, 0], [0.85, 0.8, 0.85]), P(boite(), '#8a6444', [cx + 5.3, 0.3, cy - 3.4], [0, 1, 0], [0.65, 0.6, 0.65]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => P(roc(), '#6d7688', [cx + Math.cos(i * 0.9) * 0.95, 0.12, cy + Math.sin(i * 0.9) * 0.95], [i, i, 0], 0.25)), ...[0, 1, 2, 3].map((i) => P(cyl(0.1, 0.1, 7), '#3a2418', [cx, 0.25, cy], [1.25, i * 1.57, 0], [1, 1.1, 1]))], dec)); z.bloque(cx - 5, cy - 3.4, 1.9); z.bloque(cx, cy, 1.05); z.bloque(cx + 4.7, cy - 3.8, 0.9); libre.push([cx - 1, cy - 1, 6]); z.feux = [{ x: cx, y: 0.35, z: cy, t: 'feu', e: 1.15 }];
  // cercle de pierres
  const [bx, by] = pos(-31, -33), Q = []; for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2, X = bx + Math.cos(a) * 6.6, Y = by + Math.sin(a) * 5.8, h = 2.4 + ((i * 7) % 4) * 0.35; Q.push(P(boite(), i % 2 ? '#8d96a8' : '#7f889b', [X, h / 2 - 0.1, Y], [0.05 * (i % 3), -a, 0.06], [0.75, h, 1.15])); z.bloque(X, Y, 0.7); } Q.push(P(cyl(1.2, 1.45, 10), '#8d96a8', [bx, 0.3, by], [0, 0, 0], [1, 0.6, 1]), P(cris(), '#58c8f4', [bx, 1.6, by], [0, 0, 0], [0.36, 0.85, 0.36], 0.7)); z.g.add(maille(Q, dec)); z.bloque(bx, by, 1.45); libre.push([bx, by, 8]);
  // mur de glace (secret), grille (coffre-fort)
  const [ix, iy] = pos(-40.4, -43.6), ao = 0.93 * mx, mur = maille([-2, -1, 0, 1, 2].flatMap((i) => [P(cris(), '#9fe0fa', [i * 1.15, 1.2, 0], [0, i, i * 0.1], [0.95, 2.3, 0.75], 0.12), P(cris(), '#5fb4e0', [i * 1.15 + 0.5, 0.7, 0.4], [0.2, 0, -0.3], [0.55, 1.3, 0.5], 0.1)]), gla); z.ajoute(mur, ix, iy, ao); z.murGlace = { m: mur, x: ix, z: iy, pv: 3, obs: [-2.6, -1.3, 0, 1.3, 2.6].map((k) => z.bloque(ix + Math.cos(ao) * k, iy - Math.sin(ao) * k, 0.95)) }; libre.push([ix, iy, 4]);
  const [gx, gy] = pos(30, -59.4), ag = (Math.PI / 2 - 0.3) * mx, grille = maille([-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap((i) => [P(cyl(0.07, 0.07, 7), '#33343d', [i * 0.72, 1.4, 0], [0, 0, 0], [1, 2.8, 1]), P(cone(5), '#c79a4a', [i * 0.72, 2.95, 0], [0, 0, 0], [0.12, 0.4, 0.12])]).concat([P(boite(), '#33343d', [0, 0.5, 0], [0, 0, 0], [6.4, 0.12, 0.12]), P(boite(), '#33343d', [0, 2.3, 0], [0, 0, 0], [6.4, 0.12, 0.12]), P(cyl(0.45, 0.45, 14), '#c79a4a', [0, 1.4, 0.08], [1.57, 0, 0], [1, 0.12, 1]), ...[-3.6, 3.6].flatMap((k) => [P(boite(), '#8d96a8', [k, 1.5, 0], [0, 0, 0], [0.9, 3, 0.9]), P(boite(), '#7f889b', [k, 3.1, 0], [0, 0, 0], [1.15, 0.3, 1.15])])]), dec); z.ajoute(grille, gx, gy, ag); z.grille = { m: grille, obs: [-2.6, -1.3, 0, 1.3, 2.6].map((k) => z.bloque(gx + Math.cos(ag) * k, gy - Math.sin(ag) * k, 0.9)), ouverte: false }; for (const k of [-3.6, 3.6]) z.bloque(gx + Math.cos(ag) * k, gy - Math.sin(ag) * k, 0.7); libre.push([gx, gy, 4]);
  z.lanternes = [[-12, -15], [-38, -27], [36, -34], [-24, -64]].map(([a, b]) => { const [X, Y] = pos(a, b), l = lanternePied(false); z.ajoute(l, X, Y, 0, 1.15); z.bloque(X, Y, 0.5); libre.push([X, Y, 2.4]); const o = { x: X, z: Y, r: 2.1, id: 'lanterne', nom: 'Allumer la lanterne', l }; z.inter.push(o); return o; });
  const E = [[-23, -23], [33, -16], [50, -8], [-27, -60], [20, -61], [7, -29]]; for (let i = E.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [E[i], E[j]] = [E[j], E[i]]; }
  const pose = (a, b, rare, rot = 0) => { const [X, Y] = pos(a, b), c = coffre(rare); z.ajoute(c, X, Y, rot, 1.1); z.bloque(X, Y, 0.6); libre.push([X, Y, 2.2]); z.inter.push({ x: X, z: Y, r: 1.9, id: 'coffre', nom: 'Ouvrir', rare, c }); };
  E.slice(0, 4).forEach(([a, b]) => pose(a, b, false, (r() - 0.5) * 0.8)); pose(-51, -52.5, true, 0.4); pose(42.5, -64.5, true, -0.3);
  // porte du Cerf-Roi, autel, arène
  const [px, py] = pos(1.6, -79), N = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) N.push(P(cone(8), i % 2 ? '#a9def5' : '#e6edf5', [px + s * (5.2 - i * 0.12), 1 + i * 1.0, py], [0, 0, s * (0.4 - i * 0.24)], [0.32 - i * 0.04, 1.9, 0.32 - i * 0.04], i % 2 ? 0.15 : 0)); z.g.add(maille(N, dec)); z.bloque(px - 5.3, py, 0.8); z.bloque(px + 5.3, py, 0.8);
  const AZ = z.arene.z + 6, autel = maille([P(cyl(0.95, 1.2, 10), '#8d96a8', [0, 0.32, 0], [0, 0, 0], [1, 0.64, 1]), P(cyl(0.62, 0.45, 10), '#a2abbc', [0, 0.95, 0], [0, 0, 0], [1, 0.62, 1]), P(tore(0.16), '#4cc0f4', [0, 1.3, 0], [1.57, 0, 0], 0.44, 0.9)], dec); z.ajoute(autel, 0, AZ); z.autel = { x: 0, z: AZ, m: autel, obs: z.bloque(0, AZ, 1.05) }; z.inter.push({ x: 0, z: AZ, r: 2.6, id: 'autel', nom: 'Appeler le Cerf-Roi' }); libre.push([0, z.arene.z, 15]);
  const G = []; for (let i = 0; i < 16; i++) { const a = i * 0.3927 + 0.2, X = Math.cos(a) * 15.2, Y = z.arene.z + Math.sin(a) * 15.2; if (Math.sin(a) > 0.82) continue; G.push(P(cris(), i % 2 ? '#7fd0f0' : '#b4e4f8', [X, 1.2, Y], [0.1, a, 0.18 * Math.cos(i)], [0.75, 2.4 + (i % 3) * 0.8, 0.75], 0.1), P(cris(), '#8fd8f4', [X + 0.9, 0.6, Y + 0.4], [0.2, a, -0.35], [0.45, 1.3, 0.45], 0.1)); } z.g.add(maille(G, gla));
  // retour : bien visible dès l'arrivée
  const [rx, ry] = pos(-5.2, -1.5), ret = portail('#ffb566'); z.ajoute(ret, rx, ry, 0.35 * mx, 0.85); z.portails.push(ret); z.bloque(rx - 1.6, ry, 0.5); z.bloque(rx + 1.6, ry, 0.5); libre.push([rx, ry, 3.2]); z.inter.push({ x: rx + 0.3 * mx, z: ry + 1.1, r: 2.1, id: 'retour', nom: 'Rentrer au manoir' });
  z.g.add(maille([P(cyl(0.08, 0.1, 7), '#6a4a34', [3.6 * mx, 0.9, -4], [0, 0, 0.06], [1, 1.8, 1]), P(boite(), '#8a6444', [3.6 * mx, 1.5, -3.9], [0, 0.1, 0.05], [1.3, 0.4, 0.09]), P(boite(), '#7a5638', [3.6 * mx, 1.05, -3.9], [0, -0.2, -0.05], [1.1, 0.34, 0.09])], dec)); z.bloque(3.6 * mx, -4, 0.35);
  // glaçons au bord du lac
  const cr = []; for (let i = 0; i < 26; i++) { const a = r() * 6.28; cr.push({ x: lac[0] + Math.cos(a) * 9.6, z: lac[1] + Math.sin(a) * 7.7, r: r() * 6, s: 0.4 + r() * 0.6, rx: (r() - 0.5) * 0.5, rz: (r() - 0.5) * 0.5 }); } semis(z.g, fusion([P(cris(), '#8fd8f4', [0, 0.4, 0], [0, 0, 0.1], [0.28, 0.9, 0.28], 0.1), P(cris(), '#b4e4f8', [0.35, 0.25, 0.1], [0, 0, -0.45], [0.18, 0.6, 0.18], 0.1), P(cris(), '#6fc0e8', [-0.3, 0.2, 0.1], [0.2, 0, 0.5], [0.16, 0.45, 0.16], 0.1)]), gla, cr);
  plante(z, r, st, libre, VOIES.map((c) => [c[0], c[1], c[2], c[3], 1.2])); ombres(z);
  // ennemis : des groupes espacés, qu'on peut contourner
  const ap = (t, x, y, n, d = 2.5, e = false) => { for (let i = 0; i < n; i++) { const [X, Y] = pos(x + (r() - 0.5) * d * 2, y + (r() - 0.5) * d * 2); z.apparitions.push({ t, x: X, z: Y, elite: e }); } }, un = (a, b) => (r() < 0.5 ? a : b);
  ap('loup', 6, -15, 2, 1.5); ap('ecorce', -3, -29, 2, 2.5); ap('sylphe', -10, -30, 1);
  ap('loup', -19, -25, 2, 1.5); ap('ecorce', -31, -26, 2, 3); ap('sylphe', -36, -34, 1, 2); ap(un('golem', 'ecorce'), -28, -40, 1, 1, true);
  ap('sylphe', 17, -20, 1, 1); ap('loup', 28, -20, 3, 3); ap('golem', 35, -27, 1, 1); ap(un('sylphe', 'loup'), 23, -36, 1, 1, true); ap('ecorce', 47, -12, 2, 1.5);
  ap('ecorce', 10, -46, 2, 2); ap('golem', 18, -55, 1, 2); ap('sylphe', 7, -60, 2, 3); ap(un('golem', 'ecorce'), 14, -63, 1, 1, true);
  ap('loup', -26, -50, 2, 2); ap('ecorce', -18, -60, 2, 3); ap('sylphe', -25, -57, 1, 2); ap(un('loup', 'sylphe'), -14, -64, 1, 1, true); ap('golem', -48, -50, 1, 1, true); ap('loup', 5, -73, 2, 1.4);
  if (r() < 0.3) { const K = [[-16, -52], [30, -17], [-25, -36], [46, -9]], [a, b] = K[Math.floor(r() * 4)], [X, Y] = pos(a, b); z.apparitions.push({ t: 'renard', x: X, z: Y }); }
  z.lumieres = [{ c: 0xff9a4a, i: 7, d: 9, p: [cx, 1.6, cy], vac: 1 }, { c: 0x58c8ff, i: 14, d: 14, p: [0, 4, z.arene.z] }, { c: 0x7fd4ff, i: 12, d: 9, p: [bx, 2.4, by + 1] }]; return z;
}

/* ---------- Route des Cendres (chapitre 1) ---------- */
export function route() {
  const z = new Zone('route'), r = hasard(77); z.biome = 'cendre'; z.boss = 'peager'; z.pnj = [{ k: 'bastien', x: 3.6, z: -5.2, r: -0.4 }]; z.objets = { brasier: [{ x: 15, z: -21 }, { x: -16, z: -47 }, { x: 1, z: -60 }], cage: [{ x: 17, z: -31 }, { x: -18, z: -57 }, { x: -6, z: -31 }] }; z.titre = 'La Route des Cendres'; z.talus = 1.5;
  z.capsules = [[0, 0, 0, 0, 9], [0, -6, 5, -18, 7.5], [6, -26, 6, -26, 14], [2, -36, -5, -46, 8], [-8, -52, -8, -52, 14], [-6, -62, 0, -74, 7], [0, -88, 0, -88, 15]];
  z.bornes = [-44, -114, 46, 18]; z.sdf = (x, y) => { let d = 99; for (const c of z.capsules) d = Math.min(d, seg(x, y, c)); return d + bruit(x * 0.42, y * 0.42) * 0.9 * Math.min(1, Math.max(0, d + 5) / 4); };
  z.arene = { x: 0, z: -88, r: 13.5 }; z.depart = { x: 0, z: 3 }; z.fond = 0x9a7468; z.brume = [25, 66]; z.lampe = 0.5; z.ciel = [0xffd8bc, 0x6a4a48, 1.35]; z.soleil = [0xffd0a0, 2.5, [8, 12, 5]]; z.neige = 2; z.ambiance = 'route';
  const V = [[0, 6, 5, -20, 0], [5, -20, 4, -34, 0], [4, -34, -8, -52, 0], [-8, -52, 0, -76, 0]];
  z.herbe = (x, y) => (Math.min(...V.map((c) => seg(x, y, c))) < 2.4 || Math.hypot(x, y + 88) < 14 ? 0 : lisse(0.3, 0.75, bruit(x * 0.24 + 2, y * 0.26)));
  sol(z, ['cendre', 'terre', 'dalle', 'braise'], (x, y, d, o) => { const v = Math.min(...V.map((c) => seg(x, y, c))) + bruit(x * 0.9, y * 0.9) * 0.45, a = Math.hypot(x, y + 88); o[2] = Math.max((1 - lisse(1.7, 2.5, v)) * (0.7 + 0.3 * bruit(x * 0.4, y * 0.4)), 1 - lisse(11, 13, a)); o[3] = lisse(0.62, 0.9, Math.abs(bruit(x * 0.17 + 5, y * 0.19))) * (1 - o[2]) * (d > -0.5 ? 1 : 0.55); o[1] = Math.max(0, z.herbe(x, y)) * 0.7 * (1 - o[2]) * (1 - o[3]); o[0] = Math.max(0, 1 - o[1] - o[2] - o[3]); }, z.talus);
  const M = [], m = matiere({ rim: 0xffb080, rimF: 0.15, gr: 0.75, ech: 0.55 }), libre = [[0, 0, 6]];
  for (const [x, y, h, a] of [[-2, -27, 3.4, 0.2], [14, -24, 2.4, 0.1], [13, -30, 3.8, -0.15], [-17, -54, 3.6, 0.15], [-15, -46, 2, -0.3], [2, -55, 2.8, 0.1], [-1, -20, 1.6, 0.3]]) { M.push(P(cyl(0.5, 0.58, 14), '#a29490', [x, h / 2, y], [a * 0.2, 0, a * 0.2], [1, h, 1]), P(boite(), '#8d807e', [x, 0.25, y], [0, a, 0], [1.5, 0.5, 1.5]), P(tore(0.12), '#8d807e', [x + a * 0.2, h - 0.15, y], [1.57, 0, 0], 0.55), P(cyl(0.5, 0.5, 14), '#968985', [x + 1.9, 0.45, y + 0.7], [1.57, 0.5, 0], [1, 1.1, 1])); z.bloque(x, y, 0.85); z.bloque(x + 1.9, y + 0.7, 0.7); libre.push([x, y, 2.4]); }
  for (const s of [-1, 1]) { M.push(P(boite(), '#7d706e', [s * 5.4, 2.6, -73], [0, 0, 0], [2, 5.2, 2]), P(boite(), '#968985', [s * 5.4, 5.35, -73], [0, 0, 0], [2.5, 0.5, 2.5]), P(cone(4), '#5a3c38', [s * 5.4, 6.5, -73], [0, 0.785, 0], [1.9, 1.9, 1.9]), P(boule(8), '#ff8a3a', [s * 5.4, 3.5, -71.9], [0, 0, 0], [0.24, 0.36, 0.12], 2.2), P(boite(), '#8a2b22', [s * 5.4, 2.0, -71.96], [0, 0, 0], [0.9, 1.7, 0.05])); z.bloque(s * 5.4, -73, 1.4); }
  for (let i = 0; i < 14; i++) { const a = i * 0.449 + 0.1; if (Math.sin(a) > 0.86) continue; const X = Math.cos(a) * 14.3, Y = -88 + Math.sin(a) * 14.3; M.push(P(boite(), i % 2 ? '#7d706e' : '#8a7d7a', [X, 1.2, Y], [0, -a, 0.05], [0.8, 2.4 + (i % 3) * 0.6, 2.2])); }
  for (let i = 0; i < 34; i++) M.push(P(cyl(0.15, 0.15, 10), '#c79a4a', [(r() - 0.5) * 20, 0.05, -88 + (r() - 0.5) * 20], [r() * 0.3, 0, r() * 0.3], [1, 0.04, 1]));
  M.push(P(boite(), '#6a4a34', [-3.5, 0.75, -24], [0, 0.5, 0.12], [2.6, 0.9, 1.5]), P(tore(0.12), '#4a3224', [-4.4, 0.6, -22.9], [0, 0.5, 0], 0.62), P(tore(0.12), '#4a3224', [-2.5, 0.4, -23.9], [1.4, 0.5, 0], 0.62)); z.bloque(-3.5, -24, 1.5); libre.push([-3.5, -24, 2.5]);
  z.g.add(maille(M, m)); const ret = portail('#ffb566'); z.ajoute(ret, -5, -1.5, 0.35, 0.85); z.portails.push(ret); z.bloque(-6.6, -1.5, 0.5); z.bloque(-3.4, -1.5, 0.5); libre.push([-5, -1.5, 3.2]); z.inter.push({ x: -4.7, z: -0.4, r: 2.1, id: 'retour', nom: 'Rentrer au manoir' }); libre.push([0, -88, 15], [6, -26, 2.5], [3.6, -5.2, 2.4]); for (const l of Object.values(z.objets)) for (const o of l) libre.push([o.x, o.z, 2.6]);
  plante(z, r, { arbre: ['mort0', 'mort1'], nu: ['mort1'], rare: 0.2, buis: ['buisC'], roc: ['rocC0', 'rocC1'], souche: 'soucheC', touffe: ['touffeC'], bosquets: 20 }, libre, V.map((c) => [c[0], c[1], c[2], c[3], 2])); ombres(z);
  const ap = (t, x, y, n, d, e) => { for (let i = 0; i < n; i++) z.apparitions.push({ t, x: x + (r() - 0.5) * d * 2, z: y + (r() - 0.5) * d * 2, elite: !!e }); };
  ap('loup', 4, -15, 2, 1.5); ap('ecorce', 9, -28, 2, 2.5); ap('sylphe', 0, -32, 1, 1); ap('loup', -3, -43, 2, 1.5); ap('golem', -11, -53, 1, 1); ap('ecorce', -5, -50, 2, 2.5); ap('sylphe', -14, -59, 1, 1.5); ap('ecorce', -2, -68, 1, 1, true);
  z.feux = [{ x: 6, y: 0.1, z: -26, t: 'feu', e: 1 }]; z.lumieres = [{ c: 0xff7a3a, i: 26, d: 12, p: [6, 1.6, -26], vac: 1 }, { c: 0xff7a30, i: 22, d: 15, p: [0, 4, -88], vac: 1 }, { c: 0xff7a3a, i: 18, d: 11, p: [0, 3.5, -72], vac: 1 }]; return z;
}
