// Instruments intégrés : synthétisés au tempo, dans la tonalité et sur les accords détectés du morceau.
import { SR } from './audio.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const BOUCLES = [
  { id: 'kick4', nom: 'Grosse caisse droite', famille: 'Batterie', info: 'Un coup par temps, pour pousser le morceau' },
  { id: 'beat80', nom: 'Batterie années 80', famille: 'Batterie', info: 'Caisse, claire à réverbe coupée, charleys' },
  { id: 'demi', nom: 'Demi-tempo', famille: 'Batterie', info: 'Lourd et espacé, claire sur le 3' },
  { id: 'charleys', nom: 'Charleys en doubles', famille: 'Batterie', info: 'Ajoute du mouvement sans toucher au grave' },
  { id: 'basse8', nom: 'Basse en croches', famille: 'Basse', info: 'Pulsation synthwave sur la fondamentale' },
  { id: 'basseoct', nom: 'Basse octaves', famille: 'Basse', info: 'Alterne grave et octave, plus dansant' },
  { id: 'nappe', nom: 'Nappe sombre', famille: 'Claviers', info: 'Accords tenus, filtre qui respire' },
  { id: 'arpege', nom: 'Arpège', famille: 'Claviers', info: 'Doubles croches sur les notes de l’accord' },
  { id: 'theme', nom: 'Mélodie de synthé', famille: 'Claviers', info: 'Ligne simple qui suit les accords' },
  { id: 'choeur', nom: 'Chœur lointain', famille: 'Claviers', info: 'Voyelles synthétiques très réverbérées' },
  { id: 'montee', nom: 'Montée', famille: 'Transitions', info: 'Souffle qui grandit jusqu’à la fin de la sélection' },
  { id: 'impact', nom: 'Impact', famille: 'Transitions', info: 'Coup grave au début de la sélection' },
];
export async function genererBoucle(id, { bpm, accords, ton, duree }) {
  const ctx = new OfflineAudioContext(2, Math.ceil((duree + 0.02) * SR), SR), out = ctx.createGain(), T = 60 / bpm, N = Math.ceil(duree / T - 1e-6);
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 4; lim.attack.value = 0.003; lim.release.value = 0.1; out.gain.value = 0.85; out.connect(lim).connect(ctx.destination);
  let g = 987654; const alea = () => { g = (g * 1103515245 + 12345) & 0x7fffffff; return g / 0x3fffffff - 1; };
  const bruit = ctx.createBuffer(1, SR * 2, SR); { const x = bruit.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = alea(); }
  const salle = ctx.createBuffer(2, SR * 2.5, SR); for (let c = 0; c < 2; c++) { const x = salle.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = alea() * Math.exp(-i / SR * 2.4) * 0.5; }
  const env = (t, a, d, v, dest = out, courbe = 0.0008) => { const e = ctx.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(Math.max(1e-5, v * courbe), t + a + d); e.connect(dest); return e; };
  const filtre = (type, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const souffle = (t, dur, f, e) => { const s = ctx.createBufferSource(); s.buffer = bruit; s.loop = true; s.loopEnd = 2; s.connect(f).connect(e); s.start(t, Math.abs(alea())); s.stop(t + dur); };
  const osc = (type, f, t, dur, dest, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dest); o.start(t); o.stop(Math.min(t + dur, duree + 0.02)); return o; };
  const kick = (t, v = 0.95) => { if (t >= duree) return; const e = env(t, 0.001, 0.34, v), o = osc('sine', 48, t, 0.4, e); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.075); souffle(t, 0.02, filtre('highpass', 2500), env(t, 0.0005, 0.012, 0.22 * v)); };
  const claire = (t, v = 0.7) => { if (t >= duree) return; souffle(t, 0.3, filtre('bandpass', 2300, 0.5), env(t, 0.001, 0.2, v)); const e = env(t, 0.001, 0.11, v * 0.6), o = osc('triangle', 185, t, 0.2, e); o.frequency.exponentialRampToValueAtTime(150, t + 0.1); const p = ctx.createGain(); p.gain.setValueAtTime(v * 0.3, t); p.gain.setValueAtTime(v * 0.3, t + 0.17); p.gain.linearRampToValueAtTime(0, t + 0.21); p.connect(out); souffle(t + 0.008, 0.22, filtre('bandpass', 3400, 0.4), p); };
  const charley = (t, v = 0.2, d = 0.04) => { if (t < duree) souffle(t, d + 0.02, filtre('highpass', 8200), env(t, 0.0008, d, v)); };
  const accord = (b) => accords[Math.min(accords.length - 1, Math.floor(b / 4 + 1e-6))] || { r: ton?.tonique ?? 9, min: ton?.mineur ?? true };
  const notes = (a, bas) => [0, a.min ? 3 : 4, 7].map((i) => { let m = a.r + i; while (m < bas) m += 12; return m; }).sort((x, y) => x - y);
  if (id === 'kick4') for (let b = 0; b < N; b++) kick(b * T);
  if (id === 'beat80') for (let b = 0; b < N; b++) { if (b % 4 === 0 || b % 4 === 2) kick(b * T); if (b % 8 === 5) kick((b + 0.5) * T, 0.7); if (b % 2) claire(b * T); for (const k of [0, 0.5]) charley((b + k) * T, k ? 0.2 : 0.12); }
  if (id === 'demi') for (let b = 0; b < N; b++) { if (b % 4 === 0) kick(b * T); if (b % 8 === 3) kick((b + 0.5) * T, 0.75); if (b % 4 === 2) claire(b * T, 0.85); charley((b + 0.5) * T, 0.14, 0.09); }
  if (id === 'charleys') for (let i = 0; i < N * 4; i++) charley(i * T / 4, [0.2, 0.08, 0.15, 0.09][i % 4], i % 8 === 6 ? 0.16 : 0.035);
  if (id === 'basse8' || id === 'basseoct') for (let i = 0; i < N * 2; i++) {
    const t = i * T / 2, a = accord(i / 2); if (t >= duree) break; let m = a.r + 24; if (m > 33) m -= 12; if (m < 28) m += 12; if (id === 'basseoct' && i % 2) m += 12;
    const e = env(t, 0.004, T / 2 * 0.95, 0.17, out, 0.12), f = filtre('lowpass', 240, 6), fi = ctx.createGain(); f.frequency.setValueAtTime(i % 4 ? 900 : 1500, t); f.frequency.exponentialRampToValueAtTime(190, t + T * 0.4); f.connect(e); osc('sawtooth', hz(m), t, T / 2, f, -5); osc('square', hz(m), t, T / 2, fi, 4); fi.gain.value = 0.5; fi.connect(f); osc('sine', hz(m), t, T / 2, e);
    e.gain.setValueAtTime(0.0204, t + T / 2 * 0.95); e.gain.linearRampToValueAtTime(0, t + T / 2);
  }
  const ambiance = (v) => { const c = ctx.createConvolver(), w = ctx.createGain(), d = ctx.createGain(); c.buffer = salle; w.gain.value = v; d.connect(out); d.connect(c).connect(w).connect(out); return d; };
  if (id === 'nappe' || id === 'choeur') {
    const s = ambiance(id === 'choeur' ? 0.5 : 0.22), ch = id === 'choeur';
    for (let b = 0; b < N; b += 4) { const t = b * T, d = Math.min(4 * T, duree - t), a = accord(b); for (const m of notes(a, ch ? 60 : 50).concat(ch ? [] : [a.r + 36 + (a.r > 7 ? 0 : 12)])) { const e = ctx.createGain(), V = ch ? 0.05 : 0.07; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(V, t + Math.min(0.5, d * 0.3)); e.gain.setValueAtTime(V, t + d - Math.min(0.15, d * 0.2)); e.gain.linearRampToValueAtTime(0, t + d + 0.015);
      if (ch) for (const [fr, q, v] of [[650, 6, 1], [1080, 8, 0.6], [2600, 10, 0.3]]) { const f = filtre('bandpass', fr, q), g2 = ctx.createGain(); g2.gain.value = v * 3; f.connect(g2).connect(e); for (const x of [-9, 8]) osc('sawtooth', hz(m), t, d + 0.02, f, x); }
      else { const f = filtre('lowpass', 500, 1.5); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1500, t + d / 2); f.frequency.linearRampToValueAtTime(420, t + d); f.connect(e); for (const x of [-8, 0, 9]) osc('sawtooth', hz(m), t, d + 0.02, f, x); }
      const p = ctx.createStereoPanner(); p.pan.value = ((m * 7) % 10 - 5) / 9; e.connect(p).connect(s); } }
  }
  if (id === 'arpege' || id === 'theme') {
    const s = ambiance(0.16), r = ctx.createDelay(2), fb = ctx.createGain(), w = ctx.createGain(); r.delayTime.value = Math.min(1.9, T * 0.75); fb.gain.value = 0.35; w.gain.value = 0.3; s.connect(r); r.connect(fb).connect(r); r.connect(w).connect(out);
    const note = (m, t, d, v, f0) => { if (t >= duree) return; const e = env(t, 0.004, d, v, s, 0.05), f = filtre('lowpass', f0, 3); f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(600, t + d); f.connect(e); osc('sawtooth', hz(m), t, d, f, -6); osc('square', hz(m), t, d, f, 6); e.gain.linearRampToValueAtTime(0, t + d + 0.01); };
    if (id === 'arpege') for (let i = 0; i < N * 4; i++) { const n = notes(accord(i / 4), 57), p = [n[0], n[1], n[2], n[0] + 12, n[2], n[1], n[0] + 12, n[2]]; note(p[i % 8], i * T / 4, T / 4 * 0.9, i % 4 ? 0.1 : 0.14, 2600); }
    else for (let b = 0; b < N; b += 4) { const n = notes(accord(b), 69), v = (b / 4) % 2; for (const [x, d, k] of v ? [[0, 1.5, 2], [1.5, 1, 1], [2.5, 1.4, 0]] : [[0, 1, 0], [1, 0.5, 1], [1.5, 2.2, 2]]) note(n[k], (b + x) * T, d * T, 0.17, 3400); }
  }
  if (id === 'montee') { const f = filtre('bandpass', 300, 1.2), e = ctx.createGain(); f.frequency.setValueAtTime(250, 0); f.frequency.exponentialRampToValueAtTime(7500, duree); e.gain.setValueAtTime(0.004, 0); e.gain.exponentialRampToValueAtTime(0.6, duree - 0.02); e.gain.linearRampToValueAtTime(0, duree); e.connect(out); souffle(0, duree, f, e); const e2 = ctx.createGain(); e2.gain.setValueAtTime(0.002, 0); e2.gain.exponentialRampToValueAtTime(0.09, duree - 0.02); e2.gain.linearRampToValueAtTime(0, duree); e2.connect(out); const o = osc('sawtooth', hz(45 + (ton?.tonique ?? 9) % 12), 0, duree, e2); o.frequency.exponentialRampToValueAtTime(hz(69 + (ton?.tonique ?? 9) % 12), duree); }
  if (id === 'impact') { const s = ambiance(0.9), e = env(0, 0.002, Math.min(1.8, duree * 0.9), 0.9, s), o = osc('sine', 40, 0, 2, e); o.frequency.setValueAtTime(130, 0); o.frequency.exponentialRampToValueAtTime(34, 0.4); souffle(0, 0.5, filtre('lowpass', 2800), env(0, 0.001, 0.4, 0.5, s)); }
  return ctx.startRendering();
}
