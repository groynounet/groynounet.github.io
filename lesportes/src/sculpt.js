// Sculpture : des volumes fondus les uns dans les autres (champ de distance), maillés, puis peints comme une figurine.
import * as THREE from 'three';

const { sqrt, abs, min, max, floor, sin, cos, hypot, atan2, round } = Math;
/* ---------- Volumes ---------- */
const rotI = (r) => { if (!r) return null; const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).elements; return [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]; }; // lignes = axes locaux
const base = (t, c, o = {}) => ({ t, c, k: o.k ?? 0.02, m: o.m || 0, l: o.l || 0, neg: o.neg || 0, d: o.d || null, a: o.a || 0, R: rotI(o.r) });
export const E = (c, p, s, o) => ({ ...base('e', c, o), p, s: Array.isArray(s) ? s : [s, s, s], br: max(...(Array.isArray(s) ? s : [s])) });
export const C = (c, a, b, r1, r2 = r1, o) => { const q = base('c', c, o), v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; return { ...q, a0: a, v, r1, r2, l2, p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], br: sqrt(l2) / 2 + max(r1, r2) }; };
export const B = (c, p, s, rd = 0.01, o) => ({ ...base('b', c, o), p, s: s.map((x) => max(0.001, x - rd)), rd, br: hypot(...s) });
export const T = (c, p, R1, r, o) => ({ ...base('t', c, o), p, R1, r1: r, br: R1 + r, ex: (o && o.e) || [1, 1], }); // tore à plat (axe Y), e = étirement x,z
export const miroir = (L) => L.concat(L.map((q) => { const n = { ...q, p: [-q.p[0], q.p[1], q.p[2]] }; if (q.t === 'c') { n.a0 = [-q.a0[0], q.a0[1], q.a0[2]]; n.v = [-q.v[0], q.v[1], q.v[2]]; } if (q.R) { const R = q.R; n.R = [R[0], -R[1], -R[2], -R[3], R[4], R[5], -R[6], R[7], R[8]]; } return n; }));

