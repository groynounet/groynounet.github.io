// Version 4.2 à 4.4 : bases ennemies, Commissariat, habitants du Grand Sud
import { IT, PL, EN, ZO, LOOT, Q, TROC, PNJ } from './data.js';
import './data2.js';
const L = (...a) => a;
Object.assign(IT, {
  c4: { n: 'C4', st: 5, d: 'Fait sauter un mur ou une porte dans une base ennemie. Très bruyant.' },
  insigne: { n: 'Insigne', st: 50, d: 'Sur les agents du Commissariat. S’échange au casier des scellés.' },
  cartb: { n: 'Carte bleue', st: 2, d: 'Ouvre l’étage du Commissariat. Le Brigadier en porte une.' }, cartr: { n: 'Carte rouge', st: 2, d: 'Ouvre le dernier étage du Commissariat. Le Capitaine en porte une.' },
});
PL.push({ id: 'c4', c: 'Outils', need: { poudre: 15, composant: 3, charbon: 2, corde: 1 }, lv: 14, pt: 3 });
LOOT.mili.push(L('c4', .12, 1, 1)); LOOT.fort.push(L('c4', .35, 1, 2)); LOOT.armurerie?.push(L('c4', .4, 1, 2)); LOOT.sud2.push(L('c4', .15, 1, 1)); LOOT.pirate.push(L('c4', .15, 1, 1));
// ---------- bases ennemies : trois tailles, matière des murs, C4 par mur
export const BASE = [null,
  { n: 'Petite base', d: 'Palissades de bois. Un C4 par mur, ou la hachette.', w: 6, h: 5, l: 1, c4: 1, gardes: 3, tour: 0, noms: ['Le Campement', 'La Cabane aux Corbeaux', 'Chez Tonton'] },
  { n: 'Base fortifiée', d: 'Murs de pierre, gardes et tourelle. Un C4 par mur.', w: 9, h: 7, l: 2, c4: 1, gardes: 6, tour: 2, noms: ['La Bergerie', 'Le Relais', 'Fort Mouton'] },
  { n: 'Forteresse', d: 'Acier et barbelés, tourelles. Deux C4 par mur extérieur.', w: 11, h: 9, l: 4, c4: 2, gardes: 9, tour: 4, noms: ['L’Abattoir', 'La Citadelle', 'Le Dépôt 9'] }];
