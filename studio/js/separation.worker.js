// Séparation des pistes, entièrement sur la machine (WebGPU, sinon processeur).
import { stft2, istft2, padReflet } from './fft.js';
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/';
const HF = 'https://huggingface.co/';
export const MODELES = {
  quatre: { url: HF + 'timcsy/demucs-web-onnx/resolve/main/htdemucs_embedded.onnx', taille: 181e6,
    pistes: ['batterie', 'basse', 'instruments', 'voix'], bloc: 343980, recouvrement: 0.25 },
  six: { url: HF + 'elicwhite/bs-roformer-sw-6stem-onnx/resolve/main/bs_roformer_sw_6stem_fp16.onnx', taille: 353e6,
    pistes: ['basse', 'batterie', 'instruments', 'voix', 'guitare', 'piano'], bloc: 176400, recouvrement: 0.25 },
};
let ort, session, charge = null, appareil = 'wasm';
const dire = (type, d = {}) => postMessage({ type, ...d });

async function telecharger(m) {
  const cache = await caches.open('studio-modeles-v1').catch(() => null);
  let rep = cache && await cache.match(m.url);
  if (rep) return rep.arrayBuffer();
  rep = await fetch(m.url);
  if (!rep.ok) throw new Error('Téléchargement du modèle impossible (' + rep.status + ')');
  const total = +rep.headers.get('content-length') || m.taille, morceaux = [];
  let recu = 0;
  for (const l = rep.body.getReader(); ;) {
    const { done, value } = await l.read();
    if (done) break;
    morceaux.push(value); recu += value.length;
    dire('etape', { nom: 'telechargement', p: recu / total, recu, total });
  }
  const blob = new Blob(morceaux);
  if (cache) await cache.put(m.url, new Response(blob, { headers: { 'content-length': blob.size } })).catch(() => {});
  return blob.arrayBuffer();
}
async function preparer(cle, forcer) {
  if (charge === cle + (forcer || '')) return;
  ort ??= await import(ORT + 'ort.webgpu.bundle.min.mjs');
  ort.env.wasm.wasmPaths = ORT;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(8, navigator.hardwareConcurrency || 4) : 1;
  if (session) { await session.release(); session = null; charge = null; }
  const donnees = await telecharger(MODELES[cle]);
  dire('etape', { nom: 'chargement', p: 0 });
  const gpu = forcer !== 'wasm' && navigator.gpu && await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null);
  appareil = gpu ? 'webgpu' : 'wasm';
  const creer = (ep) => ort.InferenceSession.create(donnees, { executionProviders: [ep], graphOptimizationLevel: cle === 'quatre' ? 'basic' : 'all' });
  try { session = await creer(appareil); }
  catch (e) { if (appareil === 'wasm') throw e; console.warn('WebGPU refusé, repli processeur', e); appareil = 'wasm'; session = await creer('wasm'); }
  charge = cle + (forcer || '');
}

