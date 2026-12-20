// Analyses musicales : tempo, temps forts, tonalité, accords, niveau sonore, calage.
import { fft, hann } from './fft.js';

export function mono(buf, max = Infinity) {
  const n = Math.min(buf.length, Math.floor(max * buf.sampleRate)), out = new Float32Array(n), c = buf.numberOfChannels;
  for (let k = 0; k < c; k++) { const x = buf.getChannelData(k); for (let i = 0; i < n; i++) out[i] += x[i] / c; }
  return out;
}

const HOP = 512, N = 2048;
function spectres(x, cb) {
  const w = hann(N), re = new Float64Array(N), im = new Float64Array(N), T = Math.max(0, Math.floor((x.length - N) / HOP) + 1);
  for (let f = 0; f < T; f++) {
    for (let i = 0; i < N; i++) { re[i] = x[f * HOP + i] * w[i]; im[i] = 0; }
    fft(re, im); cb(f, re, im);
  }
  return T;
}

// Courbe d'attaques : flux spectral, avec un second flux réservé au grave (grosse caisse).
function attaques(x, sr) {
  const T = Math.max(0, Math.floor((x.length - N) / HOP) + 1), env = new Float32Array(T), bas = new Float32Array(T);
  const nb = N / 2, prec = new Float32Array(nb), coupe = Math.round(160 * N / sr);
  spectres(x, (f, re, im) => {
    let s = 0, b = 0;
    for (let k = 1; k < nb; k++) {
      const m = Math.log1p(20 * Math.hypot(re[k], im[k])), d = m - prec[k];
      if (d > 0) { s += d; if (k <= coupe) b += d; }
      prec[k] = m;
    }
    env[f] = s; bas[f] = b;
  });
  for (const e of [env, bas]) {
    const c = e.slice(), r = 20; let som = 0;
    for (let i = 0; i < Math.min(r, T); i++) som += c[i];
    for (let i = 0; i < T; i++) { if (i + r < T) som += c[i + r]; if (i - r - 1 >= 0) som -= c[i - r - 1]; e[i] = Math.max(0, c[i] - som / (Math.min(T - 1, i + r) - Math.max(0, i - r) + 1)); }
    if (T) e[0] = 0;
  }
  return { env, bas, pas: HOP / sr };
}

