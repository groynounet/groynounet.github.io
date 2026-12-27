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
  sac: { n: 'Sac à dos', st: 1, slot: 'sac', cap: 10 },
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
  coureur: { n: 'Coureur', hp: 48, dmg: 10, v: 3.9, det: 9, spd: 1.05, xp: 24, reach: 1.3, loot: [['tissu', .6, 1, 3], ['cuir', .3, 1, 1], ['ferraille', .4, 1, 2], ['bandage', .2, 1, 1], ['clou', .3, 1, 4]] },
  colosse: { n: 'Colosse', hp: 260, dmg: 26, v: 1.35, det: 7.5, spd: 1.9, xp: 90, reach: 1.9, loot: [['cuir', 1, 2, 4], ['lingot', .8, 1, 3], ['ferraille', 1, 3, 6], ['trousse', .35, 1, 1], ['machette', .18, 1, 1], ['pistolet', .07, 1, 1]] },
  loup: { n: 'Loup', hp: 50, dmg: 9, v: 4.3, det: 8, spd: 1, xp: 20, reach: 1.4, q: 1, loot: [['viande', 1, 1, 2], ['cuir', .8, 1, 2]] },
  cerf: { n: 'Cerf', hp: 40, dmg: 0, v: 4.4, det: 6, spd: 9, xp: 12, reach: 0, q: 1, flee: 1, loot: [['viande', 1, 2, 3], ['cuir', .9, 1, 2]] },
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