Object.assign(LOOT, {
  rb1: [L('planche', .8, 5, 12), L('lingot', .8, 3, 8), L('clou', .8, 6, 16), L('cuir', .6, 2, 6), L('tissu', .6, 3, 8), L('conserve', .6, 1, 4), L('composant', .4, 1, 4), L('machette', .15, 1, 1), L('gilet', .15, 1, 1), L('trousse', .3, 1, 1)],
  rb2: [L('acier', .8, 4, 10), L('composant', .8, 4, 10), L('poudre', .8, 6, 14), L('moteur', .15, 1, 1), L('batterie', .3, 1, 1), L('trousse', .6, 1, 3), L('carabine', .15, 1, 1), L('mitrail', .1, 1, 1), L('gilet3', .12, 1, 1), L('plaque', .5, 1, 3), L('mvisee', .12, 1, 1), L('c4', .2, 1, 1), L('cristal', .4, 1, 4)],
  rb3: [L('acier', .9, 8, 16), L('plaque', .8, 3, 7), L('composant', .9, 8, 18), L('poudre', .9, 12, 28), L('transmission', .15, 1, 1), L('turbine', .1, 1, 1), L('avionique', .15, 1, 1), L('mitrail', .3, 1, 1), L('fusil', .25, 1, 1), L('casque3', .25, 1, 1), L('gilet3', .25, 1, 1), L('pantalon3', .25, 1, 1), L('mcharg', .2, 1, 1), L('c4', .4, 1, 2), L('cristal', .8, 3, 9), L('trousse', .8, 2, 4), L('tresor', .3, 1, 1)],
  comm1: [L('insigne', .5, 1, 2), L('poudre', .7, 4, 10), L('bandage', .6, 1, 3), L('trousse', .4, 1, 2), L('composant', .6, 2, 6), L('tissu', .5, 2, 6), L('batte', .2, 1, 1), L('pistolet', .3, 1, 1), L('casque', .2, 1, 1)],
  comm2: [L('insigne', .6, 1, 3), L('poudre', .8, 6, 16), L('trousse', .6, 1, 3), L('composant', .8, 4, 10), L('acier', .6, 3, 8), L('carabine', .2, 1, 1), L('msil', .15, 1, 1), L('mvisee', .15, 1, 1), L('gilet3', .15, 1, 1), L('cristal', .4, 1, 4)],
  comm3: [L('insigne', .8, 2, 4), L('poudre', .9, 12, 26), L('plaque', .7, 2, 5), L('trousse', .8, 2, 4), L('mitrail', .3, 1, 1), L('fusil', .3, 1, 1), L('casque3', .25, 1, 1), L('gilet3', .25, 1, 1), L('bottes3', .25, 1, 1), L('mcharg', .2, 1, 1), L('c4', .4, 1, 3), L('cristal', .7, 3, 8)],
});
// ---------- nouveaux ennemis
Object.assign(EN, {
  geant: { n: 'Le Géant', hp: 5200, dmg: 75, v: 3.3, det: 60, spd: 1.5, xp: 2600, reach: 2.8, boss: 1, pat: 'gardien', loot: [L('c4', 1, 2, 5), L('cristal', 1, 10, 18), L('transmission', 1, 1, 1), L('cuir', 1, 10, 20), L('tresor', 1, 1, 2)] },
  sentinelle: { n: 'Tourelle', hp: 260, dmg: 7, v: 0, det: 11, spd: .8, xp: 60, reach: 10, bal: 1, fixe: 1, loot: [L('composant', 1, 3, 7), L('ressort', .7, 1, 3), L('poudre', 1, 4, 10)] },
  agent: { n: 'Agent infecté', hp: 150, dmg: 19, v: 2.4, det: 9, spd: 1.2, xp: 55, reach: 1.4, loot: [L('insigne', .4, 1, 1), L('poudre', .5, 1, 4), L('tissu', .4, 1, 3), L('bandage', .3, 1, 1)] },
  antiem: { n: 'Anti-émeute', hp: 460, dmg: 32, v: 1.9, det: 9, spd: 1.7, xp: 150, reach: 1.7, loot: [L('insigne', .9, 1, 2), L('plaque', .4, 1, 1), L('acier', .7, 1, 4), L('trousse', .3, 1, 1)] },
  brigadier: { n: 'Le Brigadier', hp: 1700, dmg: 36, v: 3, det: 13, spd: 1.3, xp: 1000, reach: 2.3, boss: 1, pat: 'gardien', loot: [L('cartb', 1, 1, 1), L('insigne', 1, 5, 9), L('gilet3', .5, 1, 1), L('fusil', .5, 1, 1), L('cristal', 1, 3, 6)] },
  capitaine: { n: 'Le Capitaine', hp: 2600, dmg: 44, v: 3.2, det: 14, spd: 1.2, xp: 1700, reach: 2.4, boss: 1, pat: 'louve', arme: 'machette', appel: 'agent', loot: [L('cartr', 1, 1, 1), L('insigne', 1, 8, 14), L('carabine', .7, 1, 1), L('plaque', 1, 3, 6), L('cristal', 1, 5, 9)] },
  commissaire: { n: 'Le Commissaire', hp: 4200, dmg: 54, v: 3, det: 18, spd: 1.3, xp: 3200, reach: 2.7, boss: 1, pat: 'brasier', loot: [L('insigne', 1, 18, 28), L('mitrail', 1, 1, 1), L('c4', 1, 2, 5), L('transmission', 1, 1, 1), L('cristal', 1, 10, 16), L('tresor', 1, 1, 1)] },
});
for (const k of ['sentinelle', 'agent', 'antiem', 'brigadier', 'capitaine', 'commissaire', 'geant']) EN[k].loot = EN[k].loot.filter((l) => IT[l[0]]);
// ---------- zones
Object.assign(ZO, {
  rb: { n: 'Base ennemie', bi: 'hameau', s: 60, x: 88, y: 66, risk: 3, d: '', en: { cendreux: 6, coureur: 2 }, marche: 24, cout: 12 },
  c1: { n: 'Commissariat', bi: 'labo', s: 40, hid: 1, en: { agent: 13, cendreux: 4, antiem: 1, brigadier: 1 }, pos: { brigadier: [0, -13] } },
  c2: { n: 'Commissariat, étage', bi: 'labo', s: 40, hid: 1, en: { agent: 14, antiem: 4, cracheur: 2, capitaine: 1 }, pos: { capitaine: [0, -13] } },
  c3: { n: 'Commissariat, dernier étage', bi: 'labo', s: 40, hid: 1, en: { agent: 11, antiem: 7, hurleur: 1, commissaire: 1 }, pos: { commissaire: [0, -13] } },
});
// ---------- casier des scellés : cinq lots tirés chaque semaine
export const TC = TROC.length;
TROC.push([{ insigne: 12 }, { mitrail: 1 }], [{ insigne: 10 }, { fusil: 1 }], [{ insigne: 14 }, { gilet3: 1 }], [{ insigne: 10 }, { casque3: 1 }], [{ insigne: 8 }, { cristal: 10 }], [{ insigne: 6 }, { c4: 3 }], [{ insigne: 9 }, { mvisee: 1 }], [{ insigne: 9 }, { mcharg: 1 }], [{ insigne: 9 }, { msil: 1 }], [{ insigne: 20 }, { transmission: 1 }], [{ insigne: 5 }, { trousse: 4 }], [{ insigne: 24 }, { minigun: 1 }], [{ insigne: 16 }, { lancegrenade: 1 }], [{ insigne: 12 }, { tresor: 2 }], [{ insigne: 8 }, { plaque: 6 }]);
// ---------- améliorations du bateau et de l'hélicoptère
export const EUP = {
  bateau: { soute: { n: 'Cale', need: { planche: 30, bambou: 20, acier: 10 }, d: '30 cases qui voyagent avec le bateau.' }, moteur: { n: 'Moteur réglé', need: { moteur: 1, corail: 15, composant: 8 }, d: 'Deux fois moins d’essence par trajet.' }, radar: { n: 'Radar', need: { composant: 20, perle: 5, batterie: 1 }, d: 'Le plan des îles est révélé dès l’arrivée.' }, appui: { n: 'Canon de pont', need: { acier: 30, poudre: 40, obsidienne: 10 }, d: 'Nettoie la plage avant que tu débarques.' } },
  helico: { soute: { n: 'Soute', need: { alliage: 8, cuir: 20, acier: 15 }, d: '30 cases qui voyagent avec l’hélicoptère.' }, moteur: { n: 'Turbine réglée', need: { alliage: 12, puce: 6, composant: 15 }, d: 'Deux fois moins d’essence par trajet.' }, radar: { n: 'Radar de bord', need: { puce: 10, composant: 20, batterie: 2 }, d: 'Le plan des zones du Grand Sud est révélé dès l’arrivée.' }, appui: { n: 'Mitrailleuse de bord', need: { alliage: 15, minigun: 1, poudre: 60 }, d: 'Nettoie la zone d’atterrissage à ton arrivée.' } },
};
// ---------- Grand Sud : Salma et ses missions, deux survivants à ramener
export const SALMA = { n: 'Salma', r: 'Radio du Mirador', look: { m: ['favent', 'favent', 'favent', 'favent'], shirt: 0xa8623a, pants: 0x5a4c36, hair: 0x1c1512, long: 1 } };
export const SUD = [
  { t: 'Le premier bruit', d: 'Un hélicoptère qui se pose, on n’avait pas entendu ça depuis trois ans. Les ensablés non plus. Fais de la place autour du camp : quinze.', k: 'k_ensable', n: 15, g: { datte: 12, eau: 6, essence: 4 }, f: 'Bon. Tu sais viser. Assieds-toi, il reste du thé.' },
  { t: 'Du métal qui tient', d: 'Mon antenne rouille plus vite que je ne la répare. Fonds dix lingots de titane, la forge de ta ferme fera l’affaire.', k: 'm_alliage', n: 10, g: { kevlar: 10, puce: 4 }, f: 'Avec ça, j’entends jusqu’à la côte. Et ce que j’entends ne me plaît pas.' },
  { t: 'Sous les dunes', d: 'Ça gratte la nuit, sous le sable. Les puits sont des nids. Trouve la Reine et fais-la taire.', k: 'k_reine', n: 1, b: 1, g: { alliage: 10, cristal: 10 }, f: 'J’ai dormi. Tu te rends compte ? J’ai dormi.' },
  { t: 'Le chemin du canyon', d: 'Nos caravanes passaient par là. Quelque chose d’immense s’y est installé. Dégage la route.', k: 'k_serpentroi', n: 1, b: 1, g: { poudre: 60, trousse: 5, lancegrenade: 1 }, f: 'Une caravane est arrivée ce matin. Trois personnes. C’est énorme, trois personnes.' },
  { t: 'Couper le gaz', d: 'Base Écho fait tourner ses machines avec la raffinerie. L’Incendiaire la garde. Sans lui, plus de carburant.', k: 'k_incend', n: 1, b: 1, g: { essence: 20, kevlar: 15 }, f: 'Les torchères faiblissent. Écho va comprendre que quelqu’un arrive.' },
  { t: 'Les voix de la Mégapole', d: 'Je capte un code qui se répète depuis la ville. Fouille-la, rapporte-moi ce que tu peux : vingt endroits.', k: 'fouille', n: 20, g: { puce: 12, noyau: 2 }, f: 'Ce n’est pas un message. C’est un compte à rebours, arrêté à quatre minutes.' },
  { t: 'Le Général', d: 'Il a fermé la base de l’intérieur le premier jour. Il porte une clé de lancement au cou. Prends-la.', k: 'k_general', n: 1, b: 1, g: { cle: 1, noyau: 2, trousse: 6 }, f: 'Quarante ans d’obéissance, et personne pour lui dire d’arrêter.' },
  { t: 'Le Silo', d: 'Sous Écho, il y a ce qui a fait tomber la cendre. Ouvre le Silo avec deux clés, descends, et tue le Souverain.', k: 'k_souverain', n: 1, b: 1, g: { rare: ['impulsion', 3] }, f: 'La radio s’est tue. Pas de code, pas de grésillement. Écoute. C’est le vent, c’est juste le vent.' },
];
Object.assign(PNJ, {
  idris: { n: 'Idris', r: 'Herboriste', z: 'oasis', sp: 'soin', look: { m: ['fermier', 'casual', 'fermier', 'fermier'], shirt: 0x6f8a6a, pants: 0x7a6a4c, hair: 0x2a221c, beard: 1 }, dit: 'Doucement, tu marches sur de la menthe. Tout ce qui pousse ici, je l’ai planté. Les araignées, non. Si ta ferme a de la terre, je peux recommencer ailleurs.', mi: [
    ['La mauvaise herbe', 'Les araignées remontent par les puits. Débarrasse-moi de dix d’entre elles.', 'k_araigne', 10, { trousse: 4, datte: 10 }, 'Elles ont peur du feu, tu sais. Comme nous.'], ['Des racines', 'Récolte trente dattes, j’en ferai un verger.', 'g_datte', 30, { graine: 30, cristal: 6 }, 'Dans dix ans, quelqu’un mangera à l’ombre.'], ['Le remède', 'Il me faut du calme pour travailler. Le nid de la Reine, c’est trop près.', 'k_reine', 1, { rare: ['gilet5', 1] }, 'Tu as sauvé mon jardin. Je vais essayer de sauver le tien.']] },
  viktor: { n: 'Viktor', r: 'Pilote d’essai', z: 'avions', sp: 'garde', look: { m: ['swat', 'avent', 'swat', 'swat'], shirt: 0x6a4a30, pants: 0x3a3f3a, hair: 0x9a958c }, dit: 'C’est toi, l’hélicoptère ? Mal réglé, le rotor. Ça s’entend de loin. J’ai posé des avions dans pire que ça. Tu m’emmènes, et je garde ta porte.', mi: [
    ['Nettoyer la piste', 'Des soldats d’Écho campent sur ma piste. Vingt de moins, ce serait bien.', 'k_soldat', 20, { alliage: 12, puce: 4 }, 'Une piste vide, c’est la plus belle chose du monde.'], ['Pièces détachées', 'Fouille vingt épaves et caisses. On ne laisse rien perdre.', 'fouille', 20, { composant: 25, moteur: 1 }, 'J’en ferai quelque chose. Je ne sais pas encore quoi.'], ['Dernier vol', 'Le Général a donné l’ordre d’abattre mes gars. Règle ça.', 'k_general', 1, { rare: ['carabine', 3] }, 'Merci. Maintenant je peux arrêter de compter.']] },
});
Q.push({ t: 'Repère et pille une base ennemie', h: 'Sur la carte, Bases à piller. Emporte du C4.', k: 'rb_coffre', n: 1 }, { t: 'Fais sauter 5 murs', h: 'Le C4 se fabrique : poudre, composants, charbon.', k: 'c4', n: 5 }, { t: 'Entre au Commissariat', h: 'Dans la Ville morte.', k: 'v_c1', n: 1 }, { t: 'Abats le Commissaire', h: 'Carte bleue pour l’étage, carte rouge pour le dernier.', k: 'k_commissaire', n: 1 }, { t: 'Aide Salma, au Mirador', h: 'Elle est près du feu.', k: 'sud', n: 1 });
// ---------- hordes : meneur toutes les cinq, récompenses par palier
EN.meneur = { n: 'Le Meneur', hp: 1500, dmg: 34, v: 2.7, det: 60, spd: 1.4, xp: 900, reach: 2.3, boss: 1, pat: 'gardien', appel: 'coureur', loot: [L('cristal', 1, 4, 8), L('lingot', 1, 8, 16), L('plaque', .8, 2, 5), L('c4', .5, 1, 2), L('trousse', 1, 1, 3), L('transmission', .25, 1, 1)] };
export const PALH = [[1, { lingot: 15, clou: 20 }], [3, { trousse: 4, poudre: 15 }], [5, { rare: ['fusil', 1] }], [8, { acier: 25, composant: 15 }], [10, { rare: ['gilet3', 2] }], [13, { cristal: 15, plaque: 8 }], [15, { transmission: 1, moteur: 1 }], [18, { c4: 5, trousse: 8 }], [20, { rare: ['mitrail', 2] }], [25, { alliage: 20, kevlar: 20 }], [30, { rare: ['katana', 3] }], [40, { rare: ['minigun', 3] }]];
/** composition de la horde n : une liste de vagues */
export const vagues = (n) => { const m = (n + 1) % 5 === 0, L2 = [['cendreux', Math.min(18, 6 + n * 2)], ['coureur', Math.min(12, n ? 1 + n : 0)], ['colosse', Math.min(5, n > 1 ? n >> 1 : 0)], ['cracheur', Math.min(5, n > 2 ? n - 1 : 0)], ['hurleur', n > 2 ? 1 + (n > 12 ? 1 : 0) : 0], ['antiem', Math.min(6, n > 7 ? (n - 6) >> 1 : 0)], ['ensable', Math.min(8, n > 10 ? n - 9 : 0)]], T = L2.flatMap(([k, c]) => Array(c).fill(k)), nb = Math.min(4, 1 + (n >> 2)), V = Array.from({ length: nb }, () => []); T.forEach((k, i) => V[i % nb].push(k)); if (m) V[nb - 1].push('meneur'); return V; };
// ---------- métiers : où l'on travaille, avec quoi, ce qu'on y gagne en plus
export const POSTE = { bois: { nd: ['arbre', 'pin'], o: 'hachette', c: 0xa07a50, g: 'bois' }, pierre: { nd: ['roche', 'fer'], st: ['tailleur'], o: 'pioche', c: 0xa3a29b, g: 'pierre' }, cueil: { nd: ['fibre', 'baies', 'champi'], o: null, c: 0x7f9440, g: 'fibre' }, jardin: { st: ['potager', 'jardiniere'], o: null, c: 0x5a3f28, g: 'graine' }, cuisine: { st: ['feu', 'poele', 'four'], o: null, c: 0xffb45a }, bricole: { st: ['menuisier', 'recycleur', 'forge', 'gene', 'tailleur'], o: 'gourdin', c: 0xd8b04a, g: 'clou' }, soin: { st: ['herbo', 'lit'], o: null, c: 0x7fc08a, g: 'herbe' }, repos: { st: ['table', 'canape', 'feu', 'lit'], o: null } };