export function tempo(x, sr) {
  const { env, bas, pas } = attaques(x, sr), T = env.length;
  if (T < 200) return { bpm: 120, decalage: 0, confiance: 0 };
  const e = env.map((v, i) => v + 2 * bas[i]);
  // Énergie du peigne : somme complexe de l'enveloppe à la fréquence du temps et de ses multiples
  const score = (bpm) => {
    let t = 0;
    for (const [m, p] of [[1, 1], [2, 0.6], [4, 0.4]]) {
      const w = 2 * Math.PI * bpm / 60 * m * pas; let a = 0, b = 0;
      const cw = Math.cos(w), sw = Math.sin(w); let c = 1, s = 0;
      for (let i = 0; i < T; i++) { a += e[i] * c; b += e[i] * s; const nc = c * cw - s * sw; s = c * sw + s * cw; c = nc; }
      t += p * Math.hypot(a, b);
    }
    return t * Math.exp(-0.5 * (Math.log2(bpm / 118) / 0.7) ** 2);
  };
  let best = 0, bpm = 120, som = 0, nb = 0;
  const pasGros = Math.min(0.25, 12 / (T * pas));
  for (let b = 60; b <= 185; b += pasGros) { const s = score(b); som += s; nb++; if (s > best) { best = s; bpm = b; } }
  for (let d = pasGros; d > 0.0008; d /= 2) for (const c of [bpm - d / 2, bpm + d / 2]) { const s = score(c); if (s > best) { best = s; bpm = c; } }
  if (Math.abs(bpm - Math.round(bpm)) < 0.06) bpm = Math.round(bpm);
  bpm = Math.round(bpm * 100) / 100;
  // Phase du temps, puis premier temps de la mesure (grave le plus fort)
  const per = 60 / bpm / pas, lire = (tab, p) => { const i = Math.floor(p), f = p - i; return i + 1 < T ? tab[i] * (1 - f) + tab[i + 1] * f : 0; };
  let ph = 0, mx = -1;
  for (let p = 0; p < per; p += 0.25) { let s = 0; for (let t = p; t < T; t += per) s += lire(e, t); if (s > mx) { mx = s; ph = p; } }
  // Deux indices : poids réel du grave sur chaque temps, et changements d'accord
  const tps = []; for (let t = ph; t < T; t += per) tps.push(t * pas + (N / 2) / sr);
  const ch = chromas(x, sr), grave = [0, 0, 0, 0], harm = [0, 0, 0, 0], d = 60 / bpm; let prec = null, kk = 0;
  const a1 = 1 - Math.exp(-2 * Math.PI * 120 / sr), g = new Float32Array(tps.length); let y1 = 0, y2 = 0, idx = 0;
  const bornes = tps.map((t) => Math.round((t - 0.02) * sr)), lg = Math.round(0.12 * sr);
  for (let i = 0; i < x.length && idx < g.length; i++) { y1 += a1 * (x[i] - y1); y2 += a1 * (y1 - y2); if (i >= bornes[idx]) g[idx] += y2 * y2; if (i >= bornes[idx] + lg) idx++; }
  tps.forEach((t, i) => {
    grave[i % 4] += Math.sqrt(g[i]);
    const c = new Float32Array(12); while (kk < ch.length && ch[kk].t < t) kk++;
    for (let q = kk; q < ch.length && ch[q].t < t + d; q++) for (let z = 0; z < 12; z++) c[z] += ch[q].c[z];
    if (prec) { let p = 0, u = 0, v = 0; for (let z = 0; z < 12; z++) { p += c[z] * prec[z]; u += c[z] ** 2; v += prec[z] ** 2; } if (u && v) harm[i % 4] += 1 - p / Math.sqrt(u * v); }
    prec = c;
  });
  const norm = (t) => { const m = (t[0] + t[1] + t[2] + t[3]) / 4 || 1; return t.map((v) => v / m - 1); };
  const ng = norm(grave), nh = norm(harm), p1 = [0, 1, 2, 3].sort((i, j) => (ng[j] + nh[j]) - (ng[i] + nh[i]))[0];
  let dec = (ph + p1 * per) * pas + (N / 2 + HOP * 1.2 - HOP / 2) / sr - 0.0005;
  const mesure = 240 / bpm; dec = ((dec % mesure) + mesure) % mesure;
  if (mesure - dec < 0.06) dec = 0;
  return { bpm, decalage: dec, confiance: best / (som / nb) };
}

export const NOTES = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const ANGL = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const nomTon = (t) => t ? `${NOTES[t.tonique]} ${t.mineur ? 'mineur' : 'majeur'}` : '—';
export const tonAnglais = (t) => t ? `${ANGL[t.tonique]} ${t.mineur ? 'minor' : 'major'}` : '';

