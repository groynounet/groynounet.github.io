// Lecture et rendu : un même graphe sert à l'écoute et à l'export, donc on exporte ce qu'on entend.
import { TYPES, finProjet } from './projet.js';
export const SR = 44100;
const db = (v) => 10 ** (v / 20);
const impulsions = new WeakMap();
function reverb(ctx) {
  let b = impulsions.get(ctx);
  if (!b) {
    const n = Math.round(ctx.sampleRate * 2.6); b = ctx.createBuffer(2, n, ctx.sampleRate); let g = 1234567;
    const alea = () => { g = (g * 1103515245 + 12345) & 0x7fffffff; return g / 0x3fffffff - 1; };
    for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let lp = 0; const pre = Math.round(0.018 * ctx.sampleRate); for (let i = pre; i < n; i++) { const t = (i - pre) / ctx.sampleRate, a = 0.75 * Math.exp(-t * 1.6) + 0.06; lp += a * (alea() - lp); x[i] = lp * Math.exp(-t * 2.6); } }
    impulsions.set(ctx, b);
  }
  return b;
}
const saturer = (() => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.abs(i / 512 - 1); return c; })();

// Voix robot : vocodeur 16 bandes, l'accord suit la tonalité du morceau
function robot(ctx, t0, ton, semis) {
  const E = ctx.createGain(), S = ctx.createGain(), arret = []; S.gain.value = 3.4;
  const port = ctx.createGain(), base = 110 * 2 ** ((((ton?.tonique ?? 9) + 3 + semis) % 12 + 12) % 12 / 12 - (((ton?.tonique ?? 9) + 3) % 12 > 6 ? 1 : 0));
  for (const [i, g] of [[0, 0.34], [7, 0.22], [12, 0.26], [ton?.mineur === false ? 16 : 15, 0.14], [19, 0.1]]) for (const d of [-6, 6]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = base * 2 ** (i / 12); o.detune.value = d; const v = ctx.createGain(); v.gain.value = g; o.connect(v).connect(port); o.start(t0); arret.push(o);
  }
  for (let i = 0; i < 16; i++) {
    const f = 130 * (7200 / 130) ** (i / 15), q = 5.2, mk = () => { const x = ctx.createBiquadFilter(); x.type = 'bandpass'; x.frequency.value = f; x.Q.value = q; return x; };
    const a = mk(), a2 = mk(), red = ctx.createWaveShaper(); red.curve = saturer; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 28;
    const c = mk(), c2 = mk(), v = ctx.createGain(); v.gain.value = 0; const amp = ctx.createGain(); amp.gain.value = 7 + i * 1.1;
    E.connect(a).connect(a2).connect(red).connect(lp).connect(amp).connect(v.gain); port.connect(c).connect(c2).connect(v).connect(S);
  }
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5500; const s = ctx.createGain(); s.gain.value = 0.16; E.connect(hp).connect(s).connect(S);
  return { E, S, arret };
}

export function chaine(ctx, piste, p, dest, t0 = 0) {
  const fx = piste.fx, entree = ctx.createGain(), arret = []; let x = entree;
  const brancher = (n) => { x.connect(n); x = n; return n; };
  if (fx.coupe > 0) { const f = brancher(ctx.createBiquadFilter()); f.type = 'highpass'; f.frequency.value = 20 * (800 / 20) ** (fx.coupe / 100); }
  if (fx.grave) { const f = brancher(ctx.createBiquadFilter()); f.type = 'lowshelf'; f.frequency.value = 150; f.gain.value = fx.grave; }
  if (fx.medium) { const f = brancher(ctx.createBiquadFilter()); f.type = 'peaking'; f.frequency.value = 1500; f.Q.value = 0.8; f.gain.value = fx.medium; }
  if (fx.aigu) { const f = brancher(ctx.createBiquadFilter()); f.type = 'highshelf'; f.frequency.value = 6500; f.gain.value = fx.aigu; }
  if (fx.comp > 0) { const c = brancher(ctx.createDynamicsCompressor()), k = fx.comp / 100; c.threshold.value = -12 - 22 * k; c.ratio.value = 2 + 5 * k; c.knee.value = 10; c.attack.value = 0.006; c.release.value = 0.16; }
  if (fx.robot > 0) { const r = robot(ctx, t0, p.ton, p.semis), k = fx.robot / 100, sec = ctx.createGain(), mel = ctx.createGain(), hu = ctx.createGain(); sec.gain.value = Math.cos(k * Math.PI / 2); hu.gain.value = Math.sin(k * Math.PI / 2); x.connect(sec).connect(mel); x.connect(r.E); r.S.connect(hu).connect(mel); x = mel; arret.push(...r.arret); }
  if (fx.double > 0) {
    const mel = ctx.createGain(), k = fx.double / 100; x.connect(mel);
    [[0.019, -0.85, 0.31], [0.029, 0.85, 0.43]].forEach(([d, pan, f]) => { const r = ctx.createDelay(0.1), l = ctx.createOscillator(), prof = ctx.createGain(), g = ctx.createGain(), pa = ctx.createStereoPanner(); r.delayTime.value = d; l.frequency.value = f; prof.gain.value = 0.0022; l.connect(prof).connect(r.delayTime); l.start(t0); arret.push(l); g.gain.value = 0.75 * k; pa.pan.value = pan; x.connect(r).connect(g).connect(pa).connect(mel); });
    x = mel;
  }
  const pan = ctx.createStereoPanner(), vol = ctx.createGain(); pan.pan.value = piste.pan; x.connect(pan).connect(vol);
  if (fx.echo > 0) { const r = ctx.createDelay(2), fb = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); r.delayTime.value = Math.min(1.9, 45 / (p.bpm * p.vitesse)); fb.gain.value = 0.36; lp.type = 'lowpass'; lp.frequency.value = 3200; g.gain.value = 0.55 * fx.echo / 100; pan.connect(r); r.connect(lp).connect(fb).connect(r); lp.connect(g).connect(vol); }
  if (fx.reverb > 0) { const c = ctx.createConvolver(), g = ctx.createGain(); c.buffer = reverb(ctx); g.gain.value = 1.1 * (fx.reverb / 100) ** 1.3; pan.connect(c).connect(g).connect(vol); }
  vol.connect(dest);
  return { entree, vol, pan, arret };
}
export const audible = (p, t) => !t.muet && (!p.pistes.some((q) => q.solo) || t.solo);

