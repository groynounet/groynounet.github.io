// Modèles 3D : bibliothèques de Quaternius (quaternius.com), licence CC0. La moto est un modèle original.
import * as T from '../lib/three.module.min.js';
let H = null, BUF, B0 = 0;
export async function charge() {
  const r = await fetch(new URL('../assets/modeles.bin.gz?v=40', import.meta.url)); if (!r.ok) throw new Error('modèles ' + r.status);
  let b = await r.arrayBuffer(); const u = new Uint8Array(b, 0, 2);
  if (u[0] === 31 && u[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); BUF = b; B0 = 4 + n;
}
export const a = (k) => !!H?.[k];
export const joints = (k) => H[k].j;
export function brut(k) { // données brutes d'un modèle
  const h = H[k], o = B0 + h.o, n = h.v, sk = h.j ? 8 : 0; return { n, s: h.s / 32767, P: new Int16Array(BUF, o, n * 4), N: new Int8Array(BUF, o + n * 8, n * 4), C: new Uint8Array(BUF, o + n * 12, n * 4), J: sk && new Uint8Array(BUF, o + n * 16, n * 4), W: sk && new Uint8Array(BUF, o + n * 20, n * 4), I: new Uint16Array(BUF, o + n * (16 + sk), h.i) };
}
const L2 = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2);
/** Assemble des modèles. teinte(slot, r,g,b, x,y,z, i) peut renvoyer une couleur ; def(x,y,z,j) déplace un sommet */
export function geo(ks, { teinte, place, feuille } = {}) {
  const D = [].concat(ks).map(brut), nv = D.reduce((s, d) => s + d.n, 0), ni = D.reduce((s, d) => s + d.I.length, 0), p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), sk = !!D[0].J, uv = feuille && new Float32Array(nv * 2), J = sk && new Uint16Array(nv * 4), W = sk && new Float32Array(nv * 4); let v = 0, q = 0;
  for (const d of D) {
    for (let i = 0; i < d.n; i++) {
      const e = (v + i) * 3; let x = d.P[i * 4] * d.s, y = d.P[i * 4 + 1] * d.s, z = d.P[i * 4 + 2] * d.s; const sl = d.P[i * 4 + 3], ao = d.C[i * 4 + 3] / 255; let r = L2[d.C[i * 4]], g = L2[d.C[i * 4 + 1]], b = L2[d.C[i * 4 + 2]];
      if (teinte) { const t = teinte(sl, r, g, b, x, y, z); if (t) [r, g, b] = t; }
      if (sk) for (let k = 0; k < 4; k++) { J[(v + i) * 4 + k] = d.J[i * 4 + k]; W[(v + i) * 4 + k] = d.W[i * 4 + k] / 255; }
      if (uv) { const q = sl - 11; uv[(v + i) * 2] = q < 0 ? .5 : q === 1 || q === 2 ? .98 : .02; uv[(v + i) * 2 + 1] = q < 0 ? .5 : q > 1 ? .98 : .02; } if (place) [x, y, z] = place(x, y, z, d, i);
      p[e] = x; p[e + 1] = y; p[e + 2] = z; n[e] = d.N[i * 4] / 127; n[e + 1] = d.N[i * 4 + 1] / 127; n[e + 2] = d.N[i * 4 + 2] / 127; c[e] = r * ao; c[e + 1] = g * ao; c[e + 2] = b * ao;
    }
    for (let i = 0; i < d.I.length; i++) I[q + i] = d.I[i] + v; q += d.I.length; v += d.n;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(I, 1)); if (sk) { g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); } return g;
}