/* ---------- Matières en relief ---------- */
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function bruit3(x, y, z) { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); }
const RELIEF = {
  poil: (x, y, z) => { const n = bruit3(x * 34, y * 11 + bruit3(x * 9, y * 9, z * 9) * 3, z * 34) + bruit3(x * 14 + 5, y * 5, z * 14) * 0.9; return 0.95 - n; },
  poilz: (x, y, z) => { const n = bruit3(x * 34, y * 34, z * 9 + bruit3(x * 9, y * 9, z * 9) * 3) + bruit3(x * 13, y * 13, z * 4 + 5) * 0.9; return 0.95 - n; },
  ecorce: (x, y, z) => { const a = abs(bruit3(x * 11 + bruit3(x * 4, y * 3, z * 4) * 2, y * 2.6, z * 11) - 0.5) * 2; return (0.45 - min(0.7, a * 1.7)) * 1.6 + bruit3(x * 30, y * 14, z * 30) * 0.3; },
  pli: (x, y, z) => sin(atan2(x, z) * 11 + sin(y * 6) * 1.4) * 0.6 + bruit3(x * 9, y * 4, z * 9) - 0.5,
  roc: (x, y, z) => (0.5 - bruit3(x * 5, y * 5, z * 5)) * 1.6 + (0.5 - bruit3(x * 15, y * 15, z * 15)) * 0.6,
  plume: (x, y, z) => { const v = y * 13, j = floor(v), u = atan2(x, z) * 4.5 + (j & 1) * 0.5, a = u - floor(u) - 0.5, b = v - j; return (b - 0.5) * 0.9 + abs(a) * 0.8 - (abs(a) < 0.06 ? 0.3 : 0); },
  ecaille: (x, y, z) => { const v = (y + z * 0.4) * 17, j = floor(v), u = x * 17 + (j & 1) * 0.5, a = u - floor(u) - 0.5, b = v - j - 0.5; return min(0.5, sqrt(a * a + b * b)) * 1.4 - 0.4; },
  verrue: (x, y, z) => { const n = bruit3(x * 7, y * 7, z * 7); return n > 0.62 ? -(n - 0.62) * 5 : (0.5 - bruit3(x * 22, y * 22, z * 22)) * 0.3; },
  maille: (x, y, z) => sin(y * 95) * 0.5 + sin(atan2(x, z) * 34 + (floor(y * 30) & 1) * 3.1) * 0.5,
  use: (x, y, z) => (0.5 - bruit3(x * 8, y * 8, z * 8)) * 0.9 + (bruit3(x * 24, y * 24, z * 24) > 0.76 ? 0.9 : 0),
};
function dist(q, x, y, z) {
  let d;
  if (q.t === 'c') { const X = x - q.a0[0], Y = y - q.a0[1], Z = z - q.a0[2]; let h = q.l2 ? (X * q.v[0] + Y * q.v[1] + Z * q.v[2]) / q.l2 : 0; h = h < 0 ? 0 : h > 1 ? 1 : h; const a = X - q.v[0] * h, b = Y - q.v[1] * h, c = Z - q.v[2] * h; d = sqrt(a * a + b * b + c * c) - (q.r1 + (q.r2 - q.r1) * h); }
  else {
    let X = x - q.p[0], Y = y - q.p[1], Z = z - q.p[2]; const R = q.R; if (R) { const a = X * R[0] + Y * R[1] + Z * R[2], b = X * R[3] + Y * R[4] + Z * R[5], c = X * R[6] + Y * R[7] + Z * R[8]; X = a; Y = b; Z = c; }
    if (q.t === 'e') { const s = q.s, a = X / s[0], b = Y / s[1], c = Z / s[2], k0 = sqrt(a * a + b * b + c * c), k1 = sqrt((a / s[0]) ** 2 + (b / s[1]) ** 2 + (c / s[2]) ** 2); d = k0 < 1e-5 ? -min(s[0], s[1], s[2]) : k0 * (k0 - 1) / k1; }
    else if (q.t === 'b') { const a = abs(X) - q.s[0], b = abs(Y) - q.s[1], c = abs(Z) - q.s[2]; d = hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - q.rd; }
    else { const a = X / q.ex[0], c = Z / q.ex[1]; const u = sqrt(a * a + c * c) - q.R1; d = sqrt(u * u + Y * Y) - q.r1; }
  }
  if (q.d && abs(d) < q.a * 3 + 0.05) d += RELIEF[q.d](x, y, z) * q.a; return d;
}
let quel = 0;
function champ(L, x, y, z) {
  let d = 1e3, m = 1e3; quel = 0;
  for (let i = 0; i < L.length; i++) { const q = L[i], bx = x - q.p[0], by = y - q.p[1], bz = z - q.p[2], lb = sqrt(bx * bx + by * by + bz * bz) - q.br - q.a; if (q.neg) { if (lb > 0.1 - d && lb > 0.05) continue; const e = -dist(q, x, y, z), h = max(q.k - abs(d - e), 0) / q.k; if (e > d) quel = q.c === null ? quel : i; d = max(d, e) + h * h * q.k * 0.25; continue; } if (lb > d + q.k && lb > m) continue; const e = dist(q, x, y, z); if (e < m) { m = e; quel = i; } const h = max(q.k - abs(d - e), 0) / q.k; d = min(d, e) - h * h * q.k * 0.25; }
  return d;
}