function chromas(x, sr) {
  // Sous-échantillonnage pour distinguer les notes graves
  const f = 4, y = new Float32Array(Math.floor(x.length / f));
  for (let i = 0; i < y.length; i++) { let s = 0; for (let k = 0; k < f; k++) s += x[i * f + k]; y[i] = s / f; }
  const s2 = sr / f, M = 4096, h = 2048, w = hann(M), re = new Float64Array(M), im = new Float64Array(M), res = [];
  for (let o = 0; o + M <= y.length; o += h) {
    for (let i = 0; i < M; i++) { re[i] = y[o + i] * w[i]; im[i] = 0; }
    fft(re, im);
    const c = new Float32Array(12);
    for (let k = 2; k < M / 2 - 1; k++) {
      const fr = k * s2 / M; if (fr < 60 || fr > 2000) continue;
      const a = Math.hypot(re[k], im[k]);
      if (a < Math.hypot(re[k - 1], im[k - 1]) || a < Math.hypot(re[k + 1], im[k + 1])) continue;
      const m = 69 + 12 * Math.log2(fr / 440), p = Math.round(m);
      if (Math.abs(m - p) < 0.4) c[((p % 12) + 12) % 12] += Math.sqrt(a) * (fr < 1000 ? 1 : 0.5);
    }
    res.push({ t: (o + M / 2) / s2, c });
  }
  return res;
}
const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
function corr(a, b, d) {
  let ma = 0, mb = 0; for (let i = 0; i < 12; i++) { ma += a[i]; mb += b[i]; } ma /= 12; mb /= 12;
  let s = 0, x = 0, y = 0; for (let i = 0; i < 12; i++) { const p = a[(i + d) % 12] - ma, q = b[i] - mb; s += p * q; x += p * p; y += q * q; }
  return s / Math.sqrt(x * y + 1e-12);
}
// Tonalité + accord par mesure (utile aux boucles générées)
export function harmonie(x, sr, bpm, decalage) {
  const ch = chromas(x, sr), tot = new Float32Array(12);
  for (const { c } of ch) for (let i = 0; i < 12; i++) tot[i] += c[i];
  const cand = [];
  for (let t = 0; t < 12; t++) { cand.push({ tonique: t, mineur: false, s: corr(tot, MAJ, t) }); cand.push({ tonique: t, mineur: true, s: corr(tot, MIN, t) }); }
  cand.sort((a, b) => b.s - a.s);
  const ton = { tonique: cand[0].tonique, mineur: cand[0].mineur };
  const gamme = new Set((ton.mineur ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map((i) => (i + ton.tonique) % 12));
  const mesure = 240 / bpm, accords = [], fin = x.length / sr;
  for (let a = decalage; a < fin; a += mesure) {
    const c = new Float32Array(12);
    for (const s of ch) if (s.t >= a && s.t < a + mesure) for (let i = 0; i < 12; i++) c[i] += s.c[i];
    let mx = -1, acc = null;
    for (let r = 0; r < 12; r++) for (const min of [false, true]) {
      const n = [r, (r + (min ? 3 : 4)) % 12, (r + 7) % 12];
      if (!n.every((v) => gamme.has(v))) continue;
      const v = c[n[0]] * 1.25 + c[n[1]] + c[n[2]] * 0.9; if (v > mx) { mx = v; acc = { r, min }; }
    }
    accords.push(mx > 0 ? acc : (accords.at(-1) || { r: ton.tonique, min: ton.mineur }));
  }
  return { ton, accords };
}

// Niveau intégré ITU-R BS.1770-4 (LUFS), canaux = [Float32Array…]
export function lufs(canaux, sr) {
  const K = (x) => {
    const f = (b, a, x) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    let f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196, k = Math.tan(Math.PI * f0 / sr), Vh = 10 ** (G / 20), Vb = Vh ** 0.4996667741545416, a0 = 1 + k / Q + k * k;
    const y = f([(Vh + Vb * k / Q + k * k) / a0, 2 * (k * k - Vh) / a0, (Vh - Vb * k / Q + k * k) / a0], [1, 2 * (k * k - 1) / a0, (1 - k / Q + k * k) / a0], x);
    f0 = 38.13547087602444; Q = 0.5003270373238773; k = Math.tan(Math.PI * f0 / sr); a0 = 1 + k / Q + k * k;
    return f([1, -2, 1], [1, 2 * (k * k - 1) / a0, (1 - k / Q + k * k) / a0], y);
  };
  const ys = canaux.map(K), bloc = Math.round(0.4 * sr), pas = Math.round(0.1 * sr), z = [];
  for (let o = 0; o + bloc <= canaux[0].length; o += pas) { let s = 0; for (const y of ys) { let e = 0; for (let i = o; i < o + bloc; i++) e += y[i] * y[i]; s += e / bloc; } z.push(s); }
  const L = (v) => -0.691 + 10 * Math.log10(v + 1e-15), moy = (t) => t.reduce((a, b) => a + b, 0) / t.length;
  let g = z.filter((v) => L(v) > -70); if (!g.length) return -Infinity;
  const s = L(moy(g)) - 10; g = g.filter((v) => L(v) > s);
  return L(moy(g));
}

// Décalage (en s) de b par rapport à a : b(t) ≈ a(t + décalage). Enveloppe d'abord, puis échantillon près.
export function caler(a, b, sr, max = 20) {
  const D = 100, env = (x) => { const n = Math.floor(x.length / D), y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < D; k++) s += Math.abs(x[i * D + k]); y[i] = s / D; } const d = new Float32Array(n); for (let i = 1; i < n; i++) d[i] = y[i] - y[i - 1]; return d; };
  const correl = (p, q) => {
    let M = 1; while (M < p.length + q.length) M <<= 1;
    const re = new Float64Array(M), im = new Float64Array(M), r2 = new Float64Array(M), i2 = new Float64Array(M);
    re.set(p); r2.set(q); fft(re, im); fft(r2, i2);
    for (let i = 0; i < M; i++) { const x = re[i] * r2[i] + im[i] * i2[i], y = im[i] * r2[i] - re[i] * i2[i]; re[i] = x; im[i] = y; }
    fft(re, im, true); return re;
  };
  const ea = env(a), eb = env(b), c = correl(ea, eb), M = c.length, lim = Math.min(Math.round(max * sr / D), M / 2 - 1);
  let mx = -Infinity, pos = 0; for (let k = -lim; k <= lim; k++) { const v = c[(k + M) % M]; if (v > mx) { mx = v; pos = k; } }
  const norme = Math.sqrt(ea.reduce((s, v) => s + v * v, 0) * eb.reduce((s, v) => s + v * v, 0)) + 1e-12;
  // Affinage sur l'extrait le plus énergique commun
  const ech = pos * D, lg = Math.min(1 << 17, a.length, b.length), R = 2000; let deb = 0, em = -1;
  for (let o = Math.max(0, -ech + R); o + lg + R < b.length && o + ech + lg + R < a.length; o += lg >> 1) { let e = 0; for (let i = 0; i < lg; i += 16) e += b[o + i] ** 2; if (e > em) { em = e; deb = o; } }
  let fin = ech, f = 0;
  if (em > 0) {
    const s = a.subarray(deb + ech - R, deb + ech + lg + R), t = b.subarray(deb, deb + lg), d = correl(s, t); let m2 = -Infinity;
    for (let k = 0; k <= 2 * R; k++) if (d[k] > m2) { m2 = d[k]; fin = ech + k - R; }
    let x = 0, y = 0; for (let i = 0; i < lg; i++) { x += t[i] ** 2; y += a[deb + fin + i] ** 2; } f = m2 / Math.sqrt(x * y + 1e-12);
  }
  // Sans ressemblance échantillon par échantillon, on garde le calage d'enveloppe
  return { decalage: (f > 0.15 ? fin : ech) / sr, confiance: Math.max(mx / norme, f) };
}

// Passages où la voix chante : [{t0,t1}]
export function activite(x, sr, seuilDb = -34) {
  const h = Math.round(sr * 0.02), n = Math.floor(x.length / h), e = new Float32Array(n); let mx = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < h; k++) s += x[i * h + k] ** 2; e[i] = Math.sqrt(s / h); }
  const tri = Float32Array.from(e).sort(); mx = tri[Math.floor(n * 0.98)] || 0; if (mx < 1e-4) return [];
  const s = mx * 10 ** (seuilDb / 20), res = []; let d = -1, vide = 0;
  for (let i = 0; i <= n; i++) {
    if (i < n && e[i] > s) { if (d < 0) d = i; vide = 0; } else if (d >= 0 && (++vide > 15 || i === n)) { const t0 = d * 0.02, t1 = (i - vide + 1) * 0.02; if (t1 - t0 > 0.15) res.push({ t0, t1 }); d = -1; vide = 0; }
  }
  return res;
}
