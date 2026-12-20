// Modèle du projet et opérations de montage. Les sons sont immuables : seul ce petit objet change,
// ce qui rend l'annulation et les versions instantanées et protège toujours l'original.
let n = 0;
export const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
export const TYPES = {
  voix: { nom: 'Voix', couleur: '#ff9d4d' }, batterie: { nom: 'Batterie', couleur: '#7fb2c9' },
  basse: { nom: 'Basse', couleur: '#c65f4a' }, instruments: { nom: 'Instruments', couleur: '#b9a7d6' },
  guitare: { nom: 'Guitare', couleur: '#8fb573' }, piano: { nom: 'Piano', couleur: '#e3cf8a' },
  ajout: { nom: 'Ajout', couleur: '#d98aa6' }, mix: { nom: 'Morceau', couleur: '#b4bcc2' },
};
export const FX0 = { grave: 0, medium: 0, aigu: 0, comp: 0, echo: 0, reverb: 0, double: 0, robot: 0, coupe: 0 };
export const EPS = 1e-4, FONDU = 0.006;

export const nouvellePiste = (type, nom) => ({ id: uid(), type, nom: nom || TYPES[type].nom, vol: 0, pan: 0, muet: false, solo: false, fx: { ...FX0 }, clips: [] });
export const nouveauClip = (src, debut, dans, duree, plus = {}) => ({ id: uid(), src, debut, dans, duree, gain: 0, fi: 0, fo: 0, ...plus });
export const finClip = (c) => c.debut + c.duree;
export const finProjet = (p) => Math.max(0, ...p.pistes.flatMap((t) => t.clips.map(finClip)));
export const mesure = (p) => 240 / p.bpm;
export const aimanter = (p, t, div = 4) => { const g = 240 / p.bpm / div; return Math.max(0, p.decalage + Math.round((t - p.decalage) / g) * g); };

// Coupe un clip en t ; les deux moitiés restent contiguës, donc sans trou ni clic.
function couperClip(c, t) {
  const a = { ...c, duree: t - c.debut, fo: 0 }, b = { ...c, id: uid(), debut: t, dans: c.dans + (t - c.debut), duree: finClip(c) - t, fi: 0 };
  a.fi = Math.min(a.fi, a.duree); b.fo = Math.min(b.fo, b.duree);
  return [a, b];
}
export function couperPiste(p, t) { p.clips = p.clips.flatMap((c) => t > c.debut + EPS && t < finClip(c) - EPS ? couperClip(c, t) : [c]); }
export function extraire(p, a, b) { couperPiste(p, a); couperPiste(p, b); const d = p.clips.filter((c) => c.debut >= a - EPS && finClip(c) <= b + EPS); p.clips = p.clips.filter((c) => !d.includes(c)); return d; }

// Adoucit les bords d'une zone : la reprise se fait en fondu croisé de quelques millisecondes.
export function souder(p, t, f = FONDU) {
  const g = p.clips.find((c) => Math.abs(finClip(c) - t) < EPS), d = p.clips.find((c) => Math.abs(c.debut - t) < EPS);
  if (g && d && g.src === d.src && Math.abs(g.dans + g.duree - d.dans) < EPS) return;
  if (g) { if (d) { g.duree += f; g.fo = Math.max(g.fo, 2 * f); } else g.fo = Math.max(g.fo, f); }
  if (d) { if (g && d.dans > f && d.debut > f) { d.debut -= f; d.dans -= f; d.duree += f; d.fi = Math.max(d.fi, 2 * f); } else d.fi = Math.max(d.fi, f); }
}
// Une phrase à cheval sur un bord suit le côté où se trouve son milieu
const milieu = (l) => (l.t0 + l.t1) / 2;
const decalerParoles = (p, t, d) => { for (const l of p.paroles) if (milieu(l) >= t) { l.t0 += d; l.t1 += d; l.mots = l.mots?.map((m) => ({ ...m, t0: m.t0 + d, t1: m.t1 + d })); } };

// Répète [a,b] n fois juste après b, sur toutes les pistes ; filtre(piste, i) peut taire une piste dans une répétition.
export function repeter(p, a, b, fois, filtre = () => true) {
  const d = b - a, lignes = p.paroles.filter((l) => milieu(l) >= a && milieu(l) < b);
  for (const t of p.pistes) {
    couperPiste(t, a); couperPiste(t, b);
    const motif = t.clips.filter((c) => c.debut >= a - EPS && finClip(c) <= b + EPS), suite = t.clips.filter((c) => c.debut >= b - EPS);
    for (const c of suite) c.debut += fois * d;
    for (let i = 1; i <= fois; i++) if (filtre(t, i)) t.clips.push(...motif.map((c) => ({ ...c, id: uid(), debut: c.debut + i * d })));
    for (let i = fois + 1; i >= 1; i--) souder(t, a + i * d);
  }
  decalerParoles(p, b, fois * d);
  for (let i = 1; i <= fois; i++) p.paroles.push(...lignes.map((l) => ({ ...l, id: uid(), prises: [], active: null, t0: l.t0 + i * d, t1: l.t1 + i * d, mots: l.mots?.map((m) => ({ ...m, t0: m.t0 + i * d, t1: m.t1 + i * d })) })));
  p.paroles.sort((x, y) => x.t0 - y.t0);
}
// Retire [a,b] de tout le morceau et referme le trou
export function retirer(p, a, b) {
  for (const t of p.pistes) { extraire(t, a, b); for (const c of t.clips) if (c.debut >= b - EPS) c.debut -= b - a; souder(t, a); }
  p.paroles = p.paroles.filter((l) => milieu(l) < a || milieu(l) >= b); decalerParoles(p, b, a - b);
}
// Remplace [a,b] d'une piste par un autre son (une prise de voix, par exemple)
export function poser(t, a, b, src, dans, plus = {}) {
  extraire(t, a, b); t.clips.push(nouveauClip(src, a, dans, b - a, plus)); souder(t, a, 0.02); souder(t, b, 0.02);
}

// Allonge l'introduction jusqu'à la durée voulue, par mesures entières
export function planIntro(p, voixDebut, cible) {
  const m = mesure(p), d0 = p.decalage, fin = Math.floor((voixDebut - d0 + 0.08) / m);
  if (fin < 1) return null;
  const actuel = d0 + fin * m, manque = cible - actuel; if (manque < m / 2) return { actuel, mesures: 0, fin };
  // Le plus long motif possible, quitte à s'écarter d'une mesure de la durée demandée : moins répétitif
  const n = manque / m, bloc = [8, 4, 2, 1].find((k) => k <= fin && Math.round(n / k) > 0 && Math.abs(Math.round(n / k) * k - n) <= 1.01) || 1, total = Math.round(n / bloc) * bloc;
  return { actuel, mesures: total, fin, a: d0 + (fin - bloc) * m, b: d0 + fin * m, fois: total / bloc, nouveau: actuel + total * m };
}
