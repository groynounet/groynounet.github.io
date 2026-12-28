// Version 6.1 : la Métropole, cinquième région, atteinte par le métro
import { ZO, EN, IT, PL, JOB, LOOT, Q, BT } from './data.js';
import { REG } from './data2.js';
import { DEM, ENSE } from './data5.js';
import { CJ, EXPE, BSEM } from './data6.js';
import { BOSS } from './data9.js';
import './data11.js';
const L = (...a) => a;
REG[5] = 'Métropole';
Object.assign(IT, {
  carbone: { n: 'Fibre de carbone', st: 20, d: 'Dans les débris des toits et du Jardin suspendu, à la pioche.' }, neon: { n: 'Tube néon', st: 20, d: 'Se ramasse sur les enseignes tombées de la Métropole.' }, compo: { n: 'Composite', st: 20, d: 'Carbone et alliage pressés à la forge.' }, carteb: { n: 'Badge de l’Architecte', st: 5, d: 'Chaque boss de la Métropole en porte un. Trois ouvrent le sommet de la Tour.' },
  lamen: { n: 'Lame néon', st: 1, dur: 320, slot: 'arme', dmg: 128, spd: .48, reach: 2.5, zone: 1, sang: 1, d: 'Coupe avant qu’on la voie. Tranche tout ce qui est devant toi.' }, smgn: { n: 'Rafaleur', st: 1, dur: 620, slot: 'arme', dmg: 27, spd: .1, reach: 12, gun: 1, d: 'Une rafale qui ne s’arrête pas.' }, railg: { n: 'Canon à rail', st: 1, dur: 180, slot: 'arme', dmg: 340, spd: 1.15, reach: 19, gun: 1, perce: 1, d: 'Traverse une rue entière, et ceux qui s’y trouvent.' },
  casque7: { n: 'Visière composite', st: 1, dur: 760, slot: 'tete', arm: 38, ch: 3, filtre: 1, d: 'Filtre l’air et protège la tête mieux que tout le reste.' }, gilet7: { n: 'Armure composite', st: 1, dur: 860, slot: 'torse', arm: 61, ch: 3, d: 'Des plaques de carbone et des lignes de néon.' }, pantalon7: { n: 'Jambières composites', st: 1, dur: 860, slot: 'jambes', arm: 43, ch: 2, d: 'Légères et presque impossibles à percer.' }, bottes7: { n: 'Bottes composites', st: 1, dur: 860, slot: 'pieds', arm: 31, ch: 2, d: 'Elles ne font aucun bruit.' },
});
ENSE[7] = ['Composite', 'Tu te déplaces 8 % plus vite et frappes 15 % plus fort.'];
PL.push({ id: 'lamen', c: 'Armes', need: { compo: 14, neon: 14, lamet: 4 }, lv: 37, pt: 9 }, { id: 'smgn', c: 'Armes', need: { compo: 18, neon: 8, puce: 8, ressort: 10 }, lv: 38, pt: 9 }, { id: 'railg', c: 'Armes', need: { compo: 26, neon: 16, noyau: 2, puce: 10 }, lv: 40, pt: 11 },
  { id: 'casque7', c: 'Vêtements', need: { compo: 10, neon: 6, filtre: 2 }, lv: 38, pt: 7 }, { id: 'gilet7', c: 'Vêtements', need: { compo: 20, neon: 10, kevlar: 10 }, lv: 40, pt: 9 }, { id: 'pantalon7', c: 'Vêtements', need: { compo: 14, neon: 6, kevlar: 6 }, lv: 39, pt: 7 }, { id: 'bottes7', c: 'Vêtements', need: { compo: 9, neon: 4, cuir: 8 }, lv: 38, pt: 6 });
