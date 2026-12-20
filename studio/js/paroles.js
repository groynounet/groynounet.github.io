// Mise en lignes des mots transcrits et calage d'un texte collé.
import { uid } from './projet.js';
const norme = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const ligne = (mots, texte) => ({ id: uid(), t0: mots[0].t0, t1: mots.at(-1).t1, texte: texte ?? mots.map((m) => m.m).join(' ').replace(/ ([,.!?])/g, '$1'), mots, prises: [], active: null });
export function enLignes(mots) {
  const res = []; let c = [];
  mots.forEach((m, i) => { c.push(m); const s = mots[i + 1], trou = s ? s.t0 - m.t1 : 9; if (!s || trou > 0.55 || /[.!?]$/.test(m.m) || (c.length >= 6 && (trou > 0.22 || /,$/.test(m.m))) || c.length >= 12) { res.push(ligne(c)); c = []; } });
  return res;
}
const ressemblance = (a, b) => { if (a === b) return a ? 2 : 0; const n = a.length, m = b.length; if (!n || !m) return -1; let p = Array.from({ length: m + 1 }, (_, i) => i); for (let i = 1; i <= n; i++) { const q = [i]; for (let j = 1; j <= m; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } const r = 1 - p[m] / Math.max(n, m); return r > 0.55 ? r * 1.6 : -0.6; };
// Cale le vrai texte (celui de Suno) sur les instants entendus ; les mots non entendus sont interpolés.
export function calerTexte(texte, mots, fin) {
  const lg = texte.split('\n').map((l) => l.trim()).filter((l) => l && !/^\[.*\]$/.test(l)), T = []; lg.forEach((l, i) => l.split(/\s+/).forEach((m) => { if (norme(m)) T.push({ m, i, n: norme(m) }); }));
  if (!T.length) return []; const A = T.length, B = mots.length, N = mots.map((m) => norme(m.m)), S = Array.from({ length: A + 1 }, () => new Float32Array(B + 1));
  for (let i = 1; i <= A; i++) S[i][0] = -0.25 * i; for (let j = 1; j <= B; j++) S[0][j] = -0.25 * j; const score = Array.from({ length: A }, () => new Float32Array(B));
  for (let i = 1; i <= A; i++) for (let j = 1; j <= B; j++) { score[i - 1][j - 1] = ressemblance(T[i - 1].n, N[j - 1]); S[i][j] = Math.max(S[i - 1][j - 1] + score[i - 1][j - 1], S[i - 1][j] - 0.25, S[i][j - 1] - 0.25); }
  for (let i = A, j = B; i > 0 && j > 0;) { if (Math.abs(S[i][j] - (S[i - 1][j - 1] + score[i - 1][j - 1])) < 1e-4) { if (score[i - 1][j - 1] > 0) { T[i - 1].t0 = mots[j - 1].t0; T[i - 1].t1 = mots[j - 1].t1; } i--; j--; } else if (Math.abs(S[i][j] - (S[i - 1][j] - 0.25)) < 1e-4) i--; else j--; }
  for (let i = 0; i < A; i++) if (T[i].t0 === undefined) { let k = i; while (k < A && T[k].t0 === undefined) k++; const a = i ? T[i - 1].t1 : Math.max(0, (T[k]?.t0 ?? 1) - 0.35 * (k - i)), b = k < A ? T[k].t0 : Math.min(fin, a + 0.4 * (k - i)), p = Math.max(0.04, (b - a) / (k - i)); for (let z = i; z < k; z++) { T[z].t0 = a + (z - i) * p; T[z].t1 = T[z].t0 + p; } i = k - 1; }
  return lg.map((l, i) => { const m = T.filter((x) => x.i === i).map(({ m, t0, t1 }) => ({ m, t0, t1 })); return m.length ? ligne(m, l) : null; }).filter(Boolean);
}
// Part des mots voulus retrouvés dans l'ordre (0 à 1)
export function partComprise(texte, mots) {
  const t = texte.split(/[\s'’-]+/).map(norme).filter(Boolean), m = mots.flatMap((x) => x.m.split(/[\s'’-]+/)).map(norme).filter(Boolean); if (!t.length) return 0;
  let p = new Float32Array(m.length + 1); for (const a of t) { const q = new Float32Array(m.length + 1); m.forEach((b, j) => { q[j + 1] = Math.max(q[j], p[j + 1], p[j] + (ressemblance(a, b) > 0 ? 1 : 0)); }); p = q; } return p[m.length] / t.length;
}
// Le modèle place parfois un mot dans un silence : on le ramène sur la voix réellement entendue.
export function recalerSurVoix(mots, zones) {
  if (!zones.length) return mots; const z = zones.reduce((r, v) => { const d = r.at(-1); if (d && v.t0 - d.t1 < 0.12) d.t1 = v.t1; else r.push({ ...v }); return r; }, []); let mini = 0;
  const r = mots.map((m) => {
    let { t0, t1 } = m; const ici = z.find((v) => t0 >= v.t0 - 0.12 && t0 < v.t1 - 0.04);
    if (!ici) { const s = z.find((v) => v.t0 > t0); if (s && s.t0 < Math.max(t1 + 0.4, t0 + 2.5)) t0 = s.t0; }
    const la = z.find((v) => t0 >= v.t0 - 0.12 && t0 < v.t1); if (la && t1 > la.t1 + 0.1 && t1 - la.t1 > 0.25) t1 = la.t1; if (t1 < t0 + 0.06) t1 = t0 + 0.12;
    t0 = Math.max(t0, mini); t1 = Math.max(t1, t0 + 0.06); mini = t0; return { ...m, t0, t1 };
  });
  // « je », « la », « et »… isolés avant un silence appartiennent à la phrase qui suit
  for (let i = r.length - 2; i >= 0; i--) { const m = r[i], s = r[i + 1]; if (norme(m.m).length <= 3 && !/[,.!?]$/.test(m.m) && s.t0 - m.t1 > 0.45) { const v = z.find((q) => s.t0 >= q.t0 && s.t0 <= q.t1 + 0.1); m.t1 = s.t0; m.t0 = Math.max(s.t0 - 0.22, v && v.t0 < s.t0 - 0.05 ? v.t0 : 0); } }
  return r;
}
