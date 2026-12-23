import { CLASSES, SK, bonusClasse } from './classes.js';
// Butin : raretés, caractéristiques tirées au hasard, pouvoirs, mythiques. Aucune dépendance à l'affichage.

export const RARETES = [
  { id: 0, nom: 'Commun', coul: '#c9cdd6', hex: 0xb8bec9 },
  { id: 1, nom: 'Magique', coul: '#6fa8ff', hex: 0x4f8dff },
  { id: 2, nom: 'Rare', coul: '#ffd84f', hex: 0xffcc33 },
  { id: 3, nom: 'Légendaire', coul: '#ff9440', hex: 0xff7a1f },
  { id: 4, nom: 'Mythique', coul: '#ff6fb1', hex: 0xff3f95 },
];

export const EMPLACEMENTS = [
  { id: 'arme', nom: 'Arme' }, { id: 'casque', nom: 'Casque' }, { id: 'armure', nom: 'Armure' }, { id: 'gants', nom: 'Gants' },
  { id: 'bottes', nom: 'Bottes' }, { id: 'cape', nom: 'Cape' }, { id: 'anneau', nom: 'Anneau' }, { id: 'talisman', nom: 'Talisman' },
];

// Modèles visibles par emplacement. deg/vit/portee pour les armes ; b = petit bonus propre au modèle
export const BASES = {
  arme: [
    { id: 'epee', nom: 'Épée', vit: 1.0, deg: 1.0, portee: 2.5 }, { id: 'hache', nom: 'Hache', vit: 0.8, deg: 1.3, portee: 2.6 }, { id: 'glaive', nom: 'Glaive', vit: 0.92, deg: 1.06, portee: 3.2 },
    { id: 'marteau', nom: 'Marteau', vit: 0.66, deg: 1.62, portee: 2.7 }, { id: 'faux', nom: 'Faux', vit: 0.78, deg: 1.2, portee: 3.3 }, { id: 'dagues', nom: 'Dagues', vit: 1.45, deg: 0.7, portee: 2.2 }, { id: 'sceptre', nom: 'Sceptre', vit: 0.95, deg: 0.86, portee: 9, tir: 'orbe', b: { comp: 15 } },
    { id: 'crosse', nom: 'Bâton', vit: 0.82, deg: 1.0, portee: 9.5, tir: 'orbe', b: { comp: 10 } }, { id: 'arc', nom: 'Arc', vit: 0.95, deg: 0.88, portee: 11, tir: 'fleche' }, { id: 'arbalete', nom: 'Arbalète', vit: 0.66, deg: 1.32, portee: 10.5, tir: 'carreau', b: { crit: 4 } },
  ],
  casque: [{ id: 'capuche', nom: 'Capuche', b: { dep: 2 } }, { id: 'heaume', nom: 'Heaume', b: { resi: 2 } }, { id: 'masque', nom: 'Masque à bois', b: { elite: 6 } }, { id: 'diademe', nom: 'Diadème', b: { comp: 6 } }, { id: 'aile', nom: 'Casque ailé', b: { esq: 5 } }],
  armure: [{ id: 'tunique', nom: 'Tunique', b: { dep: 3 } }, { id: 'cuir', nom: 'Brigandine', b: { crit: 2 } }, { id: 'plates', nom: 'Harnois', b: { resi: 4 } }, { id: 'robe', nom: 'Robe', b: { comp: 10 } }, { id: 'fourrure', nom: 'Pelisse', b: { potion: 12 } }],
  gants: [{ id: 'mitaines', nom: 'Mitaines' }, { id: 'gantelets', nom: 'Gantelets', b: { resi: 1 } }, { id: 'griffes', nom: 'Griffes', b: { vitatt: 3 } }, { id: 'bracelets', nom: 'Bracelets', b: { comp: 5 } }],
  bottes: [{ id: 'bottines', nom: 'Bottines', b: { dep: 3 } }, { id: 'greves', nom: 'Grèves', b: { resi: 2 } }, { id: 'fourrees', nom: 'Bottes fourrées', b: { potion: 8 } }, { id: 'sandales', nom: 'Sandales ailées', b: { esq: 8 } }],
  cape: [{ id: 'longue', nom: 'Grande cape' }, { id: 'dechiree', nom: 'Cape en lambeaux', b: { crit: 2 } }, { id: 'plumes', nom: 'Cape de plumes', b: { esq: 6 } }],
  anneau: [{ id: 'jonc', nom: 'Jonc' }, { id: 'chevaliere', nom: 'Chevalière', b: { boss: 5 } }, { id: 'alliance', nom: 'Alliance', b: { chance: 6 } }],
  talisman: [{ id: 'lanterne', nom: 'Lanterne' }, { id: 'prisme', nom: 'Prisme', b: { comp: 5 } }, { id: 'clochette', nom: 'Clochette', b: { chance: 5 } }, { id: 'grimoire', nom: 'Grimoire', b: { rech: 3 } }, { id: 'crane', nom: 'Crâne', b: { dcrit: 10 } }],
};

