// Version 5.3 : dernier chapitre et nouveaux cycles
import { ZO, EN, LOOT, Q, IT } from './data.js';
import './data6.js';
const L = (...a) => a;
/** quatre relais à rallumer, un par région */
export const REL = [
  { z: 'crete', r: 1, n: 'Relais de la Crête', need: { composant: 10, batterie: 1, acier: 12 }, en: ['cendreux', 'coureur', 'loup', 'colosse'], t: 'Ici la Crête', x: 'La radio grésille, puis une voix d’homme, enregistrée le premier jour. « Barrage des Combes, équipe du soir. Les fûts chauffent tout seuls. On nous dit de ne pas ouvrir. Il y a une institutrice qui cherche ses élèves, on l’a laissée passer. »' },
  { z: 'i2', r: 3, n: 'Relais du Phare', need: { perle: 4, verre: 8, cable: 6 }, en: ['noye', 'crabe', 'pirate', 'noye'], t: 'Ici le Phare', x: '« Tous les bateaux, faites demi-tour. Je répète, faites demi-tour. Elle marche sur la digue. Vingt-trois enfants derrière elle, en rang, deux par deux. La cendre ne les touche pas. La cendre les suit. »' },
  { z: 'echo', r: 2, n: 'Relais d’Écho', need: { alliage: 10, puce: 6, noyau: 1 }, en: ['soldat', 'garde2', 'ensable', 'soldat'], t: 'Ici Écho', x: '« Compte à rebours suspendu. Le Général refuse de tirer : il dit qu’il y a une école dans la tour. Le Souverain, en dessous, réclame. Note au dossier : ce n’est pas une bombe qu’on cache. C’est quelqu’un. »' },
  { z: 'boreal', r: 4, n: 'Relais Boréal', need: { polaire: 8, givrite: 12, ambre: 3 }, en: ['engivre', 'polairs', 'loupb', 'bloc'], t: 'Ici la Station', x: '« On a creusé pour trouver du froid, assez de froid pour l’endormir. On a réveillé pire. Si quelqu’un entend ceci : elle s’appelle Jeanne. Elle les garde au chaud. C’est tout ce qu’elle fait. Elle les garde au chaud. »' },
];
ZO.tour = { gr: 1, fin: 1, risk: 3, marche: 40, cout: 34, n: 'La Tour de Cendre', bi: 'zero', s: 104, x: 64, y: 62, d: 'Une école, au centre de tout ce qui a brûlé. Les quatre relais ont chassé la cendre : on voit enfin la porte.', en: { cendreux: 10, coureur: 8, ensable: 8, soldat: 5, engivre: 9, noye: 6, bloc: 3, mere: 1 }, pos: { mere: [0, -10] } };
EN.mere = { n: 'La Mère des Cendres', hp: 26000, dmg: 82, v: 3, det: 26, spd: 1.35, xp: 20000, reach: 3.8, boss: 1, pat: 'mere', appel: 'eleve', loot: [L('coeurg', 1, 5, 8), L('noyau', 1, 5, 8), L('cristal', 1, 50, 70), L('impulsion', 1, 1, 1), L('gilet6', 1, 1, 1), L('ambre', 1, 15, 25), L('polaire', 1, 25, 40)] };
EN.eleve = { n: 'Élève de cendre', hp: 210, dmg: 22, v: 4.2, det: 40, spd: .9, xp: 40, reach: 1.5, loot: [L('cristal', .3, 1, 1)] };
LOOT.tour = LOOT.nord2;
/** la fin, page par page */
export const EPI = [
  ['La craie', 'Elle ne tombe pas. Elle s’assoit, à la place où elle s’asseyait, devant un tableau dont il ne reste que le cadre. Dans sa main, un bout de craie. Elle te regarde comme on regarde un parent en retard.'],
  ['L’appel', 'Elle lit une liste. Vingt-trois prénoms. À chaque prénom, un peu de cendre se défait et monte par le toit ouvert. Au dernier, elle attend. Tu réponds « présent » pour lui. Elle referme le cahier.'],
  ['La cour', 'Dehors, la lumière a une couleur. Marcel dit que c’est du bleu, que ça s’appelait comme ça. Olga note l’heure au registre. À la radio, Salma ne parle pas : elle laisse passer le vent.'],
  ['Ta ferme', 'Il a plu cette nuit, de la vraie pluie. Quelque chose de vert a poussé contre le mur du garage. Personne n’ose l’arracher pour savoir ce que c’est.'],
];
export const CYC2 = [null, 'Les ennemis ont 70 % de santé en plus et frappent un tiers plus fort. Le butin est meilleur.', 'Tout durcit encore, d’autant.'];
Q.push({ t: 'Rallume les quatre relais', h: 'Menu, Dernier chapitre.', k: 'relais', n: 4 }, { t: 'Entre dans la Tour de Cendre', h: 'Elle est apparue à l’est de la ferme.', k: 'v_tour', n: 1 }, { t: 'Apaise la Mère des Cendres', h: 'Au centre de la Tour.', k: 'k_mere', n: 1 });
