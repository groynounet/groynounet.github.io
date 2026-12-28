// Version 6.0 : les caveaux, donjons à énigmes
import { ZO, EN, Q } from './data.js';
import './data10.js';
const v = (n, bi, d) => ({ n, bi, s: 64, hid: 1, en: {}, d });
Object.assign(ZO, { v1: v('La Centrale enfouie', 'bunker', ''), v2: v('Le Temple noyé', 'grotte', ''), v3: v('L’Observatoire', 'labo', ''), v4: v('Le Caveau des Cendres', 'glace', '') });
/** z : où est l'entrée ; s : énigmes des quatre salles du milieu */
export const CAV = {
  v1: { z: 'barrage', lv: 12, s: ['courant', 'gaz', 'code', 'lames'], en: ['cendreux', 'coureur', 'agent'], boss: ['contre', 'Le Dernier Électricien', 1], rel: ['Dynamo', 'Ta ferme reçoit 20 de courant gratuit, jour et nuit.'], ou: 'au pied du Barrage des Combes', t: 'Ils ont coupé le courant de l’extérieur. Quelqu’un, à l’intérieur, continue de le rallumer.' },
  v2: { z: 'i2', lv: 16, s: ['dalles', 'poids', 'lames', 'code'], en: ['noye', 'cracheur', 'noye'], boss: ['matriarche', 'La Dame du Puits', 1], rel: ['Perle noire', 'Te relève au lieu de mourir, une fois toutes les dix minutes.'], ou: 'dans les rochers de l’Île du Phare', t: 'La mer n’est jamais entrée ici. Pourtant tout est mouillé.' },
  v3: { z: 'canyon', lv: 20, s: ['miroirs', 'courant', 'dalles', 'miroirs2'], en: ['ensable', 'soldat', 'araigne'], boss: ['general', 'L’Astronome', .8], rel: ['Lentille', 'Tes tirs font 12 % de dégâts en plus.'], ou: 'au fond du Canyon Brûlé', t: 'Il cherchait une étoile pour lui demander de s’éteindre.' },
  v4: { z: 'glacier', lv: 26, s: ['poids', 'miroirs2', 'gaz', 'dalles'], en: ['engivre', 'polairs', 'loupb'], boss: ['frimas', 'Celui qui écoute', 1.1], rel: ['Cœur froid', 'Tu reçois 12 % de dégâts en moins.'], ou: 'sous le Glacier', t: 'Ne parle pas. Il connaît déjà ta voix.' },
};
for (const k in CAV) { CAV[k].en = CAV[k].en.filter((e) => EN[e]); if (!ZO[CAV[k].z]) delete CAV[k]; }
export const VK = Object.keys(CAV);
export const REGLE = { courant: ['Rallume les quatre lampes', 'Chaque levier change sa lampe et ses voisines.'], gaz: ['Ferme les trois vannes', 'Le gaz te ronge. Un masque t’en protège.'], code: ['Trouve le code de la porte', 'Trois chiffres, gravés dans cette salle et les précédentes.'], lames: ['Tire les deux leviers', 'Les pics sortent un carreau sur deux. Attends, puis avance.'], dalles: ['Marche sur les dalles dans l’ordre', 'La stèle donne l’ordre, de gauche à droite.'], poids: ['Pousse les blocs sur les plaques', 'Marche contre un bloc. Le levier remet tout en place.'], miroirs: ['Guide la lumière jusqu’au cristal', 'Touche un miroir pour le tourner.'], miroirs2: ['Guide la lumière jusqu’au cristal', 'Un miroir ne sert à rien. Lequel ?'], fin: ['Vaincs le gardien', ''] };
export const COULD = [0xe0483a, 0x3f8ae0, 0xe8c040, 0x4ab05a, 0xb060d8, 0xf0ece0];
Q.push({ t: 'Trouve l’entrée d’un caveau', h: 'Menu, Caveaux : des indices sur les lieux.', k: 'cav', n: 1 }, { t: 'Termine un caveau', h: 'Énigmes, pièges, puis un gardien.', k: 'cavf', n: 1 }, { t: 'Réunis les quatre reliques', h: 'Une par caveau.', k: 'rel', n: 4 });