// Chaque caractéristique : bornes au niveau 1, et si elle grandit avec le niveau de l'objet
export const CARACS = {
  deg: { nom: 'Dégâts', u: '%', min: 5, max: 11, crois: 0.05, sur: ['arme', 'gants', 'talisman', 'armure', 'anneau'] },
  crit: { nom: 'Chance de critique', u: '%', min: 2, max: 5, crois: 0.02, sur: ['arme', 'gants', 'talisman', 'casque', 'anneau', 'cape'] },
  dcrit: { nom: 'Dégâts critiques', u: '%', min: 10, max: 22, crois: 0.04, sur: ['arme', 'gants', 'talisman', 'anneau'] },
  vitatt: { nom: 'Vitesse d’attaque', u: '%', min: 3, max: 7, crois: 0.02, sur: ['arme', 'gants', 'talisman'] },
  vie: { nom: 'Vie maximale', u: '', min: 9, max: 18, crois: 'exp', sur: ['casque', 'armure', 'bottes', 'gants', 'talisman', 'cape', 'anneau'] },
  arm: { nom: 'Armure', u: '', min: 5, max: 10, crois: 'exp', sur: ['casque', 'armure', 'bottes', 'gants', 'cape'] },
  dep: { nom: 'Déplacement', u: '%', min: 3, max: 7, crois: 0.01, sur: ['bottes', 'talisman', 'cape'] },
  rech: { nom: 'Recharge réduite', u: '%', min: 3, max: 6, crois: 0.02, sur: ['casque', 'talisman', 'bottes', 'anneau'] },
  feu: { nom: 'Dégâts de feu', u: '', min: 2, max: 5, crois: 'exp', sur: ['arme', 'gants', 'talisman'] },
  givre: { nom: 'Dégâts de givre', u: '', min: 2, max: 5, crois: 'exp', sur: ['arme', 'gants', 'talisman'] },
  vol: { nom: 'Vie par coup', u: '', min: 1, max: 2, crois: 'exp', sur: ['arme', 'gants', 'armure'] },
  boss: { nom: 'Dégâts aux boss', u: '%', min: 6, max: 14, crois: 0.03, sur: ['arme', 'talisman', 'casque'] },
  chance: { nom: 'Chance de butin', u: '%', min: 4, max: 10, crois: 0.02, sur: ['talisman', 'bottes', 'casque', 'anneau', 'cape'] },
  comp: { nom: 'Dégâts des compétences', u: '%', min: 6, max: 13, crois: 0.04, sur: ['arme', 'casque', 'armure', 'talisman', 'anneau'] },
  elite: { nom: 'Dégâts aux élites', u: '%', min: 6, max: 13, crois: 0.03, sur: ['arme', 'gants', 'cape', 'anneau'] },
  resi: { nom: 'Dégâts subis', u: '%', neg: 1, min: 1, max: 3, crois: 0.02, sur: ['casque', 'armure', 'cape', 'bottes'] },
  potion: { nom: 'Efficacité des soins', u: '%', min: 6, max: 14, crois: 0.02, sur: ['armure', 'cape', 'bottes', 'talisman'] },
  esq: { nom: 'Recharge d’esquive', u: '%', neg: 1, min: 4, max: 9, crois: 0.02, sur: ['bottes', 'cape'] },
  invoc: { nom: 'Dégâts des invocations', u: '%', min: 7, max: 15, crois: 0.03, sur: ['casque', 'talisman', 'anneau', 'gants'], cl: ['necro', 'druide', 'archer', 'assassin'] },
};

