// Tous les sons sont synthétisés : aucun fichier.
let cx = null, sortie, fx, mus, muet = false, nap = null, prochain = 0, pas = 0, mode = 'hall';
const bruitBlanc = () => { const b = cx.createBuffer(1, cx.sampleRate, cx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
let nb = null;
export function reveille() {
  if (!cx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { cx = new C(); } catch { return; }
    sortie = cx.createDynamicsCompressor(); sortie.threshold.value = -16; const g = cx.createGain(); g.gain.value = muet ? 0 : 0.8; sortie.connect(g); g.connect(cx.destination); sortie.vol = g;
    fx = cx.createGain(); fx.gain.value = 0.55; fx.connect(sortie); mus = cx.createGain(); mus.gain.value = 0.3; mus.connect(sortie); nb = bruitBlanc();
    const v = cx.createBufferSource(); v.buffer = nb; v.loop = true; const f = cx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.7; nap = cx.createGain(); nap.gain.value = 0; v.connect(f); f.connect(nap); nap.connect(sortie); v.start(); const l = cx.createOscillator(), lg = cx.createGain(); l.frequency.value = 0.09; lg.gain.value = 210; l.connect(lg); lg.connect(f.frequency); l.start(); ambiance(mode);
  }
  if (cx.state === 'suspended') cx.resume().catch(() => {});
}
export const estMuet = () => muet;
export function muter(m) { muet = m; if (cx) sortie.vol.gain.setTargetAtTime(m ? 0 : 0.8, cx.currentTime, 0.05); }
export function ambiance(m) { mode = m; if (nap) nap.gain.setTargetAtTime({ hall: 0.004, bourg: 0.03, neant: 0.026, envers: 0.024, marais: 0.02, citadelle: 0.022, foret: 0.05, route: 0.035, boss: 0.06 }[m] || 0.02, cx.currentTime, 0.8); }
function ton(f, d, o = {}) { if (!cx || muet) return; const t = cx.currentTime + (o.a || 0), s = cx.createOscillator(), g = cx.createGain(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.f) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || 0.2, t + (o.m || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(g); g.connect(o.s || fx); s.start(t); s.stop(t + d + 0.05); }
function souffle(f, d, o = {}) { if (!cx || muet) return; const t = cx.currentTime + (o.a || 0), s = cx.createBufferSource(), q = cx.createBiquadFilter(), g = cx.createGain(); s.buffer = nb; q.type = o.w || 'bandpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(f, t); if (o.f) q.frequency.exponentialRampToValueAtTime(o.f, t + d); g.gain.setValueAtTime(o.v || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(q); q.connect(g); g.connect(fx); s.start(t, Math.random() * 0.5, d + 0.05); }
const R = () => 0.92 + Math.random() * 0.16;
export const son = {
  coupe: () => souffle(900 * R(), 0.16, { f: 2600, v: 0.3, q: 1.4 }), touche: () => { souffle(1500 * R(), 0.08, { f: 300, v: 0.5 }); ton(170 * R(), 0.12, { f: 60, v: 0.35, w: 'triangle' }); },
  crit: () => { souffle(2600, 0.14, { f: 400, v: 0.6 }); ton(240, 0.2, { f: 50, v: 0.5, w: 'triangle' }); ton(1900 * R(), 0.18, { v: 0.09, w: 'square', f: 900 }); }, esquive: () => souffle(500, 0.22, { f: 1900, v: 0.32, q: 0.8 }),
  blesse: () => { ton(150, 0.22, { f: 55, v: 0.5, w: 'sawtooth' }); souffle(500, 0.16, { v: 0.4 }); }, lance: () => { ton(520, 0.4, { f: 1500, v: 0.13, w: 'triangle' }); souffle(1800, 0.35, { f: 5000, v: 0.2 }); }, nova: () => { ton(90, 0.7, { f: 32, v: 0.7 }); souffle(300, 0.6, { f: 3500, v: 0.5, q: 0.5 }); [523, 659, 784].forEach((f, i) => ton(f, 0.8, { v: 0.08, a: i * 0.04 })); },
  mort: () => { souffle(700, 0.3, { f: 120, v: 0.4 }); ton(120, 0.25, { f: 40, v: 0.3 }); }, givre: () => { [2100, 2700, 3400].forEach((f, i) => ton(f * R(), 0.25, { v: 0.05, a: i * 0.03 })); souffle(4000, 0.2, { v: 0.2 }); }, orage: () => souffle(5000, 0.14, { f: 900, v: 0.35, q: 0.4 }),
  choc: () => { ton(70, 0.6, { f: 28, v: 0.9 }); souffle(220, 0.5, { f: 70, v: 0.8, q: 0.5 }); }, brame: () => { ton(110, 1.7, { f: 78, v: 0.35, w: 'sawtooth', m: 0.2 }); ton(166, 1.7, { f: 116, v: 0.25, w: 'sawtooth', m: 0.25 }); souffle(380, 1.6, { v: 0.35, q: 2 }); },
  potion: () => [440, 554, 659].forEach((f, i) => ton(f, 0.25, { v: 0.12, a: i * 0.06 })), pas: () => souffle(700 * R(), 0.06, { v: 0.05 }), clic: () => ton(620, 0.05, { v: 0.07, w: 'triangle' }), equipe: () => { souffle(2600, 0.07, { v: 0.25 }); ton(330, 0.12, { v: 0.12, w: 'triangle' }); ton(495, 0.16, { v: 0.1, a: 0.05, w: 'triangle' }); },
  niveau: () => [392, 494, 587, 784, 988].forEach((f, i) => ton(f, 0.7, { v: 0.13, a: i * 0.08, w: 'triangle' })), coffre: () => { ton(110, 0.3, { f: 190, v: 0.2, w: 'square' }); [659, 784, 988].forEach((f, i) => ton(f, 0.5, { v: 0.1, a: 0.2 + i * 0.07 })); }, lanterne: () => { souffle(900, 0.4, { f: 2500, v: 0.25 }); [587, 880].forEach((f, i) => ton(f, 0.9, { v: 0.1, a: i * 0.1 })); },
  butin: (r) => { if (r < 2) return ton(700 + r * 160, 0.12, { v: 0.06, w: 'triangle' }); if (r === 2) return [784, 1047].forEach((f, i) => ton(f, 0.3, { v: 0.1, a: i * 0.07 })); if (r === 3) { ton(98, 1.2, { v: 0.4 }); return [523, 784, 1047, 1319].forEach((f, i) => ton(f, 1.0, { v: 0.12, a: i * 0.06, w: 'triangle' })); } ton(65, 2.6, { v: 0.6 }); [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { ton(f, 2.2, { v: 0.12, a: i * 0.11, w: 'triangle' }); ton(f * 2.003, 1.8, { v: 0.04, a: i * 0.11 }); }); },
  defaite: () => [392, 330, 262, 196].forEach((f, i) => ton(f, 0.9, { v: 0.15, a: i * 0.22, w: 'triangle' })),
};
const GAM = { hall: [[220, 262, 330], [175, 220, 262], [196, 247, 294], [165, 196, 247]], foret: [[147, 220, 262], [131, 196, 247], [117, 175, 220], [110, 165, 220]], bourg: [[165, 196, 247], [147, 175, 220], [131, 165, 196], [123, 156, 185]], marais: [[98, 147, 185], [110, 131, 165], [87, 131, 156], [98, 123, 147]], citadelle: [[147, 220, 294], [165, 247, 330], [131, 196, 262], [147, 185, 294]], neant: [[139, 208, 277], [156, 185, 294], [117, 175, 262], [131, 196, 233]], envers: [[110, 131, 165], [104, 139, 175], [98, 123, 165], [92, 139, 156]], route: [[110, 165, 175], [104, 156, 208], [98, 147, 156], [110, 165, 220]], boss: [[73, 147, 220], [78, 156, 233], [65, 131, 196], [69, 139, 208]] };
export function musique() {
  if (!cx || muet || cx.state !== 'running' || cx.currentTime < prochain) return; const b = mode === 'boss'; prochain = cx.currentTime + (b ? 0.42 : 3.6);
  const A = GAM[mode] || GAM.hall; if (b) { const i = pas % 8; if (i % 2 === 0 || i === 7) ton(i === 4 ? 72 : 58, 0.3, { f: 32, v: 0.9, s: mus }); if (i === 0 || i === 3 || i === 6) ton(A[(pas >> 3) % 4][0], 0.38, { v: 0.35, w: 'sawtooth', s: mus }); if (i % 4 === 2) ton(A[(pas >> 3) % 4][2] * 2, 0.5, { v: 0.12, w: 'triangle', s: mus }); }
  else { const a = A[pas % 4]; a.forEach((f, i) => { ton(f, 5.2, { v: 0.16, m: 1.6, s: mus, w: i ? 'sine' : 'triangle' }); ton(f * 1.004, 5.2, { v: 0.1, m: 1.8, s: mus }); }); for (let i = 0; i < 2; i++) if (Math.random() < 0.7) ton(a[Math.floor(Math.random() * 3)] * (Math.random() < 0.4 ? 4 : 2), 2.4, { v: 0.1, a: 0.6 + Math.random() * 2.4, s: mus, w: 'triangle' }); }
  pas++;
}
