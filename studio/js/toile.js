// La frise : règle, paroles, pistes et formes d'onde, dessinées sur une seule toile.
import { finClip, finProjet, aimanter, EPS } from './projet.js';
import { audible, couleur } from './audio.js';
import { mmss } from './ui.js';
export const REGLE = 34, PAROLES = 30, HAUT = REGLE + PAROLES, H = 88, TITRE = 17;
const POLICE = 'Archivo, system-ui, sans-serif';
const cretes = new WeakMap();
function cretesDe(b) {
  let c = cretes.get(b); if (c) return c; const pas = 256, n = Math.ceil(b.length / pas), m = new Float32Array(n), L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L;
  for (let i = 0; i < n; i++) { let x = 0; const f = Math.min(b.length, (i + 1) * pas); for (let k = i * pas; k < f; k += 2) { const a = Math.abs(L[k]), d = Math.abs(R[k]); if (a > x) x = a; if (d > x) x = d; } m[i] = x; }
  const n2 = [m]; while (n2.at(-1).length > 64) { const p = n2.at(-1), q = new Float32Array(Math.ceil(p.length / 2)); for (let i = 0; i < q.length; i++) q[i] = Math.max(p[2 * i], p[2 * i + 1] || 0); n2.push(q); }
  let max = 0; for (const v of m) if (v > max) max = v; c = { niv: n2, pas, sr: b.sampleRate, max: Math.max(max, 0.05) }; cretes.set(b, c); return c;
}
export class Toile {
  constructor(S) {
    this.S = S; this.cv = document.querySelector('#toile'); this.df = document.querySelector('#defil'); this.pps = 12; this.sel = null; this.piste = null; this.clip = null; this.aimant = true;
    new ResizeObserver(() => this.tailler()).observe(this.df);
    this.df.addEventListener('scroll', () => { document.querySelector('#liste-tetes').style.transform = `translateY(${-this.df.scrollTop}px)`; this.dessiner(); });
    this.df.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); this.zoomer(Math.exp(-e.deltaY * 0.0025), e.clientX - this.df.getBoundingClientRect().left); } else if (!e.shiftKey && this.df.scrollHeight <= this.df.clientHeight + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); this.df.scrollLeft += e.deltaY; } }, { passive: false });
    this.ecouterDepot(); this.cv.addEventListener('pointerdown', (e) => this.presser(e)); this.cv.addEventListener('pointermove', (e) => this.survoler(e));
  }
  ecouterDepot() {
    const ici = (e) => this.P && e.dataTransfer?.types.includes('text/x-son'), caler = (e) => { const x = e.clientX - this.cv.getBoundingClientRect().left, m = 240 / this.P.bpm; return Math.max(0, this.P.decalage + Math.round((this.quand(x) - this.P.decalage) / m) * m); };
    this.df.addEventListener('dragover', (e) => { if (!ici(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; this.depot = [caler(e), this.duree || 2]; this.dessiner(); });
    this.df.addEventListener('dragleave', () => { this.depot = null; this.dessiner(); }); this.df.addEventListener('drop', (e) => { if (!ici(e)) return; e.preventDefault(); const t = caler(e); this.depot = null; this.surDepot?.(e.dataTransfer.getData('text/x-son'), t); });
  }
  get P() { return this.S.P; }
  tailler() { const r = devicePixelRatio || 1, w = this.df.clientWidth, h = this.df.clientHeight; this.w = w; this.h = h; this.cv.width = w * r; this.cv.height = h * r; this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.etendre(); this.dessiner(); }
  etendre() { if (!this.P) return; const e = document.querySelector('#etendue'); e.style.width = Math.max(this.w, (finProjet(this.P) + 12) * this.pps) + 'px'; e.style.height = Math.max(this.h, HAUT + this.P.pistes.length * H + 40) + 'px'; }
  zoomer(k, x = this.w / 2) { const t = (this.df.scrollLeft + x) / this.pps; this.pps = Math.min(600, Math.max(1.5, this.pps * k)); this.etendre(); this.df.scrollLeft = t * this.pps - x; this.dessiner(); }
  toutVoir() { const f = finProjet(this.P) || 16 * 240 / this.P.bpm; this.pps = Math.max(1.5, (this.w - 30) / f); this.etendre(); this.df.scrollLeft = 0; this.dessiner(); }
  montrer(t) { const x = t * this.pps - this.df.scrollLeft; if (x < 20 || x > this.w - 60) this.df.scrollLeft = Math.max(0, t * this.pps - this.w * 0.2); }
  suivre(t) { const x = t * this.pps - this.df.scrollLeft; if (x > this.w * 0.92 || x < 0) this.df.scrollLeft = t * this.pps - this.w * 0.08; }
  quand(x) { return (x + this.df.scrollLeft) / this.pps; }
  caler(t, e) { return this.aimant && !e?.altKey ? aimanter(this.P, t, this.pps > 90 ? 16 : this.pps > 30 ? 8 : 4) : Math.max(0, t); }
  ou(e) {
    const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = this.quand(x);
    if (y < REGLE) return { zone: 'regle', t }; if (y < HAUT) return { zone: 'paroles', t, ligne: this.P.paroles.find((l) => t >= l.t0 - 0.05 && t <= l.t1 + 0.05) };
    const yy = y - HAUT + this.df.scrollTop, i = Math.floor(yy / H), p = this.P.pistes[i]; if (!p) return { zone: 'vide', t };
    const c = [...p.clips].reverse().find((c) => t >= c.debut - 4 / this.pps && t <= finClip(c) + 4 / this.pps), dy = yy - i * H; let bord = null;
    if (c && c.duree * this.pps > 24) { if (Math.abs(t - c.debut) * this.pps < 6) bord = 'g'; else if (Math.abs(finClip(c) - t) * this.pps < 6) bord = 'd'; }
    return { zone: 'piste', t, p, c, bord, titre: c && dy < TITRE };
  }
  survoler(e) { if (this.geste || !this.P) return; const o = this.ou(e); this.cv.style.cursor = o.bord ? 'ew-resize' : o.titre ? 'grab' : o.zone === 'piste' || o.zone === 'regle' ? 'text' : o.ligne ? 'pointer' : 'default'; }
  presser(e) {
    if (e.button || !this.P) return; this.cv.focus({ preventScroll: true }); const o = this.ou(e), S = this.S;
    if (o.zone === 'paroles') { if (o.ligne) S.choisirLigne(o.ligne.id, true); else S.aller(o.t); return; }
    if (o.p) S.choisirPiste(o.p.id, o.c?.id);
    this.cv.setPointerCapture(e.pointerId); const x0 = e.clientX, t0 = o.t; let bouge = false, avant = null;
    const type = o.c && o.bord ? 'bord' : o.c && o.titre ? 'deplacer' : 'selection', src0 = o.c && { ...o.c }; this.geste = type;
    const aller = (ev) => {
      if (!bouge && Math.abs(ev.clientX - x0) < 4) return; bouge = true; const t = this.quand(ev.clientX - this.cv.getBoundingClientRect().left);
      if (type === 'selection') { const a = this.caler(Math.min(t0, t), ev), b = this.caler(Math.max(t0, t), ev); this.sel = b - a > 0.01 ? [a, b] : null; S.surSelection(); }
      else {
        avant ??= S.photo(); const c = S.P.pistes.flatMap((p) => p.clips).find((c) => c.id === src0.id); if (!c) return;
        if (type === 'deplacer') c.debut = this.caler(Math.max(0, src0.debut + t - t0), ev);
        else { const L = S.longueur(c.src); if (o.bord === 'g') { const n = Math.min(finClip(src0) - 0.05, Math.max(src0.debut - src0.dans, 0, this.caler(t, ev))); c.debut = n; c.dans = src0.dans + n - src0.debut; c.duree = finClip(src0) - n; } else c.duree = Math.min(L - src0.dans, Math.max(0.05, this.caler(t, ev) - src0.debut)); c.fi = Math.max(0.006, Math.min(c.fi, c.duree / 2)); c.fo = Math.max(0.006, Math.min(c.fo, c.duree / 2)); }
      }
      this.etendre(); this.dessiner();
    };
    const lacher = () => { this.cv.removeEventListener('pointermove', aller); this.cv.removeEventListener('pointerup', lacher); this.cv.removeEventListener('pointercancel', lacher); this.geste = null; if (avant) S.valider(avant, type === 'bord' ? 'Bord du clip' : 'Déplacement'); else if (!bouge) { this.sel = null; S.surSelection(); S.aller(o.zone === 'regle' ? this.caler(t0, e) : t0); } this.dessiner(); };
    this.cv.addEventListener('pointermove', aller); this.cv.addEventListener('pointerup', lacher); this.cv.addEventListener('pointercancel', lacher);
  }
  dessiner() { if (!this.pret) { this.pret = true; requestAnimationFrame(() => { this.pret = false; this.peindre(); }); } }
  peindre() {
    const P = this.P; if (!P || !this.w) return; const g = this.cv.getContext('2d'), r = devicePixelRatio || 1, { w, h, pps } = this, x0 = this.df.scrollLeft, y0 = this.df.scrollTop, X = (t) => t * pps - x0;
    g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#0e1316'; g.fillRect(0, 0, w, h); const a = x0 / pps, b = (x0 + w) / pps, temps = 60 / P.bpm, mes = 4 * temps;
    // Pistes
    g.save(); g.beginPath(); g.rect(0, HAUT, w, h); g.clip();
    P.pistes.forEach((p, i) => { const y = HAUT + i * H - y0; if (y > h || y + H < HAUT) return; if (p.id === this.piste) { g.fillStyle = '#131a1e'; g.fillRect(0, y, w, H); } g.fillStyle = '#222c32'; g.fillRect(0, y + H - 1, w, 1); });
    const pasM = [1, 2, 4, 8, 16, 32].find((k) => k * mes * pps > 46) || 64;
    for (let k = Math.max(0, Math.floor((a - P.decalage) / temps)); ; k++) { const t = P.decalage + k * temps; if (t > b) break; const m = k % 4 === 0; if (!m && temps * pps < 13) continue; if (m && (k / 4) % pasM && mes * pps < 9) continue; g.fillStyle = m ? '#222d33' : '#171f24'; g.fillRect(Math.round(X(t)), HAUT, 1, h); }
    P.pistes.forEach((p, i) => { const y = HAUT + i * H - y0; if (y > h || y + H < HAUT) return; const col = couleur(p), on = audible(P, p); for (const c of p.clips) { const x = X(c.debut), l = c.duree * pps; if (x > w || x + l < 0) continue; this.clipVu(g, c, p, x, y + 3, l, H - 7, col, on, w); } });
    if (this.sel) { const p = P.pistes.findIndex((q) => q.id === this.piste), [s, f] = this.sel; g.fillStyle = 'rgba(255,157,77,.07)'; g.fillRect(X(s), HAUT, (f - s) * pps, h); if (p >= 0) { g.fillStyle = 'rgba(255,183,120,.2)'; g.fillRect(X(s), HAUT + p * H - y0, (f - s) * pps, H - 1); } }
    if (!P.pistes.length) { g.fillStyle = '#9aa7ad'; g.font = `600 17px ${POLICE}`; g.fillText('Page vierge', 18, HAUT + 46); g.font = `400 14px ${POLICE}`; g.fillText('Choisis un son dans le panneau, écoute-le, puis ajoute-le ici.', 18, HAUT + 70); }
    if (this.depot) { const [d, l] = this.depot, i = P.pistes.length; g.fillStyle = 'rgba(255,157,77,.28)'; g.beginPath(); g.roundRect(X(d), HAUT + i * H - y0 + 3, Math.max(6, l * pps), H - 7, 4); g.fill(); g.fillStyle = '#ff9d4d'; g.fillRect(X(d), HAUT, 2, h); }
    g.restore();
    // Règle
    g.fillStyle = '#141b1f'; g.fillRect(0, 0, w, HAUT); g.textBaseline = 'alphabetic';
    for (let m = Math.max(0, Math.floor((a - P.decalage) / mes / pasM) * pasM); ; m += pasM) { const t = P.decalage + m * mes; if (t > b) break; const x = Math.round(X(t)); g.fillStyle = '#3b4a53'; g.fillRect(x, 8, 1, REGLE - 8); g.fillStyle = '#ebe7dc'; g.font = `600 12px ${POLICE}`; g.fillText(m + 1, x + 5, 18); if (pasM * mes * pps > 70) { g.fillStyle = '#7f8c92'; g.font = `400 11px ${POLICE}`; g.fillText(mmss(t / P.vitesse, 0), x + 5, 30); } }
    g.fillStyle = '#2a363d'; g.fillRect(0, REGLE - 1, w, 1); g.fillRect(0, HAUT - 1, w, 1);
    // Paroles
    g.font = `400 12.5px ${POLICE}`;
    if (!P.paroles.length && !P.vierge) { g.fillStyle = '#66747b'; g.fillText('Les paroles s’afficheront ici : onglet Paroles.', 10, REGLE + 19); }
    for (const l of P.paroles) { const x = X(l.t0), lg = Math.max(3, (l.t1 - l.t0) * pps); if (x > w || x + lg < 0) continue; const ici = l.id === this.S.ligne; g.fillStyle = ici ? '#4a3420' : l.active ? '#33291f' : '#222d33'; g.beginPath(); g.roundRect(x, REGLE + 4, lg, PAROLES - 9, 3); g.fill(); if (lg > 22) { g.save(); g.beginPath(); g.rect(x + 2, REGLE, lg - 4, PAROLES); g.clip(); g.fillStyle = ici || l.active ? '#ffb778' : '#d3d0c6'; g.fillText(l.active && l.nouveau ? l.nouveau : l.texte, Math.max(x, 0) + 6, REGLE + 19); g.restore(); } }
    if (this.sel) { const [s, f] = this.sel; g.fillStyle = this.S.enBoucle ? '#ff9d4d' : '#8a6038'; g.fillRect(X(s), 0, (f - s) * pps, 4); }
    const t = this.S.temps(), x = Math.round(X(t)); if (x >= -1 && x < w) { g.fillStyle = '#ff9d4d'; g.fillRect(x, 0, 1.5, h); g.beginPath(); g.moveTo(x - 5, 0); g.lineTo(x + 6.5, 0); g.lineTo(x + 0.75, 8); g.fill(); }
  }
  clipVu(g, c, p, x, y, l, h, col, on, w) {
    const xa = Math.max(0, x), xb = Math.min(w, x + l); g.save(); g.globalAlpha = on ? 1 : 0.34; g.beginPath(); g.roundRect(x, y, Math.max(2, l - 1), h, 4); g.clip();
    g.fillStyle = col; g.globalAlpha *= 0.13; g.fillRect(xa, y, xb - xa, h); g.globalAlpha = (on ? 1 : 0.34) * (c.id === this.clip ? 0.62 : 0.34); g.fillRect(xa, y, xb - xa, TITRE - 3); g.globalAlpha = on ? 1 : 0.34;
    const b = this.S.brut(c.src);
    if (b) { const k = cretesDe(b), s = k.sr / k.pas / this.pps, n = Math.max(0, Math.min(k.niv.length - 1, Math.floor(Math.log2(Math.max(1, s))))), t = k.niv[n], e = s / 2 ** n, o0 = (c.dans * k.sr / k.pas) / 2 ** n, mi = y + TITRE + (h - TITRE) / 2, A = (h - TITRE) / 2 - 2, G = 10 ** (c.gain / 20) / Math.max(k.max, 0.35);
      g.fillStyle = col; g.beginPath(); for (let q = Math.floor(xa); q < xb; q++) { const i0 = Math.floor(o0 + (q - x) * e), i1 = Math.max(i0 + 1, Math.floor(o0 + (q + 1 - x) * e)); let v = 0; for (let i = i0; i < i1; i++) if (t[i] > v) v = t[i]; const z = Math.max(0.5, Math.min(1, v * G) * A); g.rect(q, mi - z, 1, 2 * z); } g.fill(); }
    for (const [f, d] of [[c.fi, 0], [c.fo, 1]]) if (f * this.pps > 3) { g.fillStyle = '#0e1316'; g.globalAlpha = 0.65; g.beginPath(); const z = f * this.pps; if (d) { g.moveTo(x + l - z, y + TITRE); g.lineTo(x + l, y + TITRE); g.lineTo(x + l, y + h); } else { g.moveTo(x + z, y + TITRE); g.lineTo(x, y + TITRE); g.lineTo(x, y + h); } g.fill(); }
    g.globalAlpha = on ? 1 : 0.5; if (l > 44) { g.fillStyle = '#f4f0e6'; g.font = `500 11px ${POLICE}`; g.fillText(c.nom || p.nom, Math.max(x, 0) + 6, y + 11); } g.restore();
  }
}