// Place les clips d'une piste. Temps du projet divisé par la vitesse = temps réel.
function placer(ctx, t, p, son, entree, de, quand, jusqua = Infinity) {
  // Tout est aligné sur l'échantillon : deux moitiés d'un clip coupé se rejoignent exactement.
  const noeuds = [], v = p.vitesse, ech = (x) => Math.round(x * SR / v), o = ech(de);
  for (const c of t.clips) {
    const b = son(c.src, t.type); if (!b) continue;
    const a0 = Math.max(c.debut, de), f0 = Math.min(c.debut + c.duree, jusqua), i0 = ech(a0), i1 = ech(f0); if (i1 - i0 < 8) continue;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
    const q = (x) => quand + (ech(x) - o) / SR, G = db(c.gain), fin = c.debut + c.duree, niv = (x) => G * Math.min(c.fi > 0 ? Math.max(0, x - c.debut) / c.fi : 1, c.fo > 0 ? Math.max(0, fin - x) / c.fo : 1, 1);
    g.gain.setValueAtTime(niv(a0), q(a0));
    if (c.fi > 0 && c.debut + c.fi > a0) g.gain.linearRampToValueAtTime(G, q(c.debut + c.fi));
    if (c.fo > 0) { const z = Math.max(a0, fin - c.fo); g.gain.setValueAtTime(niv(z), q(z)); g.gain.linearRampToValueAtTime(0, q(fin)); }
    s.connect(g).connect(entree); s.start(q(a0), Math.max(0, i0 - ech(c.debut - c.dans)) / SR, (i1 - i0) / SR); noeuds.push(s);
  }
  return noeuds;
}

