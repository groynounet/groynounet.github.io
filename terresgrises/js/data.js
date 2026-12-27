// Données : objets, plans, constructions, zones, ennemis, objectifs.
export const IT = {
  bois: { n: 'Bois', st: 20 }, pierre: { n: 'Pierre', st: 20 }, fibre: { n: 'Fibre', st: 20 }, minerai: { n: 'Minerai de fer', st: 20 },
  planche: { n: 'Planche', st: 20 }, moellon: { n: 'Moellon', st: 20 }, lingot: { n: 'Lingot de fer', st: 20 }, charbon: { n: 'Charbon de bois', st: 20 },
  tissu: { n: 'Tissu', st: 20 }, corde: { n: 'Corde', st: 20 }, cuir: { n: 'Cuir', st: 20 }, ferraille: { n: 'Ferraille', st: 20 }, clou: { n: 'Clous', st: 20 }, graine: { n: 'Graines', st: 20 },
  baies: { n: 'Baies', st: 20, eat: { f: 6, s: 5, h: 1 } }, viande: { n: 'Viande crue', st: 10, eat: { f: 8, s: 0, h: -6 }, d: 'Crue, elle rend malade. À cuire sur un feu.' },
  viandec: { n: 'Viande grillée', st: 10, eat: { f: 30, s: 0, h: 14 } }, carotte: { n: 'Carotte', st: 20, eat: { f: 11, s: 5, h: 3 } }, ragout: { n: 'Ragoût', st: 5, eat: { f: 48, s: 16, h: 30 } },
  conserve: { n: 'Conserve', st: 5, eat: { f: 26, s: 4, h: 6 } }, eau: { n: "Bouteille d'eau", st: 5, eat: { f: 0, s: 38, h: 2, back: 'vide' } }, vide: { n: 'Bouteille vide', st: 20, d: 'À remplir dans un récupérateur de pluie.' },
  bandage: { n: 'Bandage', st: 5, eat: { f: 0, s: 0, h: 32 } }, trousse: { n: 'Trousse de soin', st: 3, eat: { f: 0, s: 0, h: 80 } },
  hachette: { n: 'Hachette', st: 1, dur: 70, tool: 'hache', slot: 'arme', dmg: 9, spd: .75, reach: 1.7 }, pioche: { n: 'Pioche', st: 1, dur: 70, tool: 'pioche', slot: 'arme', dmg: 9, spd: .85, reach: 1.7 },
  gourdin: { n: 'Gourdin', st: 1, dur: 55, slot: 'arme', dmg: 11, spd: .62, reach: 1.7 }, lance: { n: 'Lance', st: 1, dur: 60, slot: 'arme', dmg: 15, spd: .85, reach: 2.4 },
  machette: { n: 'Machette', st: 1, dur: 90, slot: 'arme', dmg: 21, spd: .58, reach: 1.8 }, batte: { n: 'Batte cloutée', st: 1, dur: 80, slot: 'arme', dmg: 28, spd: .8, reach: 1.9 },
  pistolet: { n: 'Pistolet', st: 1, dur: 40, slot: 'arme', dmg: 30, spd: .42, reach: 11, gun: 1, d: "Tire de loin, mais le bruit attire tout ce qui traîne." },
  bonnet: { n: 'Bonnet', st: 1, dur: 60, slot: 'tete', arm: 3 }, veste: { n: 'Veste de toile', st: 1, dur: 70, slot: 'torse', arm: 6 }, pantalon: { n: 'Pantalon de toile', st: 1, dur: 70, slot: 'jambes', arm: 4 }, bottes: { n: 'Chaussures', st: 1, dur: 70, slot: 'pieds', arm: 3 },
  casque: { n: 'Casque de chantier', st: 1, dur: 120, slot: 'tete', arm: 8, t2: 1 }, gilet: { n: 'Gilet renforcé', st: 1, dur: 140, slot: 'torse', arm: 14, t2: 1 }, pantalon2: { n: 'Pantalon de cuir', st: 1, dur: 140, slot: 'jambes', arm: 9, t2: 1 }, bottes2: { n: 'Bottes ferrées', st: 1, dur: 140, slot: 'pieds', arm: 7, t2: 1 },
  sac: { n: 'Sac à dos', st: 1, slot: 'sac', cap: 10 }, sac2: { n: 'Sac de randonnée', st: 1, slot: 'sac', cap: 15 }, sac3: { n: 'Sac militaire', st: 1, slot: 'sac', cap: 20 },
};
export const SLOTS = { tete: 'Tête', torse: 'Torse', jambes: 'Jambes', pieds: 'Pieds', sac: 'Dos', arme: 'Main', poche: 'Poche' };
// Plans : lv = niveau requis, pt = points de plan (0 = connu d'emblée)
export const PL = [
  { id: 'hachette', c: 'Outils', need: { bois: 3, pierre: 3 }, lv: 1, pt: 0 }, { id: 'pioche', c: 'Outils', need: { bois: 3, pierre: 3 }, lv: 1, pt: 0 },
  { id: 'gourdin', c: 'Armes', need: { bois: 5 }, lv: 1, pt: 0 }, { id: 'lance', c: 'Armes', need: { bois: 6, pierre: 2, fibre: 3 }, lv: 2, pt: 1 },
  { id: 'machette', c: 'Armes', need: { lingot: 4, cuir: 1, bois: 2 }, lv: 7, pt: 3 }, { id: 'batte', c: 'Armes', need: { planche: 4, clou: 6, tissu: 1 }, lv: 6, pt: 2 }, { id: 'pistolet', c: 'Armes', need: { lingot: 8, ferraille: 8, planche: 2 }, lv: 10, pt: 5 },
  { id: 'corde', c: 'Matériaux', need: { fibre: 4 }, lv: 1, pt: 0 }, { id: 'clou', q: 4, c: 'Matériaux', need: { lingot: 1 }, lv: 5, pt: 1 },
  { id: 'bandage', c: 'Soins', need: { tissu: 2 }, lv: 1, pt: 0 }, { id: 'trousse', c: 'Soins', need: { bandage: 2, baies: 6, corde: 1 }, lv: 6, pt: 2 },
  { id: 'bonnet', c: 'Vêtements', need: { fibre: 5 }, lv: 2, pt: 1 }, { id: 'veste', c: 'Vêtements', need: { fibre: 6, tissu: 2 }, lv: 2, pt: 1 }, { id: 'pantalon', c: 'Vêtements', need: { fibre: 6, tissu: 1 }, lv: 2, pt: 1 }, { id: 'bottes', c: 'Vêtements', need: { fibre: 4, corde: 1 }, lv: 2, pt: 1 }, { id: 'sac', c: 'Vêtements', need: { tissu: 4, corde: 3, fibre: 6 }, lv: 3, pt: 2 },
  { id: 'casque', c: 'Vêtements', need: { ferraille: 6, cuir: 2 }, lv: 7, pt: 2 }, { id: 'gilet', c: 'Vêtements', need: { cuir: 6, tissu: 4, lingot: 2 }, lv: 8, pt: 3 }, { id: 'pantalon2', c: 'Vêtements', need: { cuir: 5, tissu: 3 }, lv: 7, pt: 2 }, { id: 'bottes2', c: 'Vêtements', need: { cuir: 4, clou: 4 }, lv: 7, pt: 2 },
];
// Constructions
export const BT = {
  sol: { n: 'Sol', need: { bois: 2 }, up: { planche: 2, moellon: 2 }, lv: 1, pt: 0, k: 'sol' }, mur: { n: 'Mur', need: { bois: 3 }, up: { moellon: 4, planche: 1 }, lv: 1, pt: 0, k: 'mur', hp: [60, 220] },
  porte: { n: 'Porte', need: { bois: 4, corde: 1 }, up: { planche: 4, lingot: 1 }, lv: 1, pt: 0, k: 'mur', hp: [50, 180] },
  feu: { n: 'Feu de camp', need: { bois: 6, pierre: 4 }, lv: 1, pt: 0, k: 'st', hp: 60 }, coffre: { n: 'Coffre', need: { bois: 10 }, lv: 2, pt: 1, k: 'st', hp: 80, sol: 1 },
  pluie: { n: 'Récupérateur de pluie', need: { bois: 8, tissu: 2, fibre: 4 }, lv: 2, pt: 1, k: 'st', hp: 60 }, potager: { n: 'Potager', need: { bois: 8, fibre: 4, graine: 2 }, lv: 3, pt: 1, k: 'st', hp: 50 },
  menuisier: { n: 'Établi', need: { bois: 14, pierre: 6, corde: 2 }, lv: 3, pt: 2, k: 'st', hp: 100, sol: 1 }, tailleur: { n: 'Taille de pierre', need: { bois: 8, pierre: 14 }, lv: 4, pt: 2, k: 'st', hp: 100, sol: 1 },
  metier: { n: 'Métier à tisser', need: { planche: 6, corde: 3 }, lv: 4, pt: 2, k: 'st', hp: 80, sol: 1 }, four: { n: 'Four', need: { pierre: 18, bois: 8 }, lv: 4, pt: 2, k: 'st', hp: 120, sol: 1 },
};
export const JOB = { // transformations : s = secondes par unité
  feu: [{ id: 'viandec', need: { viande: 1, bois: 1 }, s: 12 }, { id: 'ragout', need: { viande: 1, carotte: 3, eau: 1 }, s: 30 }], pluie: [{ id: 'eau', need: { vide: 1 }, s: 25 }], potager: [{ id: 'carotte', q: 3, need: { graine: 1 }, s: 45 }],
  menuisier: [{ id: 'planche', need: { bois: 2 }, s: 8 }], tailleur: [{ id: 'moellon', need: { pierre: 2 }, s: 8 }], metier: [{ id: 'tissu', need: { fibre: 4 }, s: 12 }], four: [{ id: 'lingot', need: { minerai: 2, bois: 1 }, s: 15 }, { id: 'charbon', need: { bois: 2 }, s: 8 }],
};
export const EN = {
  cendreux: { n: 'Cendreux', hp: 42, dmg: 8, v: 1.55, det: 6.5, spd: 1.35, xp: 15, reach: 1.35, loot: [['tissu', .55, 1, 2], ['corde', .3, 1, 1], ['ferraille', .3, 1, 2], ['conserve', .14, 1, 1], ['vide', .2, 1, 1], ['graine', .25, 1, 2], ['clou', .15, 1, 3]] },
  coureur: { n: 'Coureur', hp: 48, dmg: 10, v: 4.7, det: 9, spd: 1.05, xp: 24, reach: 1.3, loot: [['tissu', .6, 1, 3], ['cuir', .3, 1, 1], ['ferraille', .4, 1, 2], ['bandage', .2, 1, 1], ['clou', .3, 1, 4]] },
  colosse: { n: 'Colosse', hp: 260, dmg: 26, v: 1.35, det: 7.5, spd: 1.9, xp: 90, reach: 1.9, loot: [['cuir', 1, 2, 4], ['lingot', .8, 1, 3], ['ferraille', 1, 3, 6], ['trousse', .35, 1, 1], ['machette', .18, 1, 1], ['pistolet', .07, 1, 1]] },
  loup: { n: 'Loup', hp: 50, dmg: 9, v: 5.2, det: 8, spd: 1, xp: 20, reach: 1.4, q: 1, loot: [['viande', 1, 1, 2], ['cuir', .8, 1, 2]] },
  cerf: { n: 'Cerf', hp: 40, dmg: 0, v: 5.2, det: 6, spd: 9, xp: 12, reach: 0, q: 1, flee: 1, loot: [['viande', 1, 2, 3], ['cuir', .9, 1, 2]] },
};
export const ZO = {
  base: { n: 'La Ferme', s: 46, x: 47, y: 58, d: 'Ton refuge.' },
  bois: { n: 'Bois des Châtaigniers', s: 64, x: 23, y: 36, risk: 1, d: 'Zone calme. Bois, fibres, baies et cerfs. Quelques cendreux.', en: { cendreux: 8, cerf: 4 }, marche: 20, cout: 10 },
  carriere: { n: 'Carrière de Granit', s: 64, x: 77, y: 31, risk: 2, d: 'Zone dangereuse. Minerai de fer et bonnes caisses. Loups, coureurs et un colosse.', en: { cendreux: 6, coureur: 5, loup: 3, colosse: 1 }, marche: 30, cout: 15 },
};
export const LOOT = {
  van: [['conserve', 1, 1, 2], ['eau', 1, 1, 2], ['tissu', 1, 2, 4], ['corde', .8, 1, 2], ['bandage', .7, 1, 2], ['graine', .7, 1, 3], ['bonnet', .3, 1, 1]],
  caisse1: [['tissu', .7, 1, 3], ['corde', .6, 1, 2], ['clou', .5, 2, 4], ['conserve', .6, 1, 1], ['eau', .6, 1, 1], ['graine', .5, 1, 3], ['ferraille', .5, 1, 3], ['gourdin', .2, 1, 1]],
  caisse2: [['ferraille', .9, 2, 5], ['lingot', .7, 1, 3], ['clou', .8, 2, 6], ['cuir', .6, 1, 3], ['planche', .6, 2, 5], ['bandage', .5, 1, 2], ['conserve', .5, 1, 2], ['trousse', .2, 1, 1], ['batte', .18, 1, 1], ['pistolet', .08, 1, 1]],
};
export const Q = [
  { t: 'Ramasse 3 morceaux de bois', h: 'Approche-toi des branches au sol et appuie sur Agir.', k: 'g_bois', n: 3 }, { t: 'Ramasse 3 pierres', h: 'Des cailloux traînent autour de la ferme.', k: 'g_pierre', n: 3 },
  { t: 'Fabrique une hachette', h: 'Ouvre Plans, puis Outils.', k: 'f_hachette', n: 1 }, { t: 'Fabrique une pioche', h: 'Elle sert à casser les rochers.', k: 'f_pioche', n: 1 },
  { t: 'Récolte 15 bois au total', h: 'Garde la hachette sur toi et reste appuyé sur Agir près d’un arbre.', k: 'g_bois', n: 15 }, { t: 'Pose 4 sols', h: 'Appuie sur Bâtir, choisis Sol et touche les cases.', k: 'b_sol', n: 4 },
  { t: 'Installe un feu de camp', h: 'Dans Bâtir. Il se pose à côté du sol, sur la terre.', k: 'b_feu', n: 1 }, { t: 'Rejoins le Bois des Châtaigniers', h: 'Marche jusqu’à la limite du terrain pour ouvrir la carte.', k: 'v_bois', n: 1 },
  { t: 'Fouille une caisse ou une épave', h: 'Le camping-car abandonné est un bon début.', k: 'fouille', n: 1 }, { t: 'Élimine 3 cendreux', h: 'Accroupi et dans leur dos, le premier coup fait trois fois plus mal.', k: 'k_cendreux', n: 3 },
  { t: 'Fais griller une viande', h: 'Chasse un cerf, puis utilise le feu de camp à la ferme.', k: 'm_viandec', n: 1 }, { t: 'Monte 8 murs', h: 'Ils se posent sur le bord des cases de sol.', k: 'b_mur', n: 8 }, { t: 'Pose une porte', h: 'Il faut une corde : 4 fibres.', k: 'b_porte', n: 1 },
  { t: 'Installe un coffre', h: 'Apprends le plan avec tes points, puis pose-le sur un sol.', k: 'b_coffre', n: 1 }, { t: 'Installe un établi', h: 'Il transforme le bois en planches.', k: 'b_menuisier', n: 1 },
  { t: 'Explore la Carrière de Granit', h: 'Emporte une bonne arme, des soins et une pioche.', k: 'v_carriere', n: 1 }, { t: 'Fonds un lingot de fer', h: 'Il faut un four et du minerai de la carrière.', k: 'm_lingot', n: 1 }, { t: 'Repousse une horde', h: 'Renforce tes murs en pierre avant son arrivée.', k: 'horde', n: 1 },
];
export const xpFor = (l) => Math.round(38 * Math.pow(l, 1.32));