// Pouvoirs légendaires : ils changent la façon de jouer
export const POUVOIRS = {
  braise: { nom: 'du Sillage ardent', sur: ['bottes', 'armure'], txt: 'Ton esquive laisse une traînée de feu qui brûle les ennemis.' },
  croissant: { nom: 'du Quatrième Coup', sur: ['arme', 'gants'], txt: 'Une attaque sur quatre projette un croissant tranchant devant toi.' },
  orage: { nom: 'de l’Orage captif', sur: ['arme', 'gants', 'talisman'], txt: 'Tes coups critiques déclenchent un éclair qui rebondit sur 3 ennemis.' },
  eclats: { nom: 'du Dernier Givre', sur: ['talisman', 'casque', 'arme'], txt: 'Un ennemi vaincu explose en éclats de glace.' },
  toupie: { nom: 'du Derviche', sur: ['arme', 'armure'], txt: 'Tes compétences d’Assaut se déclenchent une seconde fois, à 60 % de leur force.' },
  trident: { nom: 'aux Trois Lances', sur: ['gants', 'casque', 'talisman'], txt: 'Tes compétences de Trait lancent deux projectiles de plus.' },
  lucioles: { nom: 'des Lucioles', sur: ['talisman', 'casque', 'bottes'], txt: 'Deux lucioles tournent autour de toi et frappent ce qui approche.' },
  sursis: { nom: 'du Sursis', sur: ['armure', 'casque'], txt: 'Un coup mortel te laisse à 40 % de vie. Une fois par minute.' },
  elan: { nom: 'de l’Élan', sur: ['bottes', 'gants'], txt: 'Après une esquive, ton prochain coup inflige +150 % de dégâts.' },
  meteore: { nom: 'de l’Étoile tombée', sur: ['arme', 'talisman'], txt: 'Tous les 8 coups, une météorite s’écrase sur ta cible.' },
  saignee: { nom: 'de la Saignée', sur: ['arme', 'gants', 'anneau'], txt: 'Tes critiques font saigner : 120 % de tes dégâts en 4 secondes.' },
  bourreau: { nom: 'du Bourreau', sur: ['arme', 'casque', 'anneau'], txt: '+80 % de dégâts aux ennemis sous 30 % de vie.' },
  geant: { nom: 'du Tueur de géants', sur: ['arme', 'gants'], txt: '+60 % de dégâts aux ennemis au-dessus de 80 % de vie.' },
  rage: { nom: 'de la Rage', sur: ['armure', 'casque', 'anneau'], txt: 'Plus ta vie est basse, plus tu frappes fort, jusqu’à +80 %.' },
  epines: { nom: 'des Épines', sur: ['armure', 'cape'], txt: 'Quand tu es touché, une couronne d’épines frappe tout autour de toi.' },
  rempart: { nom: 'du Rempart', sur: ['armure', 'cape', 'talisman'], txt: 'Toutes les 9 secondes, un bouclier annule le prochain coup.' },
  vampire: { nom: 'du Vampire', sur: ['arme', 'cape', 'anneau'], txt: 'Tes compétences d’Assaut te rendent 4 % de ta vie par ennemi proche.' },
  ricochet: { nom: 'du Ricochet', sur: ['gants', 'anneau', 'talisman'], txt: 'Tes compétences de Trait libèrent aussi 4 éclats qui cherchent les ennemis.' },
  echo: { nom: 'de l’Écho', sur: ['casque', 'talisman', 'anneau'], txt: 'Tes Rituels se répètent une seconde plus tard, à moitié de leur force.' },
  verglas: { nom: 'du Verglas', sur: ['bottes', 'cape'], txt: 'Ton esquive laisse un sillage de givre qui blesse et ralentit.' },
  follet: { nom: 'des Feux follets', sur: ['talisman', 'casque', 'cape'], txt: 'Un ennemi vaincu libère un feu follet qui fonce sur le suivant.' },
  chasse: { nom: 'de la Chasse', sur: ['bottes', 'anneau'], txt: 'Vaincre un ennemi : +30 % de vitesse de course et d’attaque pendant 4 secondes.' },
  tempete: { nom: 'de la Tempête', sur: ['arme', 'armure', 'casque'], txt: 'Tes compétences d’Assaut font tomber la foudre sur 4 ennemis proches.' },
  alchimie: { nom: 'de l’Alchimiste', sur: ['armure', 'talisman', 'gants'], txt: 'Boire une potion déclenche une explosion et te rend intouchable une seconde.' },
  collection: { nom: 'du Collectionneur', sur: ['anneau', 'cape'], txt: '+6 % de dégâts par pouvoir légendaire ou mythique porté.' },
  sangfroid: { nom: 'du Sang-froid', sur: ['gants', 'casque', 'cape'], txt: 'Sans être touché pendant 4 secondes, ton prochain coup est un critique doublé.' },
  jumeau: { nom: 'du Jumeau', sur: ['arme', 'gants', 'anneau'], txt: 'Une chance sur quatre de frapper deux fois.' },
  aimant: { nom: 'de l’Aimant', sur: ['anneau', 'bottes'], txt: 'Les orbes viennent à toi de très loin, et les orbes de vie soignent le double.' },
  gouffre: { nom: 'du Gouffre', sur: ['armure', 'talisman'], txt: 'Tes Rituels aspirent d’abord les ennemis vers toi.' },
  marque: { nom: 'de la Marque', sur: ['gants', 'anneau', 'arme'], txt: 'Un ennemi vaincu inflige 15 % de sa vie maximale autour de lui.' },
};
// Trésors : seul le boss nommé peut les laisser
export const POUVOIRS_BOSS = {
  ramure: { de: 'cerf', nom: 'Ramure brisée', slot: 'talisman', base: 'clochette', txt: 'Tes Rituels appellent un cerf spectral qui charge à travers les ennemis.' },
  serre: { de: 'cerf', nom: 'Serre-Givre', slot: 'gants', base: 'griffes', txt: 'Cinq coups sur la même cible la gèlent sur place pendant 2 secondes.' },
  sabots: { de: 'cerf', nom: 'Sabots de l’Hiver', slot: 'bottes', base: 'fourrees', txt: 'Ton esquive traverse les ennemis, les blesse et les ralentit.' },
  obole: { de: 'peager', nom: 'L’Obole du Péager', slot: 'anneau', base: 'chevaliere', txt: 'Chaque ennemi vaincu : +2 % de dégâts, jusqu’à +40 %. Un coup reçu fait tout perdre.' },
  tribut: { de: 'peager', nom: 'Le Tribut', slot: 'arme', base: 'marteau', txt: 'Le troisième coup de ton enchaînement fend le sol devant toi.' },
  creance: { de: 'peager', nom: 'Heaume de Créance', slot: 'casque', base: 'heaume', txt: 'Aucun coup ne peut t’enlever plus de 20 % de ta vie.' },
  deuil: { de: 'veuve', nom: 'Traîne de Deuil', slot: 'cape', base: 'plumes', txt: 'Ton esquive projette 6 plumes tranchantes.' },
  moisson: { de: 'veuve', nom: 'La Moissonneuse', slot: 'arme', base: 'faux', txt: 'Chaque ennemi vaincu réduit tes recharges d’une seconde.' },
  voilette: { de: 'veuve', nom: 'Voilette de la Veuve', slot: 'casque', base: 'diademe', txt: 'Après une esquive, tous tes coups sont critiques pendant 1,5 seconde.' },
  spores: { de: 'vase', nom: 'Manteau de Spores', slot: 'armure', base: 'fourrure', txt: 'Les ennemis proches de toi sont empoisonnés en permanence.' },
  langue: { de: 'vase', nom: 'Gants de Glu', slot: 'gants', base: 'mitaines', txt: 'Tes compétences de Trait tirent vers toi les ennemis touchés.' },
  crapaudine: { de: 'vase', nom: 'La Crapaudine', slot: 'talisman', base: 'prisme', txt: 'Toutes les 7 secondes, un crapaud spectral s’écrase sur un ennemi.' },
  passepartout: { de: 'batisseur', nom: 'Le Passe-Partout', slot: 'anneau', base: 'jonc', txt: 'Au-dessus de 80 % de vie, tes compétences se rechargent deux fois plus vite.' },
  equerre: { de: 'batisseur', nom: 'L’Équerre', slot: 'arme', base: 'sceptre', txt: 'Un coup sur trois ouvre une petite porte qui tire une lance de lumière.' },
  voute: { de: 'batisseur', nom: 'Clé de Voûte', slot: 'armure', base: 'plates', txt: 'Sous 35 % de vie, un dôme te protège pendant 3 secondes. Une fois toutes les 40 secondes.' },
};
export const MYTHIQUES = {
  aube: { nom: 'Aube Première', slot: 'arme', base: 'epee', txt: 'Chaque attaque projette un croissant d’aurore. Tous les 12 ennemis vaincus, l’aube se lève et frappe tout ce qui t’entoure.' },
  couronne: { nom: 'Couronne du Cerf-Roi', slot: 'casque', base: 'masque', txt: 'Des bois de lumière poussent sur ta tête. Toutes les 5 secondes en combat, une harde spectrale charge l’ennemi le plus proche.' },
  manteau: { nom: 'Harnois des Cent Portes', slot: 'armure', base: 'plates', txt: 'Ton esquive passe par une porte : tu gagnes une esquive en réserve et un double de toi se bat pendant 4 secondes.' },
  hurlevent: { nom: 'Hurlevent', slot: 'arme', base: 'hache', txt: 'Tes compétences d’Assaut libèrent 3 tornades qui errent et déchirent les ennemis.' },
  sablier: { nom: 'Le Sablier sans fond', slot: 'anneau', base: 'alliance', txt: 'Tes Rituels arrêtent le temps : tous les ennemis se figent 3 secondes, les boss 1,5 seconde.' },
  soleil: { nom: 'Petit Soleil', slot: 'talisman', base: 'lanterne', txt: 'Un soleil miniature te suit et foudroie un ennemi proche presque chaque seconde.' },
  corneilles: { nom: 'Ailes de la Nuée', slot: 'cape', base: 'plumes', txt: 'Chaque esquive libère 5 corneilles qui pourchassent les ennemis.' },
  septlieues: { nom: 'Bottes des Sept Portes', slot: 'bottes', base: 'sandales', txt: '+25 % de vitesse. Courir accumule l’orage : la foudre frappe l’ennemi le plus proche tous les 5 mètres.' },
  poigne: { nom: 'Poigne du Bâtisseur', slot: 'gants', base: 'gantelets', txt: 'Le troisième coup de ton enchaînement appelle un poing de pierre géant.' },
};
// Nouveaux trésors des deux derniers boss
Object.assign(POUVOIRS_BOSS, {
  tain: { de: 'reflet', nom: 'Le Tain', slot: 'talisman', base: 'prisme', txt: 'Toutes les 12 secondes en combat, ton reflet se bat à tes côtés pendant 6 secondes.' },
  envers: { de: 'reflet', nom: 'Bottes de l’Envers', slot: 'bottes', base: 'bottines', txt: 'Tu esquives en réapparaissant : la distance est doublée et le départ explose.' },
  fissure: { de: 'reflet', nom: 'La Fêlure', slot: 'anneau', base: 'alliance', txt: 'Tes critiques fêlent l’ennemi : il subit 25 % de dégâts en plus pendant 4 secondes.' },
  sansnom: { de: 'sansseuil', nom: 'Masque Sans-Nom', slot: 'casque', base: 'masque', txt: 'Les ennemis te repèrent deux fois moins vite, et ton premier coup sur eux est triplé.' },
  limite: { de: 'sansseuil', nom: 'Cape de la Dernière Limite', slot: 'cape', base: 'dechiree', txt: 'Lancer un Rituel recharge tes deux autres compétences.' },
  dedans: { de: 'sansseuil', nom: 'Ni Dedans Ni Dehors', slot: 'armure', base: 'robe', txt: 'Un coup reçu sur 4 passe à travers toi sans te toucher.' },
});
// Légendaires de classe : ils ne tombent que pour la classe concernée
const C = (cl, comp, sur, nom, txt) => ({ cl, comp, sur, nom, txt });
export const POUVOIRS_CLASSE = {
  c_hache: C('guerrier', 'jethache', ['arme', 'gants'], 'du Bûcheron', 'Lancer de hache envoie deux haches de plus.'), c_avatar: C('guerrier', 'avatar', ['armure', 'casque'], 'du Colosse', 'En Avatar de fer, chacun de tes coups fait trembler le sol autour de toi.'),
  c_feu: C('mage', 'boule', ['arme', 'gants'], 'de la Fournaise', 'Boule de feu laisse un brasier pendant 4 secondes.'), c_blizzard: C('mage', 'blizzard', ['armure', 'talisman'], 'de l’Hiver sans fin', 'Blizzard dure 10 secondes.'),
  c_pluie: C('archer', 'pluiefl', ['arme', 'gants'], 'du Ciel percé', 'Pluie de flèches dure 7 secondes.'), c_faucon: C('archer', 'faucon', ['casque', 'talisman'], 'du Fauconnier', 'Faucon de chasse appelle un faucon de plus.'),
  c_morts: C('necro', 'leve', ['arme', 'casque'], 'du Fossoyeur royal', 'Lever les morts appelle deux squelettes de plus.'), c_sang: C('necro', 'drain', ['gants', 'anneau'], 'de la Sangsue', 'Drain de vie te soigne deux fois plus.'),
  c_lune: C('elfe', 'clair', ['armure', 'talisman'], 'de la Longue Lune', 'Clair de lune dure 9 secondes.'), c_danse: C('elfe', 'danse', ['bottes', 'arme'], 'de la Danseuse', 'Danse des lames touche 3 ennemis de plus.'),
  c_ours: C('druide', 'ours', ['armure', 'cape'], 'du Vieil Ours', 'Forme d’ours dure 14 secondes.'), c_loups: C('druide', 'loups', ['casque', 'talisman'], 'du Meneur', 'Appel de la meute : un loup de plus.'),
  c_poison: C('assassin', 'poison', ['gants', 'talisman'], 'de l’Empoisonneuse', 'Le nuage de poison dure 9 secondes et ralentit.'), c_clones: C('assassin', 'clones', ['cape', 'casque'], 'du Multiple', 'Doubles d’ombre : un double de plus.'),
  c_marteau: C('paladin', 'marteaub', ['arme', 'gants'], 'du Forgeron céleste', 'Marteau béni lance 3 marteaux de plus.'), c_sol: C('paladin', 'consacre', ['bottes', 'armure'], 'du Pèlerin', 'Sol consacré dure 10 secondes.'),
};
// Ensembles : 5 pièces, un bonus à 2 pièces et un autre à 4
export const VERT = '#62e08c';
export const ENSEMBLES = {
  veilleur: { nom: 'du Dernier Veilleur', noms: ['Heaume', 'Harnois', 'Gantelets', 'Grèves', 'Manteau'], bases: ['heaume', 'plates', 'gantelets', 'greves', 'longue'], s: { vieP: 20, resi: 5 }, t2: '+20 % de vie, 5 % de dégâts subis en moins.', t4: 'Un coup mortel est annulé et te soigne entièrement. Une fois toutes les 90 secondes.' },
  meute: { nom: 'de la Meute blanche', noms: ['Masque', 'Pelisse', 'Griffes', 'Bottes', 'Toison'], bases: ['masque', 'fourrure', 'griffes', 'fourrees', 'dechiree'], s: { vitatt: 15, dep: 8 }, t2: '+15 % de vitesse d’attaque, +8 % de déplacement.', t4: 'Un coup sur 3 lance un loup spectral sur l’ennemi le plus proche.' },
  horloge: { nom: 'de l’Horloge arrêtée', noms: ['Diadème', 'Robe', 'Bracelets', 'Sandales', 'Traîne'], bases: ['diademe', 'robe', 'bracelets', 'sandales', 'plumes'], s: { rech: 15, comp: 12 }, t2: '15 % de recharge en moins, +12 % de dégâts des compétences.', t4: 'Une compétence sur 3 se recharge aussitôt.' },
  architecte: { nom: 'de l’Architecte', noms: ['Casque', 'Brigandine', 'Gants', 'Bottes', 'Cape'], bases: ['aile', 'cuir', 'mitaines', 'greves', 'longue'], s: { comp: 25 }, t2: '+25 % de dégâts des compétences.', t4: 'Une porte s’ouvre près de ta cible : chaque compétence de Trait part aussi de là.' },
  envers: { nom: 'du Sans-Seuil', noms: ['Capuche', 'Tunique', 'Mitaines', 'Bottines', 'Lambeaux'], bases: ['capuche', 'tunique', 'mitaines', 'bottines', 'dechiree'], s: { dcrit: 35, crit: 5 }, t2: '+5 % de critique, +35 % de dégâts critiques.', t4: 'Après une esquive, +70 % de dégâts pendant 3 secondes.' },
};
const SLOTS_ENS = ['casque', 'armure', 'gants', 'bottes', 'cape'];
Object.assign(POUVOIRS_BOSS, {
  miroirs: { de: 'souveraine', nom: 'Robe aux Mille Éclats', slot: 'armure', base: 'tunique', txt: 'Quand un coup te touche, dix éclats de verre jaillissent autour de toi.' },
  sablier: { de: 'souveraine', nom: 'Sablier de Mirande', slot: 'anneau', base: 'alliance', txt: 'Toutes les 15 secondes en combat, tes trois compétences se rechargent d’un coup.' },
  plume: { de: 'relieur', nom: 'La Plume du Relieur', slot: 'arme', base: 'sceptre', txt: 'Tes critiques écrivent sur l’ennemi. Au cinquième, la phrase explose.' },
  marquepage: { de: 'relieur', nom: 'Le Marque-Page', slot: 'talisman', base: 'prisme', txt: 'Sous 30 % de vie, tu reviens à la page précédente : 80 % de ta vie. Une fois toutes les 45 secondes.' },
  cierge: { de: 'cierges', nom: 'Le Dernier Cierge', slot: 'talisman', base: 'clochette', txt: 'Toutes les 5 secondes en combat, un cierge tombe sur l’ennemi le plus proche et explose.' },
  glas: { de: 'sonneur', nom: 'Le Glas', slot: 'casque', base: 'heaume', txt: 'Tous les 10 ennemis vaincus, le glas sonne : les ennemis proches perdent 30 % de leur vie.' },
  abysse: { de: 'dessous', nom: 'Anneau sans Fond', slot: 'anneau', base: 'jonc', txt: 'Ton esquive ouvre un gouffre qui aspire et blesse les ennemis proches.' },
});
export const nomPouvoir = (k) => (MYTHIQUES[k] || POUVOIRS_BOSS[k] || POUVOIRS_CLASSE[k] || POUVOIRS[k]);
export const NB_POUVOIRS = Object.keys(POUVOIRS).length + Object.keys(POUVOIRS_BOSS).length + Object.keys(MYTHIQUES).length + Object.keys(POUVOIRS_CLASSE).length;
export const coulObjet = (o) => (o.ens ? VERT : RARETES[o.rar].coul);
// Le butin s'adapte à la classe du héros en cours
let classe = null; export const setClasse = (c) => { classe = c; };
const armesDe = () => (CLASSES[classe] ? BASES.arme.filter((b) => CLASSES[classe].armes.includes(b.id)) : BASES.arme.filter((b) => !b.tir));
export const portable = (o) => o.slot !== 'arme' || armesDe().some((b) => b.id === o.base);
// Change le modèle d'une arme qui ne convient pas à la classe, sans toucher à sa valeur
export function adapte(o, r = Math.random) { if (portable(o)) return o; const a = BASES.arme.find((b) => b.id === o.base), l = armesDe(), b = l[Math.floor(r() * l.length)]; o.att = +(o.att * b.deg / (a ? a.deg : 1)).toFixed(1); if (a && o.nom.startsWith(a.nom)) o.nom = b.nom + o.nom.slice(a.nom.length); o.base = b.id; return o; }

