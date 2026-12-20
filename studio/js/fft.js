// FFT radix-2 sur place, tables précalculées. Sert à la séparation et aux analyses.
const tables = new Map();
function table(n) {
  let t = tables.get(n);
  if (!t) {
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); rev[i] = r; }
    tables.set(n, t = { cos, sin, rev });
  }
  return t;
}
export function fft(re, im, inverse = false) {
  const n = re.length, { cos, sin, rev } = table(n);
  for (let i = 0; i < n; i++) {
    const j = rev[i];
    if (j > i) { let x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; }
  }
  const s = inverse ? 1 : -1;
  for (let size = 2; size <= n; size <<= 1) {
    const h = size >> 1, step = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0, k = 0; j < h; j++, k += step) {
        const wr = cos[k], wi = s * sin[k], a = i + j, b = a + h;
        const tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const fenetres = new Map();
export function hann(n) {
  let w = fenetres.get(n);
  if (!w) { w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n); fenetres.set(n, w); }
  return w;
}
export function padReflet(x, g, d) {
  const n = x.length, y = new Float32Array(g + n + d);
  y.set(x, g);
  for (let i = 0; i < g; i++) y[g - 1 - i] = x[Math.min(i + 1, n - 1)];
  for (let i = 0; i < d; i++) y[g + n + i] = x[Math.max(n - 2 - i, 0)];
  return y;
}
// Deux canaux réels traités en une seule FFT complexe : moitié moins de calcul.
export function stft2(l, r, N, hop, bins, emit) {
  const w = hann(N), re = new Float64Array(N), im = new Float64Array(N);
  const frames = Math.floor((l.length - N) / hop) + 1;
  for (let f = 0; f < frames; f++) {
    const o = f * hop;
    for (let i = 0; i < N; i++) { re[i] = l[o + i] * w[i]; im[i] = r[o + i] * w[i]; }
    fft(re, im);
    for (let k = 0; k < bins; k++) {
      const m = (N - k) % N;
      emit(f, k, (re[k] + re[m]) / 2, (im[k] - im[m]) / 2, (im[k] + im[m]) / 2, (re[m] - re[k]) / 2);
    }
  }
  return frames;
}
// lire(f, k, v) remplit v = [gaucheRe, gaucheIm, droiteRe, droiteIm]
export function istft2(lire, frames, N, hop, bins, longueur) {
  const w = hann(N), L = new Float32Array(longueur), R = new Float32Array(longueur), poids = new Float32Array(longueur);
  const re = new Float64Array(N), im = new Float64Array(N), v = new Float64Array(4);
  for (let f = 0; f < frames; f++) {
    re.fill(0); im.fill(0);
    for (let k = 0; k < bins; k++) {
      lire(f, k, v);
      const bord = k === 0 || k === N / 2;
      const a = v[0], b = bord ? 0 : v[1], c = v[2], d = bord ? 0 : v[3];
      re[k] += a - d; im[k] += b + c;
      if (!bord) { re[N - k] += a + d; im[N - k] += c - b; }
    }
    fft(re, im, true);
    const o = f * hop;
    for (let i = 0; i < N && o + i < longueur; i++) { L[o + i] += re[i] * w[i]; R[o + i] += im[i] * w[i]; poids[o + i] += w[i] * w[i]; }
  }
  for (let i = 0; i < longueur; i++) if (poids[i] > 1e-8) { L[i] /= poids[i]; R[i] /= poids[i]; }
  return [L, R];
}
