// Version 5.2 : contrats du jour, boss de la semaine, Profondeurs, expéditions, chien
import { ZO, EN, LOOT, Q, IT } from './data.js';
import './data5.js';
/** contrats du jour : [compteur, nombre, texte, gain], par région (0 : partout) */
export const CJ = {
  1: [['k_cendreux', 25, 'Élimine 25 cendreux', { acier: 6, clou: 20 }], ['k_coureur', 12, 'Élimine 12 coureurs', { cuir: 10, trousse: 1 }], ['k_pillard', 8, 'Élimine 8 pillards', { poudre: 14, composant: 5 }], ['g_minerai', 40, 'Récolte 40 minerais', { acier: 10 }], ['g_bois', 90, 'Récolte 90 bois', { contre: 6, planche: 20 }], ['fouille', 15, 'Fouille 15 caisses ou corps', { composant: 8, essence: 3 }], ['k_colosse', 3, 'Abats 3 colosses', { plaque: 4, engren: 3 }]],
  3: [['k_noye', 15, 'Élimine 15 noyés', { perle: 2, corail: 10 }], ['k_crabe', 10, 'Élimine 10 crabes', { corail: 12, viande: 8 }], ['k_pirate', 10, 'Élimine 10 naufrageurs', { perle: 3, poudre: 14 }], ['g_corail', 16, 'Récolte 16 coraux', { perle: 3 }], ['g_obsidienne', 12, 'Récolte 12 obsidiennes', { lamet: 2, cristal: 3 }]],
  2: [['k_ensable', 18, 'Élimine 18 ensablés', { titane: 12, datte: 8 }], ['k_soldat', 10, 'Élimine 10 soldats Écho', { kevlar: 6, puce: 3 }], ['k_serpent', 8, 'Élimine 8 serpents', { alliage: 5, cuir: 12 }], ['g_titane', 20, 'Récolte 20 minerais de titane', { alliage: 8 }], ['k_garde2', 6, 'Élimine 6 commandos', { puce: 4, kevlar: 6 }]],
  4: [['k_engivre', 18, 'Élimine 18 Ensevelis', { givrite: 14, ambre: 2 }], ['k_loupb', 10, 'Élimine 10 loups blancs', { hermine: 10, ambre: 2 }], ['k_trappeur', 8, 'Élimine 8 trappeurs', { ambre: 4, polaire: 4 }], ['g_cobalt', 18, 'Récolte 18 minerais de cobalt', { polaire: 6 }], ['g_omble', 6, 'Pêche 6 ombles', { ambre: 4 }]],
  0: [['elite', 3, 'Abats 3 élites', { cristal: 5 }], ['parfaite', 4, 'Réussis 4 esquives parfaites', { cristal: 4 }], ['don', 3, 'Descends 3 étages dans les Profondeurs', { cristal: 6 }], ['rb_coffre', 1, 'Vide un coffre dans une base ennemie', { c4: 2, cristal: 3 }], ['event', 2, 'Rejoins 2 événements', { cristal: 4 }]],
};
/** boss de la semaine : [zone, boss] */
export const BSEM = [['barrage', 'brasier'], ['crete', 'louve'], ['port', 'contre'], ['aero', 'demo'], ['gare', 'cheftr'], ['i1', 'roicrabe'], ['i2', 'veilleur'], ['i3', 'rouille'], ['i4', 'magma'], ['dunes', 'reine'], ['canyon', 'serpentroi'], ['raff', 'incend'], ['echo', 'general'], ['taiga', 'griffe'], ['skarvik', 'jarl'], ['fjord', 'harponn'], ['boreal', 'frimas']].filter(([z, b]) => ZO[z]?.en?.[b]);
export const ARS = ['sabre', 'fusil', 'carabine', 'mitrail', 'masse', 'arbalete', 'katana', 'harpon', 'minigun', 'impulsion', 'lancegrenade', 'hachepol', 'fusilpol'];
// ---------- les Profondeurs
ZO.d1 = { n: 'Les Profondeurs', bi: 'bunker', s: 36, hid: 1, en: {}, d: '' };
export const DTH = [['bunker', 'Galeries'], ['labo', 'Laboratoire noyé'], ['glace', 'Veine de glace']];
export const DPO = [[1, ['cendreux', 'cendreux', 'coureur', 'cracheur']], [5, ['cendreux', 'coureur', 'pillard', 'agent', 'cracheur']], [10, ['agent', 'antiem', 'coureur', 'noye', 'ensable']], [15, ['ensable', 'soldat', 'garde2', 'araigne', 'colosse']], [20, ['engivre', 'polairs', 'trappeur', 'garde2', 'araigne']], [27, ['engivre', 'bloc', 'polairs', 'loupb', 'soldat']]];
export const DBO = ['gardien', 'matriarche', 'contre', 'rouille', 'incend', 'general', 'jarl', 'frimas'];
export const DMO = [['Calme', 'Rien de particulier.'], ['Ardents', 'Un ennemi sur trois est une élite.'], ['Véloces', 'Tout court plus vite ici.'], ['Grouillant', 'Moitié plus d’ennemis.'], ['Trésor', 'Deux coffres de plus.'], ['Affamés', 'Ils frappent un quart plus fort.']];
export const PALD = [[5, { cristal: 10, trousse: 3 }], [10, { rare: ['mitrail', 3] }], [15, { cristal: 20, noyau: 2 }], [20, { rare: ['gilet5', 3] }], [25, { cristal: 30, coeurg: 2 }], [30, { rare: ['fusilpol', 3] }], [40, { rare: ['marteaut', 3] }], [50, { rare: ['gilet6', 3] }]];
export const dLoot = (n) => n < 5 ? LOOT.caisse2 : n < 10 ? LOOT.mili : n < 15 ? LOOT.rb3 : n < 20 ? LOOT.sud2 : LOOT.nord2;
// ---------- expéditions des survivants
export const EXPE = { 1: ['Terres grises', ['caisse2', 'camp', 'mili']], 3: ['Archipel', ['ile', 'pirate']], 2: ['Grand Sud', ['sud', 'sud2']], 4: ['Grand Nord', ['nord', 'nord2']] };
export const EXPH = [[1, 3, .05], [4, 8, .14], [8, 14, .22]];
/** compétences du chien : un choix aux niveaux 3, 6 et 9 */
export const DSK = { 3: [['gar', 'Garde du corps', 'Tu reçois 12 % de dégâts en moins.'], ['sang', 'Morsure profonde', 'Ses morsures font saigner.']], 6: [['mine', 'Nez de mineur', 'Une récolte sur cinq est doublée.'], ['piste', 'Pisteur', 'Révèle le plan de chaque zone à l’arrivée.']], 9: [['sauv', 'Sauveteur', 'Te relève au lieu de mourir, une fois toutes les 10 minutes.'], ['cri', 'Hurlement', 'Fige les ennemis proches toutes les 30 secondes.']] };
Q.push({ t: 'Descends dans les Profondeurs', h: 'Une faille s’est ouverte à l’ouest de la ferme.', k: 'don', n: 1 }, { t: 'Envoie un survivant en expédition', h: 'Parle-lui, à la ferme.', k: 'expe', n: 1 }, { t: 'Abats un boss de la semaine', h: 'Menu, Contrats du jour.', k: 'bsem', n: 1 }, { t: 'Atteins l’étage 10 des Profondeurs', h: 'Un gardien ferme chaque escalier.', k: 'don', n: 10 });