/* ---------- Maillage ---------- */
const formes = new Map();
export function sculpte(cle, faire, pas = 0.02) {
  if (formes.has(cle)) return formes.get(cle); const L = faire(), lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3];
  for (const q of L) if (!q.neg) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], q.p[i] - q.br); hi[i] = max(hi[i], q.p[i] + q.br); }
  const m = pas * 2.5, N = lo.map((v, i) => Math.ceil((hi[i] - v + 2 * m) / pas) + 1), [nx, ny, nz] = N, o = lo.map((v) => v - m), V = new Float32Array(nx * ny * nz).fill(1), bl = 6, dg = bl * pas * 0.9;
  for (let k = 0; k < nz; k += bl) for (let j = 0; j < ny; j += bl) for (let i = 0; i < nx; i += bl) { const c = champ(L, o[0] + (i + bl / 2 - 0.5) * pas, o[1] + (j + bl / 2 - 0.5) * pas, o[2] + (k + bl / 2 - 0.5) * pas), plein = abs(c) < dg + 0.04; for (let c2 = k; c2 < min(nz, k + bl); c2++) for (let b = j; b < min(ny, j + bl); b++) for (let a = i; a < min(nx, i + bl); a++) V[(c2 * ny + b) * nx + a] = plein ? champ(L, o[0] + a * pas, o[1] + b * pas, o[2] + c2 * pas) : c; }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], at = (a, b, c) => V[(c * ny + b) * nx + a];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let s = 0, x = 0, y = 0, z = 0; const v = [at(i, j, k), at(i + 1, j, k), at(i, j + 1, k), at(i + 1, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1)]; let g = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) g++; if (g === 0 || g === 8) continue; for (let e = 0; e < 12; e++) { const p = AR[e], a = v[p[0]], b = v[p[1]]; if (a < 0 === b < 0) continue; const t = a / (a - b); x += (p[0] & 1) + t * ((p[1] & 1) - (p[0] & 1)); y += ((p[0] >> 1) & 1) + t * (((p[1] >> 1) & 1) - ((p[0] >> 1) & 1)); z += (p[0] >> 2) + t * ((p[1] >> 2) - (p[0] >> 2)); s++; } id[(k * ny + j) * nx + i] = P.length / 3; P.push(o[0] + (i + x / s) * pas, o[1] + (j + y / s) * pas, o[2] + (k + z / s) * pas); }
  const D = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const n = (k * ny + j) * nx + i, a = V[n] < 0; for (let e = 0; e < 3; e++) { if (a === V[n + D[e]] < 0) continue; const u = D[(e + 1) % 3], w = D[(e + 2) % 3], q0 = id[n], q1 = id[n - u], q2 = id[n - u - w], q3 = id[n - w]; if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) continue; if (a) I.push(q0, q1, q2, q0, q2, q3); else I.push(q0, q2, q1, q0, q3, q2); } }
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), qui = new Uint16Array(n), om = new Float32Array(n), e = pas * 0.55, h = pas * 2.6;
  for (let i = 0; i < n; i++) { let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], a, b, c, l; for (let t = 0; t < 2; t++) { const d = champ(L, x, y, z); a = champ(L, x + e, y, z) - champ(L, x - e, y, z); b = champ(L, x, y + e, z) - champ(L, x, y - e, z); c = champ(L, x, y, z + e) - champ(L, x, y, z - e); l = sqrt(a * a + b * b + c * c) || 1; a /= l; b /= l; c /= l; if (t === 0) { const s = max(-pas * 0.5, min(pas * 0.5, d)); x -= a * s; y -= b * s; z -= c * s; } } pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = a; nor[i * 3 + 1] = b; nor[i * 3 + 2] = c; const ar = max(0, (champ(L, x - a * h, y - b * h, z - c * h) + h) / h); const o1 = max(0, 1 - champ(L, x + a * h, y + b * h, z + c * h) / h), o2 = max(0, 1 - champ(L, x + a * h * 3.5, y + b * h * 3.5, z + c * h * 3.5) / (h * 3.5)); champ(L, x - a * pas * 0.2, y - b * pas * 0.2, z - c * pas * 0.2); qui[i] = quel; om[i] = min(1.5, ar * 0.9) - (o1 * 0.75 + o2 * 0.85); }
  const f = { L, pos, nor, qui, om, idx: n > 65535 ? new Uint32Array(I) : new Uint16Array(I), n }; formes.set(cle, f); return f;
}
const AR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
const teintes = new Map(), lit = (c) => { if (!teintes.has(c)) teintes.set(c, new THREE.Color(c)); return teintes.get(c); };
// Peinture : ombres dans les creux, arêtes éclaircies, touches de pinceau. pal remplace les couleurs « $nom »
export function peins(f, pal = {}) {
  const g = new THREE.BufferGeometry(), c = new Float32Array(f.n * 3), lu = new Float32Array(f.n), T2 = f.L.map((q) => { let k = q.c, m = q.m, l = q.l; if (k && k[0] === '$') { const v = pal[k.slice(1)] || '#ff00ff'; if (Array.isArray(v)) { k = v[0]; m = v[1] === 'm' ? 1 : m; l = typeof v[1] === 'number' ? v[1] : l; } else k = v; } return [lit(k || '#888'), m, l]; });
  for (let i = 0; i < f.n; i++) { const [k, m, l] = T2[f.qui[i]], o = f.om[i], x = f.pos[i * 3], y = f.pos[i * 3 + 1], z = f.pos[i * 3 + 2], b = 0.9 + bruit3(x * 16, y * 16, z * 16) * 0.2; let v = b * (o < 0 ? max(0.16, 1 + o * 0.8) : 1 + min(0.55, o * 0.75)); if (l) v = 1; const w = o > 0 && !l ? min(0.22, o * 0.28) : 0; c[i * 3] = k.r * v + w * (0.3 + k.r); c[i * 3 + 1] = k.g * v + w * (0.3 + k.g); c[i * 3 + 2] = k.b * v + w * (0.3 + k.b); lu[i] = l || (m ? -1 : 0); }
  g.setAttribute('position', new THREE.BufferAttribute(f.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('lueur', new THREE.BufferAttribute(lu, 1)); g.setIndex(new THREE.BufferAttribute(f.idx, 1)); return g;
}
export { round };