export const TAUX_MYTHIQUE_BOSS = 0.02;
// La chance de butin compte aussi pour les mythiques des boss et les affixes majeurs
export const tauxMythique = (bonus) => Math.min(0.2, TAUX_MYTHIQUE_BOSS * (1 + bonus / 250));
let pMajeur = 0.06; export const tauxMajeur = (bonus, monde = 0) => Math.min(0.35, 0.06 + bonus / 7000 + monde * 0.03);
export const setMajeur = (p) => { pMajeur = p; };
export const majeurs = (o) => (o.caracs || []).filter((c) => c.sup).length;
// Grands nombres abrégés : 1,15 Md plutôt que 1154084470
export function court(n) { const a = Math.abs(n); if (a < 1e5) return String(Math.round(n)); const u = ['k', 'M', 'Md', 'Bn', 'Bd', 'Tn', 'Td', 'Qn', 'Qd'], i = Math.min(u.length, Math.floor(Math.log10(a) / 3)), v = n / 10 ** (3 * i); return `${v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0).replace('.', ',')} ${u[i - 1]}`; }
export const GARANTIE_MYTHIQUE = 60;

export const expo = (n) => Math.pow(1.13, n - 1);
const NOMS_ADJ = {
  1: ['du Veilleur', 'du Sentier', 'des Congères', 'du Colporteur', 'de Sapinière', 'du Braconnier', 'de l’Aubergiste', 'du Passeur', 'de Pluie fine', 'du Fossoyeur'],
  2: ['du Loup blanc', 'de la Longue Nuit', 'du Vieux Seuil', 'des Serments', 'de Bruine', 'du Dernier Train', 'de Valombre', 'du Sonneur', 'des Eaux noires', 'de la Clé perdue', 'du Grand-père'],
};
const pioche = (a, r) => a[Math.floor(r() * a.length)];
let compteur = 1;
export const setCompteur = (n) => { compteur = Math.max(compteur, n); };