JOB.forge.push({ id: 'compo', need: { carbone: 3, alliage: 1, charbon: 1 }, s: 45 });
Object.assign(DEM, { carteb: { puce: 2, cristal: 2 } });
const tire = { hum: 1, tir: 1, bal: 1, app: 1, spd: 1.2, reach: 10 };
Object.assign(EN, {
  squat: { ...tire, n: 'Squatteur', hp: 390, dmg: 30, v: 3.2, det: 13, xp: 150, arme: 'mitrail', loot: [L('poudre', .8, 6, 12), L('neon', .3, 1, 2), L('conserve', .4, 1, 3), L('kevlar', .3, 1, 2), L('trousse', .2, 1, 1)] },
  lamier: { n: 'Coupe-gorge', hum: 1, app: 1, hp: 430, dmg: 44, v: 4.7, det: 11, spd: .8, reach: 1.8, xp: 155, arme: 'machette', loot: [L('neon', .35, 1, 2), L('cuir', .6, 1, 4), L('cristal', .2, 1, 1)] },
  spectre: { n: 'Employé', hp: 330, dmg: 34, v: 5.1, det: 10, spd: 1, reach: 1.6, xp: 120, loot: [L('tissu', .6, 1, 4), L('puce', .18, 1, 1), L('carbone', .25, 1, 2)] },
  drone: { n: 'Drone', mo: 'drone', tir: 1, bal: 1, hp: 210, dmg: 24, v: 4.2, det: 15, spd: 1, reach: 9, xp: 130, loot: [L('composant', .8, 2, 5), L('puce', .35, 1, 1), L('carbone', .4, 1, 2), L('batterie', .15, 1, 1)] },
  vigile: { n: 'Vigile lourd', hum: 1, app: 1, hp: 1250, dmg: 62, v: 2.2, det: 11, spd: 1.5, reach: 2.3, xp: 320, arme: 'masse', loot: [L('carbone', 1, 3, 7), L('kevlar', .8, 2, 5), L('compo', .3, 1, 2), L('cristal', .5, 1, 3)] },
  controleur: { n: 'Le Contrôleur', app: 1, hum: 1, hp: 12500, dmg: 74, v: 3.4, det: 18, spd: 1.2, reach: 2.7, boss: 1, arme: 'marteaut', pat: 'brasier', xp: 6200, loot: [L('carteb', 1, 1, 1), L('neon', 1, 10, 18), L('compo', 1, 4, 8), L('cristal', 1, 8, 14)] },
  funamb: { n: 'La Funambule', app: 1, hum: 1, hp: 11200, dmg: 68, v: 4.9, det: 20, spd: .9, reach: 2.4, boss: 1, arme: 'katana', pat: 'louve', xp: 6200, loot: [L('carteb', 1, 1, 1), L('carbone', 1, 16, 26), L('compo', 1, 4, 8), L('cristal', 1, 8, 14)] },
  directeur: { n: 'Le Directeur', app: 1, hum: 1, hp: 13200, dmg: 70, v: 3, det: 18, spd: 1.2, reach: 2.6, boss: 1, arme: 'batte', pat: 'matriarche', appel: 'spectre', xp: 6400, loot: [L('carteb', 1, 1, 1), L('puce', 1, 10, 16), L('compo', 1, 5, 9), L('cristal', 1, 8, 14)] },
  architecte: { n: 'L’Architecte', app: 1, hum: 1, hp: 27000, dmg: 88, v: 3.3, det: 26, spd: 1.2, reach: 3.2, boss: 1, arme: 'marteaut', pat: 'hiver', appel: 'drone', xp: 16000, loot: [L('railg', 1, 1, 1), L('gilet7', 1, 1, 1), L('compo', 1, 24, 36), L('neon', 1, 20, 30), L('cristal', 1, 40, 60), L('noyau', 1, 4, 6)] },
});
for (const k of ['controleur', 'funamb', 'directeur', 'architecte']) if (!BOSS.includes(k)) BOSS.push(k);
Object.assign(LOOT, {
  metro5: [L('conserve', .7, 2, 6), L('neon', .5, 1, 4), L('carbone', .45, 2, 5), L('composant', .7, 3, 9), L('puce', .4, 1, 3), L('trousse', .5, 1, 2), L('poudre', .6, 6, 14), L('tissu', .5, 4, 10)],
  metro5b: [L('compo', .6, 2, 5), L('neon', .8, 3, 8), L('puce', .6, 2, 5), L('kevlar', .7, 3, 8), L('cristal', .7, 3, 9), L('trousse', .7, 2, 4), L('noyau', .15, 1, 1), L('smgn', .04, 1, 1), L('bottes7', .04, 1, 1), L('casque7', .03, 1, 1)],
});
const Z = (o) => ({ reg: 5, risk: 3, marche: 40, cout: 34, en: {}, ...o });
Object.assign(ZO, {
  station5: Z({ n: 'Station Opéra', bi: 'zero', s: 46, x: 16, y: 74, risk: 0, marche: 14, cout: 10, d: 'La dernière station qui tient. Des bancs, une lampe, et Nestor. Zone sûre.' }),
  boul: Z({ gr: 1, n: 'Grand Boulevard', bi: 'ville', s: 116, x: 36, y: 52, d: 'Neuf pâtés de maisons sous les enseignes mortes. La Tour est au bout.', en: { spectre: 22, squat: 12, lamier: 9, vigile: 3, drone: 5 } }),
  jardin: Z({ gr: 1, n: 'Jardin suspendu', bi: 'jungle', s: 108, x: 24, y: 24, risk: 2, d: 'Un parc sur dalle que plus personne ne taille. Carbone et enseignes tombées.', en: { spectre: 18, drone: 8, lamier: 6, cerf: 5, vigile: 2 } }),
  ligne4: Z({ n: 'Ligne 4', bi: 'bunker', s: 78, x: 52, y: 80, d: 'Les quais sont noirs et le dernier métro roule encore. Regarde avant de traverser.', en: { spectre: 13, squat: 7, controleur: 1 }, pos: { controleur: [27, -13] } }),
  toits: Z({ n: 'Les Toits', bi: 'zero', s: 90, x: 60, y: 28, d: 'D’un toit à l’autre, sur des planches et des câbles. Ne regarde pas en bas.', en: { squat: 10, drone: 11, lamier: 8, vigile: 2, funamb: 1 }, pos: { funamb: [30, -30] } }),
  galerie: Z({ n: 'Les Galeries', bi: 'labo', s: 78, x: 78, y: 62, d: 'Un centre commercial encore éclairé. Les employés n’ont jamais fini leur journée.', en: { spectre: 20, lamier: 5, vigile: 2, directeur: 1 }, pos: { directeur: [0, -1] } }),
  t1: Z({ n: 'Tour Méridienne', bi: 'labo', s: 36, hid: 1 }), t2: Z({ n: 'Sommet de la Tour', bi: 'zero', s: 44, hid: 1 }),
});
CJ[5] = [['k_spectre', 20, 'Élimine 20 employés', { compo: 4, neon: 6 }], ['k_drone', 8, 'Abats 8 drones', { puce: 6, carbone: 10 }], ['k_squat', 10, 'Élimine 10 squatteurs', { kevlar: 8, poudre: 30 }], ['g_carbone', 16, 'Récolte 16 fibres de carbone', { compo: 6 }], ['k_vigile', 3, 'Abats 3 vigiles lourds', { compo: 5, cristal: 4 }]];
EXPE[5] = ['Métropole', ['metro5', 'metro5b']];
for (const q of [['ligne4', 'controleur'], ['toits', 'funamb'], ['galerie', 'directeur']]) BSEM.push(q);
/** ouverture de la bouche de métro, à la Ville morte */
export const METRO = [['Dégager l’escalier', { c4: 2, planche: 30, acier: 20 }], ['Remettre le courant', { cable: 10, batterie: 3, composant: 20 }], ['Réparer la rame', { alliage: 15, engren: 8, essence: 10 }]];
export const NESTOR = { n: 'Nestor', r: 'Dernier agent de la Station Opéra', look: { m: ['casual', 'costume', 'costume', 'costume'], shirt: 0x2f4a6a, pants: 0x23282e, hair: 0xc8c2b4, beard: 1 } };
export const MET = [
  { t: 'Voie dégagée', d: 'Bienvenue à Opéra. Prochain train : jamais, sauf le tien. Mes anciens collègues bloquent le Boulevard. Ils pointent encore, tu sais. Vingt-cinq.', k: 'k_spectre', n: 25, g: { neon: 8, compo: 4, trousse: 3 }, f: 'J’ai rayé leurs noms du planning. Proprement.' },
  { t: 'Enseignes', d: 'Les gens venaient ici pour la lumière. Rapporte de quoi en rallumer une : douze tubes.', k: 'g_neon', n: 12, g: { compo: 8, cristal: 5 }, f: 'Regarde. « OPÉRA ». Il manque l’accent. Je le mettrai demain.' },
  { t: 'Le dernier métro', d: 'Sur la 4, il y en a un qui n’a jamais quitté son poste. Il contrôle les billets. Tu n’en as pas.', k: 'k_controleur', n: 1, g: { compo: 14, puce: 8 }, f: 'C’était mon chef. Il m’a appris à être à l’heure.' },
  { t: 'Vue plongeante', d: 'Une femme traverse les toits sans jamais descendre. Elle fait tomber ceux qui la suivent.', k: 'k_funamb', n: 1, g: { compo: 14, kevlar: 14 }, f: 'Elle dansait à l’étage du dessus, avant. Je l’entendais répéter.' },
  { t: 'Soldes', d: 'Le Directeur des Galeries n’a pas fermé. Il embauche. Tu as remarqué qu’il y a de plus en plus d’employés ?', k: 'k_directeur', n: 1, g: { compo: 16, noyau: 2 }, f: 'Rideau. Enfin.' },
  { t: 'Le plan d’ensemble', d: 'La Tour, le barrage, les galeries sous la glace : le même homme a tout dessiné. Il est en haut. Il dessine toujours.', k: 'k_architecte', n: 1, g: { rare: ['lamen', 3], cristal: 30 }, f: 'Il avait dessiné une école, aussi. La seule chose qu’il n’a pas construite lui-même.' },
];
Q.push({ t: 'Rouvre la bouche de métro', h: 'Elle est à la Ville morte. Trois chantiers.', k: 'metro', n: 1 }, { t: 'Traverse les toits de la Métropole', h: 'Planches et tyroliennes.', k: 'v_toits', n: 1 }, { t: 'Fonds du composite', h: 'Forge : carbone, alliage et charbon.', k: 'm_compo', n: 5 }, { t: 'Atteins le sommet de la Tour', h: 'Dix étages, et trois badges pour la dernière porte.', k: 'v_t2', n: 1 }, { t: 'Vaincs l’Architecte', h: 'Au sommet de la Tour Méridienne.', k: 'k_architecte', n: 1 });