async function blocQuatre(l, r) {
  const N = 4096, H = 1024, T = 336, B = 2048, n = l.length;
  const pad = (H >> 1) * 3, trames = Math.ceil(n / H), padD = pad + trames * H - n;
  const c = (x) => padReflet(padReflet(x, pad, padD), N / 2, N / 2);
  const spec = new Float32Array(4 * B * T), ech = 1 / Math.sqrt(N), P = B * T;
  stft2(c(l), c(r), N, H, B, (f, k, a, b, d, e) => {
    f -= 2; if (f < 0 || f >= T) return;
    const i = k * T + f; spec[i] = a * ech; spec[P + i] = b * ech; spec[2 * P + i] = d * ech; spec[3 * P + i] = e * ech;
  });
  const onde = new Float32Array(2 * n); onde.set(l); onde.set(r, n);
  const ent = { [session.inputNames[0]]: new ort.Tensor('float32', onde, [1, 2, n]) };
  if (session.inputNames.length > 1) ent[session.inputNames[1]] = new ort.Tensor('float32', spec, [1, 4, B, T]);
  const s = await session.run(ent);
  let temps, freq;
  for (const t of Object.values(s)) { if (t.dims.length === 4 && t.dims[2] === 2) temps = t.data; else if (t.dims.length === 5) freq = t.data; }
  const res = [];
  for (let p = 0; p < 4; p++) {
    const L = new Float32Array(temps.subarray(p * 2 * n, p * 2 * n + n)), R = new Float32Array(temps.subarray((p * 2 + 1) * n, (p * 2 + 2) * n));
    if (freq) {
      const o = p * 4 * P, amp = Math.sqrt(N), dec = N / 2 + pad;
      const [a, b] = istft2((f, k, v) => {
        f -= 2; if (f < 0 || f >= T || k >= B) { v.fill(0); return; }
        const i = o + k * T + f; v[0] = freq[i] * amp; v[1] = freq[P + i] * amp; v[2] = freq[2 * P + i] * amp; v[3] = freq[3 * P + i] * amp;
      }, T + 4, N, H, B + 1, (T + 3) * H + N);
      for (let i = 0; i < n; i++) { L[i] += a[dec + i]; R[i] += b[dec + i]; }
    }
    res.push([L, R]);
  }
  for (const t of Object.values(s)) t.dispose?.();
  return res;
}
async function blocSix(l, r) {
  const N = 2048, H = 512, B = 1025, n = l.length, T = Math.floor(n / H) + 1, P = B * T;
  const re = new Float32Array(2 * P), im = new Float32Array(2 * P);
  stft2(padReflet(l, N / 2, N / 2), padReflet(r, N / 2, N / 2), N, H, B, (f, k, a, b, d, e) => {
    const i = k * T + f; re[i] = a; im[i] = b; re[P + i] = d; im[P + i] = e;
  });
  const s = await session.run({ spec_real: new ort.Tensor('float32', re, [1, 2, B, T]), spec_imag: new ort.Tensor('float32', im, [1, 2, B, T]) });
  const A = s.out_spec_real.data, I = s.out_spec_imag.data, res = [];
  for (let p = 0; p < 6; p++) {
    const g = p * 2 * P, d = g + P;
    const [L, R] = istft2((f, k, v) => { const i = k * T + f; v[0] = A[g + i]; v[1] = I[g + i]; v[2] = A[d + i]; v[3] = I[d + i]; }, T, N, H, B, (T - 1) * H + N);
    res.push([L.subarray(N / 2, N / 2 + n), R.subarray(N / 2, N / 2 + n)]);
  }
  s.out_spec_real.dispose?.(); s.out_spec_imag.dispose?.();
  return res;
}
async function separer({ id, modele, L, R, forcer, garder }) {
  const m = MODELES[modele];
  await preparer(modele, forcer);
  dire('etape', { nom: 'separation', p: 0, appareil });
  const total = L.length, pas = Math.floor(m.bloc * (1 - m.recouvrement)), nb = Math.max(1, Math.ceil((total - m.bloc) / pas) + 1);
  // Mise à niveau globale, comme à l'entraînement de Demucs
  let moy = 0, ec = 0;
  if (modele === 'quatre') {
    for (let i = 0; i < total; i++) moy += (L[i] + R[i]) / 2; moy /= total;
    for (let i = 0; i < total; i++) { const x = (L[i] + R[i]) / 2 - moy; ec += x * x; } ec = Math.sqrt(ec / total) + 1e-8;
  } else ec = 1;
  const idx = m.pistes.map((p, i) => (!garder || garder.includes(p)) ? i : -1).filter((i) => i >= 0);
  const sortie = new Map(idx.map((i) => [i, [new Float32Array(total), new Float32Array(total)]])), poids = new Float32Array(total);
  const rampe = Math.floor(m.bloc * m.recouvrement), debut = performance.now();
  for (let b = 0; b < nb; b++) {
    const o = b * pas, l = new Float32Array(m.bloc), r = new Float32Array(m.bloc), fin = Math.min(total, o + m.bloc);
    for (let i = o; i < fin; i++) { l[i - o] = (L[i] - moy) / ec; r[i - o] = (R[i] - moy) / ec; }
    const res = await (modele === 'quatre' ? blocQuatre : blocSix)(l, r);
    // Contrôle : la somme des pistes doit redonner le morceau. Sinon la carte graphique calcule mal.
    if (appareil === 'webgpu') { let e = 0, t = 0; for (let i = 0; i < m.bloc; i += 5) { let q = 0; for (const p of res) q += p[0][i]; e += (q - l[i]) ** 2; t += l[i] ** 2; } if (t / m.bloc > 1e-6 && !(e < 0.3 * t)) throw new Error('resultat-gpu'); }
    for (let i = o; i < fin; i++) {
      const j = i - o, w = Math.min(b ? (j + 1) / rampe : 1, b < nb - 1 ? (m.bloc - j) / rampe : 1, 1);
      poids[i] += w;
      for (const p of idx) { const s = sortie.get(p); s[0][i] += res[p][0][j] * w; s[1][i] += res[p][1][j] * w; }
    }
    const ecoule = (performance.now() - debut) / 1000;
    dire('etape', { nom: 'separation', p: (b + 1) / nb, reste: ecoule / (b + 1) * (nb - b - 1), appareil });
  }
  const pistes = idx.map((p) => {
    const s = sortie.get(p);
    for (let i = 0; i < total; i++) { s[0][i] = s[0][i] / poids[i] * ec + (moy / m.pistes.length); s[1][i] = s[1][i] / poids[i] * ec + (moy / m.pistes.length); }
    return { nom: m.pistes[p], L: s[0], R: s[1] };
  });
  postMessage({ type: 'fini', id, pistes, appareil, duree: (performance.now() - debut) / 1000 }, pistes.flatMap((p) => [p.L.buffer, p.R.buffer]));
}
const essayer = async (d) => {
  try { await separer(d); }
  catch (e) {
    if (appareil !== 'webgpu' || d.forcer) throw e;   // la carte graphique a échoué : on reprend sur le processeur
    console.warn('Carte graphique en échec, reprise sur le processeur :', e); charge = null; session = null; await separer({ ...d, forcer: 'wasm' });
  }
};
let file = Promise.resolve();
onmessage = (e) => { file = file.then(() => essayer(e.data)).catch((err) => dire('erreur', { id: e.data.id, message: String(err?.message || err) })); };