function tireCarac(cle, niv, r, haut, rar = 3) {
  const c = CARACS[cle];
  const t = haut ? 0.9 + 0.1 * r() : r();
  const sup = haut || r() < (rar >= 2 ? pMajeur : 0.03); // affixe majeur : x1,5
  let v = c.min + (c.max - c.min) * t;
  v *= c.crois === 'exp' ? expo(niv) : 1 + c.crois * (niv - 1);
  if (sup) v *= 1.5;
  return { k: cle, v: Math.max(1, Math.round(v)), q: t, sup };
}

// Retire une caractéristique au profit d'une autre
export function retire(o, i, r = Math.random) { const pris = o.caracs.map((c) => c.k), l = Object.keys(CARACS).filter((k) => CARACS[k].sur.includes(o.slot) && !pris.includes(k) && (!CARACS[k].cl || CARACS[k].cl.includes(classe))); return tireCarac(l.length ? pioche(l, r) : o.caracs[i].k, o.niv, r, o.rar === 4, o.rar); }
export function creeObjet(niv, rar, opt = {}, r = Math.random) {
  let slot = opt.slot || pioche(EMPLACEMENTS, r).id;
  let pouvoir = null, nomFixe = null, baseFixe = null; const ens = opt.ens && ENSEMBLES[opt.ens];
  if (ens) { rar = 3; if (!SLOTS_ENS.includes(slot)) slot = pioche(SLOTS_ENS, r); const i = SLOTS_ENS.indexOf(slot); baseFixe = ens.bases[i]; nomFixe = `${ens.noms[i]} ${ens.nom}`; }
  else if (rar === 4) {
    const cle = opt.pouvoir || pioche(Object.keys(MYTHIQUES).filter((k) => !opt.slot || MYTHIQUES[k].slot === opt.slot), r);
    const m = MYTHIQUES[cle]; pouvoir = cle; slot = m.slot; nomFixe = m.nom; baseFixe = m.base;
  } else if (rar === 3 && (opt.boss || POUVOIRS_BOSS[opt.pouvoir])) {
    const cle = opt.pouvoir || pioche(Object.keys(POUVOIRS_BOSS).filter((k) => opt.boss === true || POUVOIRS_BOSS[k].de === opt.boss), r);
    const m = POUVOIRS_BOSS[cle]; pouvoir = cle; slot = m.slot; nomFixe = m.nom; baseFixe = m.base;
  } else if (rar === 3) {
    const poss = Object.keys(POUVOIRS).filter((k) => POUVOIRS[k].sur.includes(slot)), pc = Object.keys(POUVOIRS_CLASSE).filter((k) => POUVOIRS_CLASSE[k].cl === classe && POUVOIRS_CLASSE[k].sur.includes(slot));
    pouvoir = opt.pouvoir || (pc.length && r() < 0.28 ? pioche(pc, r) : pioche(poss, r)); const q = POUVOIRS[pouvoir] || POUVOIRS_CLASSE[pouvoir];
    if (!q.sur.includes(slot)) slot = q.sur[0];
  }
  let base = baseFixe ? BASES[slot].find((b) => b.id === baseFixe) : pioche(slot === 'arme' ? armesDe() : BASES[slot], r); if (slot === 'arme' && !armesDe().includes(base)) base = pioche(armesDe(), r);
  const nb = [r() < 0.4 ? 1 : 0, 2, 3, ens ? 4 : 3, 4][rar];
  const dispo = Object.keys(CARACS).filter((k) => CARACS[k].sur.includes(slot) && (!CARACS[k].cl || CARACS[k].cl.includes(classe)));
  const caracs = [];
  while (caracs.length < nb && dispo.length) {
    const k = dispo.splice(Math.floor(r() * dispo.length), 1)[0];
    caracs.push(tireCarac(k, niv, r, rar === 4, rar));
  }
  const mult = [1, 1.08, 1.18, 1.3, 1.55][rar] * (0.94 + 0.12 * r());
  const o = { id: compteur++, slot, base: base.id, rar, niv, caracs, pouvoir, am: 0 };
  if (slot === 'arme') o.att = Math.max(3, +(9 * expo(niv) * mult * base.deg).toFixed(1));
  else if (slot === 'talisman' || slot === 'anneau') o.pdeg = +(4 * mult * (1 + 0.04 * (niv - 1))).toFixed(1);
  else o.armure = Math.round({ casque: 7, armure: 12, gants: 5, bottes: 5, cape: 4 }[slot] * expo(niv) * mult);
  o.nom = nomFixe || (rar === 0 ? base.nom : rar === 3 ? `${base.nom} ${nomPouvoir(pouvoir).nom}` : `${base.nom} ${pioche(NOMS_ADJ[rar], r)}`);
  o.boss = !!POUVOIRS_BOSS[pouvoir]; if (ens) o.ens = opt.ens;
  return o;
}

