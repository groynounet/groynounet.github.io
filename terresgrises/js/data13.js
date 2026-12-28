// Version 6.2 : progression revue, objectifs par niveau et par chapitre
import { IT, EN, PL, Q } from './data.js';
import './data12.js';
const pose = (o, t) => { for (const k in t) Object.assign(o[k], t[k]); };
/** armes qui ne servaient à rien à leur niveau */
pose(IT, { lance: { dmg: 18, dur: 80 }, pistolet: { dur: 65 }, masse: { dmg: 68, dur: 150 }, fusil: { dmg: 96, dur: 55 }, arbalete: { dmg: 84, dur: 90 }, carabine: { dmg: 80, dur: 90 }, mitrail: { dur: 300 }, harpon: { dmg: 135, dur: 110 }, tromblon: { dmg: 150, dur: 90 }, lancegrenade: { dmg: 165, dur: 80 }, roquette: { dmg: 330, dur: 60 }, lanceflamme: { dmg: 19 }, canong: { dmg: 29 }, moyeu: { dmg: 170 }, verdict: { dmg: 92 }, faux: { dmg: 108 } });
/** boss : assez longs pour avoir le temps de les lire */
pose(EN, { gardien: { hp: 1700 }, brasier: { hp: 2700 }, matriarche: { hp: 3300 }, louve: { hp: 3700 }, contre: { hp: 3800 }, ancien: { hp: 5000 }, titan: { hp: 7200 }, demo: { hp: 5600 }, roicrabe: { hp: 7000 }, veilleur: { hp: 7400 }, rouille: { hp: 8200 }, magma: { hp: 8600 }, reine: { hp: 9200 }, brigadier: { hp: 5200 }, capitaine: { hp: 7400 }, commissaire: { hp: 11000 }, cheftr: { hp: 7600 }, serpentroi: { hp: 9900 }, incend: { hp: 9900 }, general: { hp: 11800 }, griffe: { hp: 10400 }, jarl: { hp: 11200 }, harponn: { hp: 11600 }, frimas: { hp: 12800 }, hiverr: { hp: 18000 }, controleur: { hp: 14500 }, funamb: { hp: 13600 }, directeur: { hp: 15200 }, architecte: { hp: 30000 } });
/** âge du butin : ce qu’une zone calme ne doit pas donner */
const AGE = { acier: 11, ressort: 12, plaque: 15, c4: 14, mcharg: 14, trousse: 5, composant: 6, cable: 8, batterie: 11, puce: 26, treuil: 15, engren: 15, transmission: 15, cocktail: 8 }, PLV = Object.fromEntries(PL.map((p) => [p.id, p.lv])), CAP = { bois: 7, carriere: 13, marais: 13, hameau: 15, b1: 15, infest: 17 }, MOINS = { acier: 'ferraille', ressort: 'clou', plaque: 'ferraille', c4: 'poudre', composant: 'ferraille', cable: 'corde', batterie: 'ferraille' };
export const sobre = (z, l) => { const c = CAP[z]; if (!c) return l; return l.map((o) => { if (!o) return o; const a = AGE[o.id] ?? (IT[o.id].slot ? PLV[o.id] || 0 : 0); if (a <= c || Math.random() < (a - c > 5 ? .04 : .14)) return o; const m = MOINS[o.id]; return m ? { id: m, n: Math.max(1, Math.round(o.n * .7)) } : IT[o.id].dmg ? { id: 'clou', n: 3 } : { id: 'tissu', n: 2 }; }); };
const LQ = [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 6, 7, 5, 4, 5, 8, 6, 5, 9, 10, 11, 12, 13, 12, 14, 16, 10, 13, 9, 11, 16, 17, 18, 12, 16, 17, 6, 6, 8, 8, 7, 20, 22, 13, 9, 10, 10, 9, 10, 12, 20, 22, 24, 25, 19, 23, 26, 26, 26, 27, 28, 29, 28, 29, 31, 31, 31, 34, 35, 16, 17, 28, 34, 32, 30, 33, 35, 36, 36, 36, 36, 37, 38, 39, 40, 12, 13, 15, 10, 14, 12, 16, 24, 9, 13, 15, 15, 38, 40, 41, 7, 11, 13, 17, 11, 11, 20, 9, 9, 12, 14, 16, 26, 39, 41, 41, 43, 44];
export const CHAP = ['Les débuts', 'Terres grises', 'Archipel', 'Grand Sud', 'Grand Nord', 'La cendre', 'Métropole', 'À côté'];
const dans = (i, ...r) => r.some(([a, b]) => i >= a && i <= b);
Q.forEach((q, i) => { q.l = LQ[i] || 20; q.ch = dans(i, [0, 19]) ? 0 : dans(i, [20, 20], [23, 30], [35, 37], [39, 40], [46, 46], [55, 58], [76, 77]) ? 1 : dans(i, [59, 67]) ? 2 : dans(i, [68, 73], [78, 78]) ? 3 : dans(i, [79, 89]) ? 4 : dans(i, [102, 104]) ? 5 : dans(i, [118, 122]) ? 6 : 7; });
/** objectifs que ton niveau a dépassés : on ne les affiche plus en jeu, ils restent dans le journal */
export const passe = (q, lv) => q.l < 30 && lv >= q.l + 7;
export function suivant(S) { let b = -1; Q.forEach((q, i) => { if (S.qf[i] || passe(q, S.lv)) return; if (b < 0 || q.l < Q[b].l || (q.l === Q[b].l && Q[b].ch === 7 && q.ch !== 7)) b = i; }); return b; }
/** 7.3 : les enchaînements frappent plus fort, les boss avancés tiennent un peu plus */
for (const k in EN) if (EN[k].boss && EN[k].hp >= 5000) EN[k].hp = Math.round(EN[k].hp * 1.1 / 100) * 100;
