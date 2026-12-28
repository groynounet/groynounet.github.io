// Version 6.5 : cauchemars de la semaine
import { IT, EN } from './data.js';
import { DEM } from './data5.js';
import './data13.js';
Object.assign(IT, {
  eclat: { n: 'Éclat de cauchemar', st: 50, d: 'Se gagne dans les cauchemars de la semaine. Sert à forger et renforcer leurs armes.' },
  nmfaux: { n: 'Moissonneuse', st: 1, dur: 900, slot: 'arme', dmg: 176, spd: .6, reach: 2.8, zone: 1, sang: 1, cau: 1, d: 'Chaque ennemi achevé te rend 6 % de ta santé.' },
  nmfoudre: { n: 'Fil d’orage', st: 1, dur: 900, slot: 'arme', dmg: 138, spd: .46, reach: 2.4, cau: 1, d: 'Un coup sur quatre lance un éclair qui saute sur quatre ennemis.' },
  nmmasse: { n: 'Séisme', st: 1, dur: 900, slot: 'arme', dmg: 262, spd: .98, reach: 2.6, zone: 1, cau: 1, d: 'Un coup sur trois fend le sol et assomme tout autour.' },
  nmepine: { n: 'Épine noire', st: 1, dur: 900, slot: 'arme', dmg: 150, spd: .5, reach: 2.5, cau: 1, d: 'Chaque coup laisse une marque. À la cinquième, tout éclate.' },
  nminsom: { n: 'L’Insomnie', st: 1, dur: 1800, slot: 'arme', dmg: 27, spd: .1, reach: 12, gun: 1, cau: 1, d: 'Plus tu tires, plus elle frappe fort : jusqu’à 60 % de plus.' },
  nmmot: { n: 'Dernier Mot', st: 1, dur: 620, slot: 'arme', dmg: 340, spd: 1.05, reach: 18, gun: 1, cau: 1, d: 'Achève tout ennemi sous un cinquième de sa santé. Les boss, eux, prennent moitié plus.' },
  nmarc: { n: 'Veilleuse', st: 1, dur: 700, slot: 'arme', dmg: 205, spd: .78, reach: 13, gun: 1, muet: 1, cau: 1, d: 'Silencieuse. Ses carreaux empoisonnent la cible et ses voisins.' },
  nmgueule: { n: 'Gueule-de-loup', st: 1, dur: 620, slot: 'arme', dmg: 290, spd: 1.05, reach: 6.8, gun: 1, zone: 1, cau: 1, d: 'Repousse très loin et ralentit ce qui tient encore debout.' },
});
for (const k of ['nmfaux', 'nmfoudre', 'nmmasse', 'nmepine', 'nminsom', 'nmmot', 'nmarc', 'nmgueule']) DEM[k] = { eclat: 15 };
export const ARC = ['nmfaux', 'nminsom', 'nmfoudre', 'nmmot', 'nmmasse', 'nmarc', 'nmepine', 'nmgueule'];
export const ZC = ['bois', 'carriere', 'hameau', 'port', 'crete', 'tourbiere', 'dunes', 'canyon', 'mega', 'oasis', 'raff', 'taiga', 'skarvik', 'glacier', 'boul', 'jardin', 'gare'];
export const RG = {
  nuit: ['Nuit noire', 'On n’y voit pas à dix pas.'], sang: ['Sangsues', 'Ce qui te blesse se soigne.'], explo: ['Cadavres instables', 'Les morts explosent.'], vite: ['Frénésie', 'Ils courent un tiers plus vite.'], bouc: ['Carapaces', 'Le premier coup reçu ne leur fait rien.'], cend: ['Pluie de braises', 'Le ciel te vise.'], tita: ['Titans', 'Moins nombreux, bien plus gros.'], essa: ['Essaim', 'Bien plus nombreux, plus fragiles.'], ombre: ['Traqueur', 'Une ombre te suit. On ne peut pas la tuer.'], verre: ['De verre', 'Tu frappes 60 % plus fort, tu encaisses 60 % de plus.'], fievre: ['Fièvre', 'Ta santé fuit. Tuer la ramène.'],
};
export const PEUP = [[0, ['coureur', 'cracheur', 'pillard', 'loup', 'colosse', 'hurleur']], [26, ['noye', 'pirate', 'tireur', 'garde2', 'coureur', 'crabe', 'hurleur']], [32, ['soldat', 'garde2', 'ensable', 'araigne', 'antiem', 'serpent']], [36, ['trappeur', 'polairs', 'loupb', 'engivre', 'bloc', 'ours']], [40, ['squat', 'lamier', 'spectre', 'vigile', 'drone', 'spectre']]];
export const BC = [[0, ['gardien', 'brasier', 'matriarche', 'louve']], [26, ['titan', 'veilleur', 'rouille', 'magma']], [32, ['reine', 'incend', 'general', 'commissaire']], [36, ['griffe', 'jarl', 'frimas', 'harponn']], [40, ['controleur', 'funamb', 'directeur', 'hiverr']]];
EN.traque = { n: 'Traqueur', hp: 99999, dmg: 30, v: 2.5, det: 99, spd: 1.2, reach: 1.4, xp: 0, loot: [] };
