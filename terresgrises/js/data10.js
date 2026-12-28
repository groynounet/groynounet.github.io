// Version 5.7 : élevage, cuisine, décoration, pièges
import { IT, BT, JOB, Q } from './data.js';
import './data9.js';
const P = (n, f, s, h, b, d) => ({ n, st: 10, eat: { f, s, h, ...(b ? { b } : {}) }, d });
Object.assign(IT, {
  miel: P('Miel', 14, 4, 12, 0, 'De la ruche. Sucre la cuisine.'), truffe: { n: 'Truffe', st: 20, d: 'Les cochons la trouvent. Les cuisiniers se battent pour elle.' },
  bouillie: P('Bouillie douteuse', 20, 4, 0, 0, 'Ça nourrit. On n’en dira pas plus.'),
  crepes: P('Crêpes', 52, 8, 24, ['vit', 180]), gateaum: P('Gâteau au miel', 60, 6, 40, ['regen', 90]), tarteb: P('Tarte aux baies', 54, 14, 30, ['recolte', 240]), veloute: P('Velouté de cèpes', 46, 30, 34, ['ombre', 240]), hachis: P('Hachis de la ferme', 72, 10, 36, ['fer', 120]), truffade: P('Truffade', 85, 8, 50, ['rage', 120]), omtruffe: P('Omelette aux truffes', 64, 6, 45, ['festin', 120]), potee: P('Potée', 70, 24, 40, ['chaud', 420]), saladeh: P('Salade d’herbes', 26, 26, 50, ['regen', 60]), flanc: P('Flan coco', 44, 20, 30, ['vit', 240]), pastilla: P('Pastilla aux dattes', 58, 6, 34, ['rage', 90]), ombleh: P('Omble aux herbes', 62, 16, 44, ['fer', 150]), tisane: P('Tisane au miel', 6, 70, 40, ['ombre', 300]), yaourt: P('Yaourt aux baies', 32, 34, 36, ['recolte', 180]), rotim: P('Rôti au miel', 80, 6, 46, ['rage', 150]), souppat: P('Soupe du puisatier', 48, 48, 44, ['regen', 75]),
});
/** livre de cuisine : trois ingrédients, dans n'importe quel ordre */
export const REC = { crepes: ['ble', 'oeuf', 'lait'], gateaum: ['ble', 'miel', 'oeuf'], tarteb: ['ble', 'baies', 'oeuf'], veloute: ['champi', 'lait', 'patate'], hachis: ['viande', 'patate', 'lait'], truffade: ['patate', 'truffe', 'viande'], omtruffe: ['oeuf', 'truffe', 'lait'], potee: ['carotte', 'patate', 'viande'], saladeh: ['carotte', 'herbe', 'baies'], flanc: ['coco', 'lait', 'oeuf'], pastilla: ['datte', 'miel', 'ble'], ombleh: ['omble', 'herbe', 'patate'], tisane: ['herbe', 'miel', 'eau'], yaourt: ['lait', 'miel', 'baies'], rotim: ['viande', 'miel', 'herbe'], souppat: ['carotte', 'champi', 'eau'] };
export const ING = ['viande', 'patate', 'carotte', 'ble', 'oeuf', 'lait', 'baies', 'champi', 'herbe', 'miel', 'truffe', 'eau', 'coco', 'datte', 'omble'].filter((k) => IT[k]);
/** animaux : nom, produit par repas, prix */
export const ANI = { poule: ['Poule', { oeuf: 2 }, { graine: 12 }], chevre: ['Chèvre', { lait: 1 }, { fibre: 25, corde: 2 }], mouton: ['Mouton', { laine: 2 }, { ble: 12 }], cochon: ['Cochon', { truffe: 1 }, { patate: 15 }], vache: ['Vache', { lait: 3 }, { ble: 25, cristal: 4 }] };
export const NOMA = ['Biscotte', 'Marguerite', 'Gaston', 'Pistache', 'Zoé', 'Tulipe', 'Bernard', 'Noisette', 'Capucine', 'Ficelle', 'Ulysse', 'Praline', 'Moustache', 'Fanfare', 'Pâquerette', 'Colombo', 'Réglisse', 'Bobine'];
export const MANGE = { ble: 3, patate: 2, carotte: 2, graine: 1, fibre: 1 };
export const TOURA = 12 * 60e3, PLACES = 5;
const st = (n, need, lv, pt, o = {}) => ({ n, need, lv, pt, k: 'st', hp: 80, ...o }), de = (n, need, ch, o = {}) => st(n, need, 3, 0, { deco: 1, orne: 1, libre: 1, ch, hp: 60, ...o });
Object.assign(BT, {
  pature: st('Pâture', { planche: 20, corde: 6, clou: 10 }, 8, 2, { gros: 1, plat: 1, libre: 1, hp: 200, pat: 1 }), ruche: st('Ruche', { planche: 8, herbe: 6 }, 7, 1), piano: st('Cuisine', { brique: 8, lingot: 6, planche: 6 }, 9, 2, { sol: 1, hp: 120 }),
  trappef: st('Fosse à pieux', { planche: 6, bois: 12, lingot: 2 }, 9, 2, { plat: 1, libre: 1, pie: 1, hp: 60 }), collet: st('Filet', { corde: 6, clou: 4 }, 7, 1, { plat: 1, libre: 1, pie: 1, hp: 60 }), huile: st('Nappe d’huile', { goudron: 2, essence: 1 }, 12, 2, { plat: 1, libre: 1, pie: 1, hp: 80 }), balancier: st('Bélier pendulaire', { bois: 20, corde: 6, lingot: 4 }, 14, 3, { libre: 1, pie: 1, hp: 240 }),
  banc: de('Banc', { planche: 4 }, 2), parterre: de('Parterre de fleurs', { graine: 6, pierre: 4 }, 3, { plat: 1 }), lampion: de('Guirlande de lampions', { corde: 3, tissu: 3, bois: 4 }, 4), epouv: de('Épouvantail', { bois: 4, tissu: 3, fibre: 6 }, 3), picnic: de('Table de pique-nique', { planche: 8, clou: 4 }, 3), balanc: de('Balançoire', { bois: 8, corde: 4, planche: 2 }, 5), dallage: de('Dallage', { pierre: 4 }, 1, { plat: 1 }), tonnelle: de('Tonnelle fleurie', { bois: 12, corde: 3, graine: 8 }, 5), brouette: de('Brouette fleurie', { planche: 5, clou: 3, graine: 4 }, 3), nichoir: de('Nichoir', { planche: 3, bois: 3 }, 2),
});
JOB.ruche = [{ id: 'miel', need: { herbe: 2 }, s: 60 }];
export const CHARME = [[12, 'Accueillante', 'Ta santé remonte trois fois plus vite à la ferme.'], [28, 'Chaleureuse', '5 % d’expérience en plus, partout.'], [48, 'Un vrai foyer', 'Tes survivants rapportent un quart de plus.']];
Q.push({ t: 'Adopte un animal', h: 'Bâtis une pâture, puis touche-la.', k: 'animal', n: 1 }, { t: 'Découvre 3 recettes', h: 'Dans la Cuisine : trois ingrédients, n’importe lesquels.', k: 'recette', n: 3 }, { t: 'Rends la ferme accueillante', h: 'La décoration donne du charme. Menu, Ma ferme.', k: 'charme', n: 1 });
import { ZO } from './data.js';
// 5.9 : les événements ne se cachent plus derrière les camps
for (const [k, x, y] of [['largage', 38, 29], ['refuge', 75, 50], ['convoi', 72, 66], ['marchand', 55, 47]]) if (ZO[k]) Object.assign(ZO[k], { x, y });