// ================= Version 1 : contenu étendu =================
Object.assign(IT, {
  acier: { n: 'Acier', st: 20 }, poudre: { n: 'Poudre', st: 20 }, herbe: { n: 'Herbe médicinale', st: 20 }, essence: { n: "Bidon d'essence", st: 5, d: 'Un bidon par trajet à moto.' }, ressort: { n: 'Ressort', st: 20 },
  fragment: { n: 'Morceau de code', st: 4, d: 'Chaque morceau révèle un chiffre du code du souterrain.' }, roue: { n: 'Roue de moto', st: 2 }, moteur: { n: 'Moteur', st: 1 }, reservoir: { n: 'Réservoir', st: 1 }, guidon: { n: 'Guidon', st: 1 },
  champi: { n: 'Cèpe', st: 20, eat: { f: 9, s: 2, h: 1 } }, soupe: { n: 'Soupe aux herbes', st: 5, eat: { f: 24, s: 26, h: 45 } },
  arc: { n: 'Arc', st: 1, dur: 45, slot: 'arme', dmg: 20, spd: .95, reach: 9.5, gun: 1, muet: 1, d: 'Silencieux : idéal accroupi.' }, sabre: { n: 'Sabre', st: 1, dur: 110, slot: 'arme', dmg: 34, spd: .55, reach: 2 }, masse: { n: 'Masse de carrier', st: 1, dur: 100, slot: 'arme', dmg: 52, spd: 1.15, reach: 2.1, zone: 1, d: 'Frappe tout ce qui est devant.' },
  fusil: { n: 'Fusil à pompe', st: 1, dur: 26, slot: 'arme', dmg: 62, spd: 1.05, reach: 6.5, gun: 1, zone: 1, d: 'Touche plusieurs ennemis groupés.' }, carabine: { n: 'Carabine', st: 1, dur: 55, slot: 'arme', dmg: 58, spd: .75, reach: 14, gun: 1 },
  cocktail: { n: 'Cocktail incendiaire', st: 5, jet: 1, d: 'À ranger en poche. Brûle une zone pendant 5 secondes.' },
  casque3: { n: 'Casque lourd', st: 1, dur: 220, slot: 'tete', arm: 14 }, gilet3: { n: 'Armure de plaques', st: 1, dur: 260, slot: 'torse', arm: 24 }, pantalon3: { n: 'Jambières blindées', st: 1, dur: 260, slot: 'jambes', arm: 16 }, bottes3: { n: 'Bottes blindées', st: 1, dur: 260, slot: 'pieds', arm: 11 },
});
PL.push(
  { id: 'arc', c: 'Armes', need: { bois: 8, corde: 3, cuir: 1 }, lv: 4, pt: 2 }, { id: 'sabre', c: 'Armes', need: { acier: 5, cuir: 2, planche: 1 }, lv: 12, pt: 4 }, { id: 'masse', c: 'Armes', need: { acier: 6, moellon: 4, bois: 4 }, lv: 14, pt: 4 },
  { id: 'fusil', c: 'Armes', need: { acier: 6, ressort: 3, planche: 4, poudre: 5 }, lv: 15, pt: 5 }, { id: 'carabine', c: 'Armes', need: { acier: 9, ressort: 4, planche: 4, poudre: 6 }, lv: 18, pt: 6 }, { id: 'cocktail', q: 2, c: 'Armes', need: { vide: 2, essence: 1, tissu: 1 }, lv: 9, pt: 2 },
  { id: 'sac2', c: 'Vêtements', need: { cuir: 8, tissu: 8, corde: 5 }, lv: 7, pt: 3 }, { id: 'sac3', c: 'Vêtements', need: { cuir: 14, tissu: 14, acier: 3, ressort: 2 }, lv: 13, pt: 5 },
  { id: 'casque3', c: 'Vêtements', need: { acier: 4, cuir: 3 }, lv: 13, pt: 3 }, { id: 'gilet3', c: 'Vêtements', need: { acier: 8, cuir: 6, tissu: 4 }, lv: 15, pt: 5 }, { id: 'pantalon3', c: 'Vêtements', need: { acier: 5, cuir: 5 }, lv: 14, pt: 3 }, { id: 'bottes3', c: 'Vêtements', need: { acier: 3, cuir: 4 }, lv: 14, pt: 3 },
  { id: 'ressort', c: 'Matériaux', need: { acier: 1, ferraille: 2 }, lv: 12, pt: 2 },
);
Object.assign(BT, {
  malle: { n: 'Grande malle', need: { planche: 10, clou: 6 }, lv: 5, pt: 2, k: 'st', hp: 140, sol: 1, cof: 30 }, cfer: { n: 'Coffre en métal', need: { acier: 5, lingot: 6, clou: 8 }, lv: 12, pt: 4, k: 'st', hp: 320, sol: 1, cof: 40 },
  lit: { n: 'Lit', need: { planche: 6, tissu: 6 }, lv: 4, pt: 1, k: 'st', hp: 60, sol: 1 }, piege: { n: 'Piège à pieux', need: { bois: 6, corde: 1 }, lv: 5, pt: 2, k: 'st', hp: 130, plat: 1 }, torche: { n: 'Torche', need: { bois: 3, tissu: 1 }, lv: 2, pt: 1, k: 'st', hp: 30, plat: 1 },
  forge: { n: 'Forge', need: { moellon: 12, lingot: 6, cuir: 2 }, lv: 9, pt: 3, k: 'st', hp: 160, sol: 1 }, armurier: { n: "Table d'armurier", need: { planche: 10, lingot: 8, clou: 6 }, lv: 9, pt: 3, k: 'st', hp: 120, sol: 1 }, herbo: { n: 'Table aux herbes', need: { planche: 6, corde: 2, vide: 2 }, lv: 6, pt: 2, k: 'st', hp: 80, sol: 1 },
  niche: { n: 'Niche', need: { planche: 6, clou: 4 }, lv: 5, pt: 1, k: 'st', hp: 60, un: 1 }, radio: { n: 'Radio', need: { ferraille: 10, lingot: 4, clou: 6 }, lv: 7, pt: 2, k: 'st', hp: 60, sol: 1, un: 1 }, moto: { n: 'Moto', need: { ferraille: 15, lingot: 10, corde: 3 }, lv: 8, pt: 3, k: 'st', hp: 300, un: 1 },
  table: { n: 'Table et chaises', need: { planche: 5 }, lv: 3, pt: 1, k: 'st', hp: 40, sol: 1, deco: 1 }, tapis: { n: 'Tapis', need: { tissu: 4 }, lv: 3, pt: 1, k: 'st', hp: 20, sol: 1, plat: 1, deco: 1 },
});
BT.coffre.cof = 20;
JOB.feu.push({ id: 'soupe', need: { herbe: 2, champi: 2, eau: 1 }, s: 25 }); JOB.forge = [{ id: 'acier', need: { lingot: 2, charbon: 2 }, s: 20 }]; JOB.armurier = [{ id: 'poudre', q: 2, need: { charbon: 1, minerai: 1 }, s: 12 }, { id: 'cocktail', need: { vide: 1, essence: 1, tissu: 1 }, s: 10 }]; JOB.herbo = [{ id: 'bandage', need: { herbe: 2, tissu: 1 }, s: 8 }, { id: 'trousse', need: { herbe: 4, bandage: 1 }, s: 20 }];
export const MOTO = { roue: 2, moteur: 1, reservoir: 1, guidon: 1 };
const L = (...a) => a;
Object.assign(EN, {
  cracheur: { n: 'Cracheur', hp: 62, dmg: 12, v: 1.7, det: 9, spd: 1.9, xp: 32, reach: 7.5, tir: 1, loot: [L('tissu', .6, 1, 2), L('vide', .5, 1, 2), L('poudre', .25, 1, 2), L('essence', .1, 1, 1)] }, hurleur: { n: 'Hurleur', hp: 70, dmg: 8, v: 2.6, det: 11, spd: 1.2, xp: 40, reach: 1.4, cri: 1, loot: [L('cuir', .7, 1, 2), L('ressort', .2, 1, 1), L('bandage', .5, 1, 2)] },
  pillard: { n: 'Pillard', hp: 95, dmg: 14, v: 3.3, det: 9, spd: .95, xp: 38, reach: 1.7, hum: 1, loot: [L('conserve', .6, 1, 2), L('bandage', .5, 1, 2), L('ferraille', .7, 2, 4), L('machette', .15, 1, 1), L('veste', .2, 1, 1), L('poudre', .3, 1, 3), L('essence', .25, 1, 1)] },
  gardien: { n: 'Le Gardien', hp: 1100, dmg: 30, v: 1.9, det: 12, spd: 1.7, xp: 500, reach: 2.2, boss: 1, c: 0xd8a23a, loot: [L('acier', 1, 6, 10), L('ressort', 1, 3, 5), L('fusil', .5, 1, 1), L('moteur', 1, 1, 1), L('gilet3', .3, 1, 1), L('trousse', 1, 2, 3), L('sac3', .2, 1, 1)] },
  brasier: { n: 'Le Brasier', hp: 1900, dmg: 36, v: 2.1, det: 13, spd: 1.6, xp: 1200, reach: 2.4, boss: 1, c: 0xff6a2a, loot: [L('acier', 1, 10, 16), L('carabine', .7, 1, 1), L('sabre', .7, 1, 1), L('gilet3', .6, 1, 1), L('casque3', .6, 1, 1), L('trousse', 1, 3, 3)] },
});
EN.colosse.loot.push(L('reservoir', .15, 1, 1), L('roue', .15, 1, 1));
Object.assign(ZO.base, { x: 44, y: 62 }); Object.assign(ZO.bois, { x: 17, y: 40 }); Object.assign(ZO.carriere, { x: 70, y: 40 });
Object.assign(ZO, {
  marais: { n: 'Étang Noir', bi: 'marais', s: 60, x: 14, y: 84, risk: 2, d: 'Herbes, cèpes et cracheurs. On y entend un chien.', en: { cendreux: 6, cracheur: 4, coureur: 2, cerf: 2 }, marche: 26, cout: 14 },
  hameau: { n: 'Hameau des Cendres', bi: 'hameau', s: 66, x: 80, y: 82, risk: 3, d: 'Maisons à fouiller, pièces de moto et morceaux de code. Très infesté.', en: { cendreux: 11, coureur: 6, cracheur: 3, hurleur: 2, colosse: 1 }, pos: { colosse: [0, -8] }, marche: 36, cout: 20 },
  souterrain: { n: 'Le Souterrain', bi: 'carriere', s: 34, x: 44, y: 17, risk: 3, d: 'Une trappe blindée, un clavier, trois niveaux.', en: { cendreux: 4 }, marche: 28, cout: 15 },
  barrage: { n: 'Barrage des Combes', bi: 'barrage', s: 60, x: 89, y: 15, risk: 3, d: 'Trop loin à pied : il faut la moto. C’est de là que vient la cendre.', en: { cendreux: 6, coureur: 6, cracheur: 4, hurleur: 1, colosse: 2, brasier: 1 }, pos: { brasier: [0, -13], colosse: [9, 0] }, moto: 1, marche: 60, cout: 100 },
  b1: { n: 'Souterrain, niveau 1', bi: 'bunker', s: 36, hid: 1, en: { cendreux: 9, coureur: 4 } }, b2: { n: 'Souterrain, niveau 2', bi: 'bunker', s: 36, hid: 1, en: { coureur: 6, cracheur: 4, hurleur: 1 } }, b3: { n: 'Souterrain, niveau 3', bi: 'bunker', s: 36, hid: 1, en: { cracheur: 3, coureur: 4, gardien: 1 }, pos: { gardien: [12, -11] } },
  convoi: { n: 'Convoi accidenté', bi: 'base', s: 42, x: 62, y: 63, ev: 1, risk: 2, d: 'Un camion renversé. Ferraille, essence, pièces de moto.', en: { cendreux: 6, coureur: 3 }, marche: 18, cout: 8 }, largage: { n: 'Largage', bi: 'bois', s: 42, x: 30, y: 17, ev: 1, risk: 2, d: 'Un parachute est tombé. Tout le monde l’a vu.', en: { cendreux: 5, coureur: 3, cracheur: 1 }, marche: 18, cout: 8 },
  refuge: { n: 'Refuge de pillards', bi: 'base', s: 42, x: 30, y: 84, ev: 1, risk: 3, d: 'Une base ennemie à piller. Porte barricadée : prends une hachette.', en: { pillard: 5 }, pos: { pillard: 0 }, marche: 20, cout: 10 }, marchand: { n: 'Marchand ambulant', bi: 'bois', s: 30, x: 62, y: 86, ev: 1, risk: 0, d: 'Il troque. Zone sûre.', en: {}, marche: 14, cout: 6 },
});
Object.assign(LOOT, {
  maison: [L('conserve', .7, 1, 2), L('tissu', .7, 2, 4), L('eau', .5, 1, 2), L('bandage', .5, 1, 2), L('fragment', .3, 1, 1), L('essence', .3, 1, 1), L('ressort', .25, 1, 2), L('cuir', .4, 1, 3), L('guidon', .14, 1, 1), L('roue', .14, 1, 1), L('sac', .1, 1, 1), L('arc', .12, 1, 1)],
  marais: [L('fragment', .4, 1, 1), L('herbe', .8, 2, 4), L('corde', .7, 1, 3), L('cuir', .5, 1, 3), L('essence', .35, 1, 1), L('roue', .15, 1, 1), L('batte', .2, 1, 1)],
  convoi: [L('ferraille', 1, 4, 8), L('essence', .9, 1, 2), L('roue', .4, 1, 1), L('reservoir', .25, 1, 1), L('guidon', .25, 1, 1), L('lingot', .7, 2, 5), L('clou', .8, 3, 8), L('fragment', .35, 1, 1)], largage: [L('trousse', 1, 1, 2), L('conserve', 1, 2, 3), L('acier', .8, 1, 4), L('poudre', .7, 2, 5), L('pistolet', .5, 1, 1), L('gilet', .35, 1, 1), L('fragment', .5, 1, 1), L('cocktail', .6, 1, 2), L('reservoir', .2, 1, 1)],
  refuge: [L('planche', .8, 4, 10), L('lingot', .8, 3, 7), L('moellon', .6, 4, 10), L('cuir', .6, 2, 5), L('tissu', .7, 3, 6), L('acier', .4, 1, 3), L('machette', .2, 1, 1), L('fragment', .25, 1, 1), L('moteur', .08, 1, 1)],
  b1: [L('acier', .7, 1, 3), L('ferraille', .9, 3, 6), L('ressort', .5, 1, 2), L('poudre', .6, 1, 4), L('conserve', .7, 1, 2), L('bandage', .6, 1, 2), L('essence', .4, 1, 1)], b2: [L('acier', .9, 2, 4), L('ressort', .7, 1, 3), L('poudre', .7, 2, 5), L('trousse', .5, 1, 1), L('pistolet', .3, 1, 1), L('casque', .3, 1, 1), L('cocktail', .5, 1, 2), L('reservoir', .2, 1, 1)], b3: [L('acier', 1, 3, 6), L('ressort', .9, 2, 4), L('fusil', .25, 1, 1), L('casque3', .2, 1, 1), L('bottes3', .2, 1, 1), L('trousse', .8, 1, 2), L('moteur', .25, 1, 1)],
  barrage: [L('acier', 1, 3, 6), L('ressort', .8, 1, 3), L('poudre', .9, 3, 6), L('fusil', .2, 1, 1), L('masse', .2, 1, 1), L('trousse', .7, 1, 2), L('essence', .8, 1, 2)],
});
Q.push(
  { t: 'Agrandis ton sac', h: 'Apprends et fabrique le Sac à dos, puis des modèles plus grands.', k: 'sacs', n: 1 }, { t: 'Construis un second coffre', h: 'Touche un coffre déjà posé pour empiler le nouveau dessus, jusqu’à trois.', k: 'cofs', n: 2 }, { t: 'Explore l’Étang Noir', h: 'Les cracheurs attaquent de loin : bouge sans arrêt.', k: 'v_marais', n: 1 }, { t: 'Apprivoise le chien', h: 'Il est à l’Étang Noir. Apporte 2 viandes grillées.', k: 'chien', n: 1 },
  { t: 'Rejoins un événement sur la carte', h: 'Convoi, largage, refuge, marchand : ils ne durent qu’un quart d’heure.', k: 'event', n: 1 }, { t: 'Installe une forge et fonds 5 aciers', h: 'Il faut des lingots et du charbon de bois.', k: 'm_acier', n: 5 }, { t: 'Fouille le Hameau des Cendres', h: 'On y trouve des pièces de moto et des morceaux de code.', k: 'v_hameau', n: 1 },
  { t: 'Ouvre le Souterrain', h: 'Chaque morceau de code révèle un chiffre. Le dernier peut se deviner.', k: 'bunker', n: 1 }, { t: 'Atteins le niveau 3 du Souterrain', h: 'Prévois soins, armure et arme à distance.', k: 'v_b3', n: 1 }, { t: 'Abats le Gardien', h: 'Quand un cercle rouge apparaît sous tes pieds, sors-en vite.', k: 'k_gardien', n: 1 }, { t: 'Termine la moto', h: 'Pose-la depuis Bâtir, puis ajoute 2 roues, moteur, réservoir et guidon.', k: 'moto', n: 1 }, { t: 'Rejoins le Barrage des Combes', h: 'Un bidon d’essence par trajet.', k: 'v_barrage', n: 1 }, { t: 'Éteins le Brasier', h: 'La source de la cendre.', k: 'k_brasier', n: 1 },
);
export const TAL = { force: ['Poigne', '+8 % de dégâts au corps à corps'], tireur: ['Œil sûr', '+8 % de dégâts à distance'], cuirasse: ['Peau dure', '−6 % de dégâts reçus'], endurci: ['Endurci', '+10 de santé maximale'], jambes: ['Bonnes jambes', '+5 % de vitesse'], outils: ['Main légère', 'Outils et armes s’usent 15 % moins vite'], estomac: ['Petit appétit', 'Faim et soif −12 %'], fouine: ['Fouineur', 'Plus d’objets dans les caisses'], discret: ['Pas de loup', 'Repéré de 12 % moins loin'], medic: ['Guérisseur', 'Soins +20 %'], dresseur: ['Dresseur', 'Le chien fait 35 % de dégâts en plus'], bucheron: ['Bras de carrier', 'Une chance sur sept de récolter double'] };
export const NOTES = [
  ['Carnet mouillé', 'Jour 4. Le ciel est resté gris toute la journée. Marcel dit que c’est un feu de forêt. Il n’y a pas une forêt qui brûle quatre jours sans fumée.'], ['Mot sur un frigo', 'Suis partie chez ta mère. Ne sors pas sans masque. Ne laisse pas entrer Paul, même s’il parle encore comme lui.'], ['Bon de livraison', 'Barrage des Combes, accès de service. 40 fûts, contenu non précisé. Signature obligatoire. Ne pas stocker près d’une source de chaleur.'],
  ['Cahier d’écolier', 'La maîtresse a dit qu’on ne viendrait plus. Elle avait les yeux orange. J’ai trouvé ça joli.'], ['Journal du puisatier', 'L’eau du puits est bonne. Celle de l’étang, non : les bêtes qui y boivent se mettent à cracher.'], ['Ordre de service', 'Le personnel du Souterrain sera confiné jusqu’à nouvel ordre. Le code change après chaque incident. Il y a eu six incidents.'],
  ['Lettre jamais postée', 'Ils ne sont pas morts. Ils sont vides, comme une cheminée éteinte, et quelque chose tout au fond reste rouge.'], ['Rapport technique', 'Le four du barrage s’auto-alimente. Extinction impossible depuis la salle de commande. Quelqu’un devra descendre jusqu’à lui.'], ['Page arrachée', 'Le Gardien était notre chef d’équipe. Il a fermé la porte de l’intérieur pour nous laisser sortir. Il la garde toujours.'], ['Dernière page', 'Si tu lis ceci, c’est que tu as survécu plus longtemps que nous. Prends la moto. Va au barrage. Éteins-le.'],
];
export const CONTR = [['k_cendreux', 12, 'Élimine 12 cendreux', { conserve: 3, bandage: 3 }], ['k_coureur', 6, 'Élimine 6 coureurs', { acier: 2, cuir: 4 }], ['g_bois', 60, 'Récolte 60 bois', { clou: 15, corde: 4 }], ['g_pierre', 50, 'Récolte 50 pierres', { lingot: 6 }], ['g_minerai', 30, 'Récolte 30 minerais', { acier: 4 }], ['k_cerf', 3, 'Chasse 3 cerfs', { trousse: 1, graine: 6 }], ['k_cracheur', 5, 'Élimine 5 cracheurs', { essence: 2, poudre: 4 }], ['k_colosse', 1, 'Abats un colosse', { ressort: 4, trousse: 1 }], ['fouille', 8, 'Fouille 8 caisses ou corps', { tissu: 8, cuir: 4 }], ['event', 2, 'Rejoins 2 événements', { fragment: 1, essence: 1 }], ['k_loup', 4, 'Élimine 4 loups', { cuir: 6, bandage: 2 }]];
export const TROC = [[{ cuir: 5 }, { essence: 1 }], [{ planche: 12 }, { acier: 3 }], [{ viandec: 4 }, { fragment: 1 }], [{ lingot: 8 }, { roue: 1 }], [{ acier: 5 }, { guidon: 1 }], [{ tissu: 10 }, { trousse: 2 }], [{ ferraille: 15 }, { ressort: 4 }], [{ acier: 8 }, { reservoir: 1 }], [{ herbe: 8 }, { cocktail: 3 }], [{ conserve: 4 }, { poudre: 6 }], [{ acier: 12, ressort: 4 }, { moteur: 1 }], [{ cuir: 12, tissu: 6 }, { sac2: 1 }]];
// ================= Version 2 =================
Object.assign(IT, {
  mvisee: { n: 'Viseur', st: 9, mod: 'tir', d: 'Arme à distance : portée +25 %, dégâts +10 %.' }, msil: { n: 'Silencieux', st: 9, mod: 'tir', d: 'Arme à distance : les tirs n’attirent plus personne.' }, mcharg: { n: 'Chargeur rapide', st: 9, mod: 'tir', d: 'Arme à distance : cadence +35 %.' }, mlame: { n: 'Lame affûtée', st: 9, mod: 'melee', d: 'Corps à corps : dégâts +20 %.' }, mmanche: { n: 'Manche renforcé', st: 9, mod: 'tous', d: 'Toute arme : deux fois moins d’usure.' },
  mitrail: { n: 'Pistolet-mitrailleur', st: 1, dur: 180, slot: 'arme', dmg: 17, spd: .15, reach: 9, gun: 1 }, arbalete: { n: 'Arbalète', st: 1, dur: 70, slot: 'arme', dmg: 64, spd: 1.15, reach: 12, gun: 1, muet: 1, d: 'Silencieuse et précise.' }, tronco: { n: 'Tronçonneuse', st: 1, dur: 260, slot: 'arme', dmg: 25, spd: .2, reach: 2, zone: 1, tool: 'hache', d: 'Découpe tout, arbres compris.' },
  masque: { n: 'Masque à gaz', st: 1, dur: 150, slot: 'tete', arm: 9, filtre: 1, d: 'Protège des spores, divise l’acide par deux.' }, badge: { n: 'Badge du laboratoire', st: 9, d: 'Ouvre le Laboratoire pour 24 heures.' }, pneu: { n: 'Pneu large', st: 9 }, treuil: { n: 'Treuil', st: 9 }, composant: { n: 'Composant électrique', st: 20 }, batterie: { n: 'Batterie', st: 9 },
});
PL.push(
  { id: 'composant', c: 'Matériaux', need: { ferraille: 4, lingot: 1 }, lv: 8, pt: 2 }, { id: 'batterie', c: 'Matériaux', need: { composant: 3, acier: 1, vide: 1 }, lv: 12, pt: 2 }, { id: 'masque', c: 'Vêtements', need: { cuir: 5, composant: 2, charbon: 6 }, lv: 9, pt: 2 },
  { id: 'arbalete', c: 'Armes', need: { acier: 5, corde: 6, planche: 5, ressort: 2 }, lv: 13, pt: 4 }, { id: 'mitrail', c: 'Armes', need: { acier: 10, ressort: 6, composant: 3, poudre: 10 }, lv: 20, pt: 6 }, { id: 'tronco', c: 'Armes', need: { acier: 8, composant: 4, essence: 2, moteur: 1 }, lv: 19, pt: 6 },
  { id: 'mvisee', c: 'Améliorations', need: { composant: 3, lingot: 3 }, lv: 11, pt: 2 }, { id: 'msil', c: 'Améliorations', need: { acier: 3, tissu: 4 }, lv: 11, pt: 2 }, { id: 'mcharg', c: 'Améliorations', need: { ressort: 4, acier: 3 }, lv: 14, pt: 3 }, { id: 'mlame', c: 'Améliorations', need: { acier: 4, moellon: 3 }, lv: 10, pt: 2 }, { id: 'mmanche', c: 'Améliorations', need: { cuir: 4, corde: 4, lingot: 2 }, lv: 10, pt: 2 },
);
Object.assign(BT, {
  gene: { n: 'Générateur', need: { acier: 4, composant: 4, ferraille: 10 }, lv: 9, pt: 3, k: 'st', hp: 160, prod: 20 }, solaire: { n: 'Panneau solaire', need: { composant: 6, lingot: 6, batterie: 1 }, lv: 13, pt: 3, k: 'st', hp: 90, prod: 8 }, tourelle: { n: 'Tourelle', need: { acier: 8, composant: 4, ressort: 3 }, lv: 12, pt: 4, k: 'st', hp: 260, conso: 5, libre: 1 },
  projo: { n: 'Projecteur', need: { lingot: 4, composant: 2 }, lv: 9, pt: 1, k: 'st', hp: 80, conso: 2, libre: 1 }, recycleur: { n: 'Recycleur', need: { acier: 6, composant: 5, lingot: 6 }, lv: 11, pt: 3, k: 'st', hp: 160, sol: 1, conso: 4 }, quad: { n: 'Quad', need: { ferraille: 20, acier: 6, corde: 4 }, lv: 14, pt: 3, k: 'st', hp: 320, un: 1 },
});
export const QUAD = { pneu: 4, moteur: 1, batterie: 1, treuil: 1 };
Object.assign(EN, {
  nid: { n: 'Nid de cendre', hp: 240, dmg: 0, v: 0, det: 0, spd: 9, xp: 70, reach: 0, nid: 1, loot: [L('composant', .8, 1, 3), L('mvisee', .12, 1, 1), L('mlame', .15, 1, 1), L('pneu', .3, 1, 1), L('poudre', .6, 2, 5)] },
  matriarche: { n: 'La Matriarche', hp: 2300, dmg: 34, v: 2, det: 14, spd: 1.5, xp: 1400, reach: 2.3, boss: 1, loot: [L('acier', 1, 10, 18), L('mitrail', .5, 1, 1), L('arbalete', .6, 1, 1), L('mcharg', .8, 1, 2), L('mvisee', .8, 1, 2), L('masque', .6, 1, 1), L('composant', 1, 6, 12)] },
  ancien: { n: 'L’Ancien', hp: 3000, dmg: 42, v: 2.2, det: 14, spd: 1.7, xp: 1800, reach: 2.6, boss: 1, loot: [L('acier', 1, 14, 22), L('tronco', .55, 1, 1), L('masse', .6, 1, 1), L('gilet3', .7, 1, 1), L('pantalon3', .7, 1, 1), L('mmanche', .9, 1, 2), L('mlame', .9, 1, 2), L('composant', 1, 8, 14)] },
});
EN.gardien.loot.push(L('badge', 1, 1, 1)); EN.pillard.loot.push(L('composant', .4, 1, 2)); EN.colosse.loot.push(L('treuil', .12, 1, 1), L('pneu', .2, 1, 1));
Object.assign(ZO, {
  infest: { n: 'Ferme infestée', bi: 'hameau', s: 56, x: 91, y: 50, risk: 3, spore: 1, d: 'Air chargé de spores : masque à gaz conseillé. Détruis les nids, sinon les cendreux reviennent sans fin.', en: { nid: 4, cendreux: 7, coureur: 3, cracheur: 2 }, pos: { nid: 0 }, marche: 38, cout: 22 },
  labo: { n: 'Laboratoire', bi: 'carriere', s: 34, x: 66, y: 16, risk: 3, d: 'Second bunker. Il faut un badge, que porte le Gardien du Souterrain.', en: { coureur: 4, hurleur: 1 }, marche: 34, cout: 20 },
  l1: { n: 'Laboratoire, niveau 1', bi: 'labo', s: 36, hid: 1, en: { coureur: 6, cracheur: 5, hurleur: 1 } }, l2: { n: 'Laboratoire, niveau 2', bi: 'labo', s: 36, hid: 1, spore: 1, en: { cracheur: 4, colosse: 2, matriarche: 1 }, pos: { matriarche: [12, -11] } },
  tourbiere: { n: 'Tourbière', bi: 'marais', s: 64, x: 48, y: 89, risk: 3, quad: 1, d: 'Impraticable sans quad. L’Ancien y dort sous la vase.', en: { cendreux: 6, cracheur: 6, hurleur: 1, colosse: 2, loup: 4, ancien: 1 }, pos: { ancien: [0, -16] }, marche: 50, cout: 100 },
});
Object.assign(LOOT, {
  infest: [L('composant', .9, 2, 5), L('pneu', .3, 1, 1), L('conserve', .7, 1, 3), L('graine', .8, 3, 8), L('essence', .5, 1, 2), L('mmanche', .15, 1, 1), L('mlame', .15, 1, 1), L('sabre', .1, 1, 1), L('trousse', .4, 1, 1)], l1: [L('composant', 1, 3, 6), L('batterie', .4, 1, 1), L('acier', .9, 2, 5), L('mvisee', .2, 1, 1), L('msil', .2, 1, 1), L('mcharg', .15, 1, 1), L('trousse', .7, 1, 2), L('casque3', .15, 1, 1), L('pistolet', .3, 1, 1)],
  l2: [L('composant', 1, 4, 8), L('batterie', .6, 1, 2), L('acier', 1, 4, 8), L('mcharg', .25, 1, 1), L('mvisee', .25, 1, 1), L('carabine', .25, 1, 1), L('gilet3', .2, 1, 1), L('arbalete', .2, 1, 1), L('treuil', .3, 1, 1)], tourbiere: [L('acier', 1, 4, 9), L('composant', .9, 3, 6), L('treuil', .4, 1, 1), L('fusil', .25, 1, 1), L('masse', .25, 1, 1), L('mlame', .3, 1, 1), L('herbe', .8, 4, 9), L('trousse', .7, 1, 2)],
});
LOOT.hameau0 = 0; delete LOOT.hameau0; LOOT.maison.push(L('composant', .35, 1, 2), L('pneu', .1, 1, 1)); LOOT.convoi.push(L('pneu', .45, 1, 2), L('composant', .7, 2, 4), L('treuil', .2, 1, 1), L('batterie', .3, 1, 1)); LOOT.largage.push(L('mvisee', .2, 1, 1), L('mcharg', .2, 1, 1), L('mitrail', .08, 1, 1)); LOOT.refuge.push(L('composant', .6, 2, 4), L('msil', .15, 1, 1));
Q.push(
  { t: 'Installe un générateur', h: 'Il faut des composants électriques. Un bidon d’essence donne 20 minutes de courant.', k: 'b_gene', n: 1 }, { t: 'Installe une tourelle', h: 'Alimente-la en courant, puis charge-la en poudre.', k: 'b_tourelle', n: 1 }, { t: 'Repousse des pillards à la ferme', h: 'Ils visent tes coffres. Abats-les avant qu’ils ne s’enfuient.', k: 'raid', n: 1 }, { t: 'Améliore une arme', h: 'Sac, touche une arme, puis Modifier.', k: 'mods', n: 1 },
  { t: 'Détruis 4 nids', h: 'À la Ferme infestée. Porte un masque à gaz.', k: 'k_nid', n: 4 }, { t: 'Entre dans le Laboratoire', h: 'Le Gardien du Souterrain porte le badge.', k: 'v_l1', n: 1 }, { t: 'Abats la Matriarche', h: 'Elle appelle des renforts : garde de quoi brûler un groupe.', k: 'k_matriarche', n: 1 }, { t: 'Fais naître un chiot', h: 'Deux chiens de niveau 3, une niche, dix minutes.', k: 'chiot', n: 1 }, { t: 'Termine le quad', h: 'Quatre pneus larges, moteur, batterie et treuil.', k: 'quad', n: 1 }, { t: 'Abats l’Ancien', h: 'Au fond de la Tourbière.', k: 'k_ancien', n: 1 },
);
export const RAR = ['Commun', 'Rare', 'Épique', 'Légendaire'], RM = [1, 1.15, 1.32, 1.55];
export const ROBES = [['Fauve', 0xa8733c, 0xead7b0], ['Noir', 0x34302d, 0x9a8468], ['Gris', 0x77787a, 0xc9c7c0], ['Sable', 0xc9a978, 0xf0e4cc], ['Roux', 0x8f4a26, 0xe8c49a], ['Blanc', 0xd9d4c8, 0xf4f0e6]];
export const TRAITS = { mord: ['Mordant', 'dégâts +30 %'], porte: ['Porteur', '5 places de sac en plus'], flair: ['Flair', 'plus d’objets dans les caisses'], garde: ['Discret', 'tu es repéré de moins loin'], vif: ['Vif', 'tu cours 8 % plus vite'] };
export const NOMS = ['Filou', 'Cendre', 'Ficelle', 'Orage', 'Caramel', 'Brume', 'Tison', 'Mousse', 'Gribouille', 'Puck', 'Réglisse', 'Écho'];
export const CADO = [{ bandage: 3, conserve: 2 }, { lingot: 6, cuir: 4 }, { essence: 2, composant: 3 }, { trousse: 2, poudre: 6 }, { acier: 6, ressort: 2 }, { fragment: 2, cocktail: 3 }, { rare: ['carabine', 2] }];
export const SAISON = [{ conserve: 5 }, { lingot: 10 }, { trousse: 2 }, { composant: 5 }, { rare: ['machette', 1] }, { essence: 4 }, { acier: 10 }, { cocktail: 5 }, { ressort: 6 }, { rare: ['gilet', 2] }, { fragment: 4 }, { batterie: 2 }, { mvisee: 1 }, { acier: 16 }, { rare: ['fusil', 2] }, { badge: 1 }, { mlame: 1, mmanche: 1 }, { rare: ['casque3', 2] }, { rare: ['sabre', 3] }, { rare: ['gilet3', 3] }];
export const PALIER = 450;
// aucune limite de quantité par article (sauf objets qui s'usent)
for (const k in IT) if (!IT[k].dur && !IT[k].slot) IT[k].st = Infinity;
// quatre niveaux : bois, pierre, métal, acier
export const NIV = ['bois', 'pierre', 'métal', 'acier'];
ZO.base.s = 62; BT.sol.up = [{ planche: 2, moellon: 2 }, { lingot: 2, clou: 2 }, { acier: 2, lingot: 1 }]; BT.mur.up = [{ moellon: 4, planche: 1 }, { lingot: 4, clou: 4 }, { acier: 4, ressort: 1 }]; BT.porte.up = [{ planche: 4, lingot: 1 }, { lingot: 5, clou: 4 }, { acier: 5, ressort: 1 }];
BT.mur.hp = [60, 220, 520, 1200]; BT.porte.hp = [50, 180, 440, 1000];
export const REP = [{ bois: 1 }, { moellon: 1 }, { lingot: 1 }, { acier: 1 }];