export class Lecteur {
  constructor(son) { this.son = son; this.joue = false; this.pos = 0; this.mix = new Map(); this.boucle = null; }
  ouvrir() {
    if (this.ctx) return;
    const c = this.ctx = new AudioContext({ sampleRate: SR, latencyHint: 'interactive' });
    this.maitre = c.createGain(); const l = c.createDynamicsCompressor(); l.threshold.value = -2; l.ratio.value = 20; l.knee.value = 0; l.attack.value = 0.001; l.release.value = 0.08;
    this.an = [c.createAnalyser(), c.createAnalyser()]; const sp = c.createChannelSplitter(2); this.an.forEach((a, i) => { a.fftSize = 1024; sp.connect(a, i); });
    this.maitre.connect(l); l.connect(c.destination); l.connect(sp);
  }
  temps() {
    if (!this.joue) return this.pos;
    const t = this.depart + Math.max(0, this.ctx.currentTime - this.t0) * this.p.vitesse, b = this.boucle;
    return b && this.depart < b[1] && t >= b[1] ? b[0] + (t - b[0]) % (b[1] - b[0]) : t;
  }
  async jouer(p, de = this.pos) {
    this.ouvrir(); await this.ctx.resume(); this.couper();
    this.p = p; const b = this.boucle; if (b && (de < b[0] - 0.01 || de >= b[1] - 0.02)) de = b[0];
    this.depart = de; this.t0 = Math.ceil((this.ctx.currentTime + 0.06) * SR) / SR; this.joue = true; this.sources = []; this.mix.clear(); this.sommes = this.ctx.createGain(); this.sommes.connect(this.maitre);
    for (const t of p.pistes) { const c = chaine(this.ctx, t, p, this.sommes, this.t0); c.vol.gain.value = audible(p, t) ? db(t.vol) : 0; c.an = this.ctx.createAnalyser(); c.an.fftSize = 512; c.vol.connect(c.an); this.mix.set(t.id, c); this.sources.push(...c.arret); }
    this.file = de; this.quand = this.t0; this.programmer(); this.minuteur = setInterval(() => this.programmer(), 250);
  }
  // Programme un passage complet, puis les tours de boucle un peu à l'avance
  programmer() {
    const b = this.boucle, fin = b ? b[1] : Infinity;
    while (this.file !== null && this.quand < this.ctx.currentTime + 1.2) {
      for (const t of this.p.pistes) this.sources.push(...placer(this.ctx, t, this.p, this.son, this.mix.get(t.id).entree, this.file, this.quand, fin));
      if (!b) { this.file = null; break; }
      this.quand += (fin - this.file) / this.p.vitesse; this.file = b[0];
    }
    if (!b && this.temps() > finProjet(this.p) + 2) { this.arreter(); this.pos = 0; this.surFin?.(); }
  }
  couper() { clearInterval(this.minuteur); if (this.sommes) { const s = this.sommes; s.gain.setTargetAtTime(0, this.ctx.currentTime, 0.008); setTimeout(() => s.disconnect(), 80); } for (const s of this.sources || []) { try { s.stop(this.ctx.currentTime + 0.06); } catch {} } this.sources = []; }
  arreter() { if (!this.joue) return; this.pos = this.temps(); this.joue = false; this.couper(); }
  aller(t) { t = Math.max(0, t); this.pos = t; if (this.joue) this.jouer(this.p, t); }
  relancer(p) { if (this.joue) this.jouer(p, this.temps()); }
  niveaux(p) { if (!this.joue) return; for (const t of p.pistes) { const c = this.mix.get(t.id); if (c) { c.vol.gain.setTargetAtTime(audible(p, t) ? db(t.vol) : 0, this.ctx.currentTime, 0.01); c.pan.pan.setTargetAtTime(t.pan, this.ctx.currentTime, 0.01); } } }
}

// Rendu hors ligne. options : pistes (filtre), de, a, queue
export async function rendre(p, son, { filtre = (t) => audible(p, t), de = 0, a = finProjet(p), queue = 0, sec = false } = {}) {
  const ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(((a - de) / p.vitesse + queue) * SR)), SR);
  for (const t of p.pistes) if (filtre(t)) { const q = sec ? { ...t, fx: {}, pan: 0, vol: 0 } : t, c = chaine(ctx, q, p, ctx.destination, 0); c.vol.gain.value = db(q.vol); placer(ctx, t, p, son, c.entree, de, 0, a); }
  return ctx.startRendering();
}

// Finition : gain vers la cible puis limiteur à anticipation (crête suréchantillonnée ×4 sous -1 dB)
export function finir(buf, mesurer, cible) {
  const c = [buf.getChannelData(0), buf.getChannelData(1)], avant = mesurer(c, buf.sampleRate); if (!isFinite(avant)) return { avant, apres: avant };
  let apres = avant;
  for (let tour = 0; tour < 3; tour++) { const d = cible - apres; if (Math.abs(d) < 0.2 || (tour && d < 0)) break; limiter(c, db(d), db(-1), buf.sampleRate); apres = mesurer(c, buf.sampleRate); }
  return { avant, apres };
}
export function limiter(c, gain, plafond, sr) {
  const n = c[0].length, W = Math.round(sr * 0.004), besoin = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let m = 0;
    for (const x of c) { const a = x[i - 1] || 0, b = x[i], d = x[i + 1] || 0, e = x[i + 2] || 0; m = Math.max(m, Math.abs(b)); for (const t of [0.25, 0.5, 0.75]) { const v = b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); if (Math.abs(v) > m) m = Math.abs(v); } }
    m *= gain * 1.02; besoin[i] = m > plafond ? plafond / m : 1;
  }
  // minimum glissant sur la fenêtre d'anticipation, relâchement doux, puis lissage
  const mini = new Float32Array(n), dq = new Int32Array(n); let h = 0, q = 0;
  for (let i = 0; i < n + W; i++) { if (i < n) { while (q > h && besoin[dq[q - 1]] >= besoin[i]) q--; dq[q++] = i; } const j = i - W; if (j >= 0) { while (dq[h] < j - W) h++; mini[j] = besoin[dq[h]]; } }
  const rel = Math.exp(-1 / (sr * 0.09)); let g = 1; for (let i = 0; i < n; i++) { g = mini[i] < g ? mini[i] : 1 - (1 - g) * rel; if (g > mini[i]) g = mini[i]; mini[i] = g; }
  let s = 0; const L = 2 * Math.floor(W / 2) + 1, m = L >> 1; for (let i = -m; i < m; i++) s += mini[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n; i++) { s += mini[Math.min(n - 1, i + m)]; const v = s / L * gain; s -= mini[Math.max(0, i - m)]; for (const x of c) x[i] = Math.max(-plafond, Math.min(plafond, x[i] * v)); }
}
export const couleur = (t) => t.couleur || TYPES[t.type].couleur;