export const textePouvoir = (o) => !o.pouvoir ? '' : nomPouvoir(o.pouvoir).txt;

// Rareté d'un butin ordinaire. bonus = chance de butin en %, rang = rang de la porte
export function tireRarete(bonus = 0, plancher = 0, r = Math.random) {
  const b = 1 + bonus / 100, x = r();
  if (x < 0.0004 * b) return 4;
  if (x < 0.022 * b) return Math.max(3, plancher);
  if (x < 0.13 * b) return Math.max(2, plancher);
  if (x < 0.45) return Math.max(1, plancher);
  return Math.max(0, plancher);
}

// Butin du Cerf-Roi. « serie » = combats gagnés depuis le dernier mythique
export function butinBoss(niv, serie, bonus = 0, r = Math.random, de = 'cerf') {
  const l = [];
  const mythique = serie + 1 >= GARANTIE_MYTHIQUE || r() < tauxMythique(bonus);
  if (mythique) l.push(creeObjet(niv + 2, 4, {}, r));
  if (r() < 0.35) l.push(creeObjet(niv + 1, 3, { boss: de }, r));
  if (r() < 0.4) l.push(creeObjet(niv + 1, 3, {}, r));
  while (l.length < 5) l.push(creeObjet(niv + (r() < 0.4 ? 1 : 0), Math.min(3, tireRarete(bonus, r() < 0.5 ? 2 : 1, r)), {}, r));
  return { objets: l, mythique };
}

export const facteurAm = (o) => 1 + 0.07 * (o.am || 0);
export const coutAm = (o) => Math.round((4 + o.rar * 4) * (1 + o.am) * (1 + o.niv * 0.12));
export const recyclage = (o) => Math.round([1, 2, 5, 14, 60][o.rar] * (1 + o.niv * 0.08));

let bonusM = null; export const setBonusMaison = (f) => { bonusM = f; };
let bonusC = null; export const setBonusC = (f) => { bonusC = f; };
export function stats(heros) {
  const s = { deg: 0, crit: 5, dcrit: 50, vitatt: 0, vie: 0, arm: 0, dep: 0, rech: 0, feu: 0, givre: 0, vol: 0, boss: 0, chance: 0, comp: 0, elite: 0, resi: 0, potion: 0, esq: 0, invoc: 0, vieP: 0, armP: 0 }, B = bonusClasse(heros), ens = {}; for (const k in B.s) s[k] += B.s[k]; if (bonusM) { const m = bonusM(heros); for (const k in m) s[k] += m[k]; }
  let tir = null, att = 4, vit = 1, portee = 2.3, pouvoirs = new Set(), arm = 0;
  for (const sl of EMPLACEMENTS) {
    const o = heros.equip[sl.id]; if (!o) continue;
    const f = facteurAm(o);
    if (o.att) { att = o.att * f; const b = BASES.arme.find((x) => x.id === o.base); vit = b.vit; portee = b.portee; tir = b.tir || null; }
    const bb = BASES[sl.id].find((x) => x.id === o.base); if (bb && bb.b) for (const k in bb.b) s[k] += bb.b[k];
    if (o.armure) arm += o.armure * f;
    if (o.pdeg) s.deg += o.pdeg * f;
    for (const c of o.caracs) s[c.k] += c.v * f;
    if (o.pouvoir) pouvoirs.add(o.pouvoir); if (o.ens) ens[o.ens] = (ens[o.ens] || 0) + 1;
  }
  for (const k in ens) { const E = ENSEMBLES[k]; if (E && ens[k] >= 2) for (const c in E.s) s[c] += E.s[c]; if (E && ens[k] >= 4) pouvoirs.add('ens_' + k); }
  if (bonusC) bonusC(heros, s);
  const L = heros.niv;
  s.crit = Math.min(75, s.crit); s.rech = Math.min(50, s.rech); s.dep = Math.min(40, s.dep); s.vitatt = Math.min(80, s.vitatt); s.resi = Math.min(35, s.resi); s.esq = Math.min(50, s.esq);
  const attaque = att * (1 + 0.06 * (L - 1)) * (1 + s.deg / 100);
  const vieMax = Math.round((100 * Math.pow(1.075, L - 1) + s.vie) * (1 + s.vieP / 100));
  const armure = (arm + s.arm) * (1 + s.armP / 100);
  const parSec = 2.1 * vit * (1 + s.vitatt / 100);
  const dps = (attaque + s.feu + s.givre) * (1 + (s.crit / 100) * (s.dcrit / 100)) * parSec;
  const p = pouvoirs.size + B.cles.length;
  const puissance = Math.round(Math.sqrt(dps * (1 + 0.12 * p) * (vieMax + armure * 1.6) * (1 + s.comp / 400) / (1 - s.resi / 100)) * 1.6);
  return { ...s, cles: new Set(B.cles), ens, tir, att: attaque, vit, portee, vieMax, armure, dps, parSec, pouvoirs, puissance };
}

// Part des dégâts absorbée par l'armure face à un ennemi de niveau n
export const reduction = (armure, n) => Math.min(0.75, armure / (armure + 55 * expo(n)));
export const xpPour = (n) => Math.round(120 * Math.pow(1.48, n - 1));
