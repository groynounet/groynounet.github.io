// SILLAGE — données du jeu (aucune logique ici). Ajouter une île, une pièce ou une marchandise se fait dans ce fichier.
export const VERSION='0.3.0';
export const WORLD = { half: 1500, fractureZ: -1250, repelFrom: -900, dayLength: 480, revealRadius: 270 };

export const ISLES = [
  { id:'havre', name:'Havre-Sillage', kind:'verte', x:-80, z:820, r:190, h:46, seed:3, dock:-0.35, port:true, trees:['leafy','pine'],
    blurb:'Votre colonie : un ponton, un chantier naval et la volonté de voir plus loin.' },
  { id:'ambre', name:'Port-Ambre', kind:'seche', x:760, z:330, r:225, h:62, seed:11, dock:-1.9, port:true, trees:['pine','leafy'],
    blurb:'Comptoir de la Ligue d’Ambre. Tout s’y achète, surtout ce qui vient d’ailleurs.' },
  { id:'brisants', name:'Les Brisants', kind:'atoll', x:-760, z:260, r:215, h:4, seed:23, trees:['palm'],
    blurb:'Un anneau de corail à fleur d’eau. Les grandes quilles n’en reviennent pas.' },
  { id:'cendreuse', name:'La Cendreuse', kind:'volcan', x:-330, z:-380, r:210, h:150, seed:37, trees:['pine','palm'],
    blurb:'Un volcan qui fume sans jamais gronder. Son panache indique le vent à des milles.' },
  { id:'muette', name:'L’Île Muette', kind:'ruines', x:560, z:-640, r:165, h:62, seed:51, trees:['pine'],
    blurb:'Des piliers dressés par personne. Aucun oiseau ne s’y pose.' }
];

export const SHOALS = [ // hauts-fonds isolés : sommet en mètres sous la surface
  { x:-470, z:560, r:75, top:-2.3 }, { x:330, z:60, r:85, top:-2.5 }, { x:250, z:-470, r:70, top:-2.2 }, { x:330, z:620, r:60, top:-2.6 }
];

export const CURRENTS = [
  { name:'Le Ruban', force:7, width:80, pts:[[-330,1000],[-430,640],[-400,120],[-60,-110],[330,-290],[900,-430]] },
  { name:'La Retombée', force:7, width:75, pts:[[930,-420],[1110,0],[1110,430],[860,760],[420,860],[190,980]] }
];

export const SITES = {
  epave:   { x:560, z:-395, name:'Balise de l’épave' },
  carcasse:{ x:-760, z:260, name:'Carcasse des Brisants' }
};

export const STORM = { r:230, speed:9, path:[[300,-100],[620,250],[980,560],[500,700],[-150,330],[-520,-60],[-100,-520],[250,-300]] };

export const GOODS = {
  bois:  { name:'Bois d’œuvre', mass:1.0 },
  sel:   { name:'Sel', mass:.8 },
  bronze:{ name:'Bronze', mass:1.6 },
  toile: { name:'Toile', mass:.5 },
  vivres:{ name:'Vivres', mass:.7 }
};
export const MARKET = { // prix de base ; null = non traité dans ce port
  havre:{ bois:8,  sel:23, bronze:null, toile:null, vivres:null },
  ambre:{ bois:18, sel:12, bronze:28, toile:34, vivres:11 }
};
export const SPREAD = .86; // part du prix affiché versée au joueur quand il vend

// Pièces de navire. `polar` : rendement de la voilure selon l'angle au vent (0° = vent debout, 180° = vent arrière), tous les 15°.
export const PARTS = {
  greement:{ label:'Gréement', options:{
    carre: { name:'Voiles carrées', cost:{}, mass:3, text:'Imbattables vent dans le dos. Refusent presque de remonter au vent.',
      polar:[0,0,0,.03,.14,.36,.6,.8,.93,1,1,.97,.94] },
    latin: { name:'Voiles latines', cost:{ ecus:50, bois:2 }, mass:2, text:'Remontent au vent et pardonnent les détours, mais plafonnent au portant.',
      polar:[0,0,.1,.5,.68,.79,.85,.86,.83,.77,.7,.63,.58] } } },
  quille:{ label:'Quille', options:{
    haute: { name:'Quille profonde', cost:{}, mass:3, draft:3.3, leeway:.05, turn:1, storm:.6, text:'Tient son cap et encaisse la houle. Interdit les eaux peu profondes.' },
    plate: { name:'Fond plat à dérives', cost:{ ecus:40, bois:1 }, mass:1, draft:1.4, leeway:.17, turn:1.25, storm:1.3, text:'Passe sur les récifs et vire court. Glisse de travers et souffre dans le gros temps.' } } },
  pont:{ label:'Pont', options:{
    cale:  { name:'Grande cale', cost:{}, mass:1, hold:12, text:'Panneau de charge et mât de levage : douze caisses.' },
    cloche:{ name:'Cloche de plongée', cost:{ ecus:40, bois:2, bronze:3 }, mass:4, hold:5, dive:true, text:'Une cloche de bronze et son bossoir. Ouvre les fonds marins, prend la place de la cale.' } } },
  equip:{ label:'Équipement', options:{
    rien:    { name:'Rien de particulier', cost:{}, mass:0, text:'Un coffre vide, un navire léger.' },
    tempete: { name:'Voiles de gros temps', cost:{ toile:4, ecus:20 }, needs:'voilerie', mass:1, stormproof:true, sailK:.95, text:'Toute la toile dans le grain, sans dommage. Un peu lourdes par beau temps.' },
    doublage:{ name:'Doublage de bronze', cost:{ bronze:3, ecus:40 }, needs:'cale', mass:3, hit:.3, text:'Les talonnages coûtent trois fois moins cher. Alourdit la coque.' } } },
  proue:{ label:'Proue', options:{
    nue:   { name:'Proue nue', cost:{}, mass:0, text:'Un simple beaupré.' },
    aiguille:{ name:'Aiguille de la Fracture', cost:null, mass:1, invert:true, text:'Un éclat tiède venu de l’autre côté. Retourne le courant autour du navire.' } } }
};
export const HULL = { mass:16, hold:8, max:100 };

export const DIVE = { air:4, rooms:{
  etrave: { name:'L’étrave', air:2, text:'Quelque chose luit sous les bordés brisés.', loot:'aiguille',
    found:'Un éclat de métal inconnu, tiède malgré le froid. L’eau autour de lui coule à l’envers. Au chantier, on pourrait le monter en proue.' },
  cabine: { name:'La cabine du capitaine', air:2, text:'Une porte gonflée, un coffre de plomb.', loot:'journal',
    found:'Le journal du « Premier Sillage », daté d’il y a onze ans. Dernière ligne : « Nous sommes revenus. Personne ne nous attendait à la bonne époque. » Une carte des courants y est jointe : ils apparaissent désormais tous sur la vôtre.' },
  soute:  { name:'La soute', air:2, text:'Des caisses encore scellées.', loot:'tresor',
    found:'Des lingots frappés d’un sceau que la Ligue d’Ambre paie sans poser de question : 160 écus.' } } };
export const LEAGUE_NEEDLE_PRICE = 120;

export const QUESTS = {
  commerce:{ title:'Premier chargement', text:'Achetez du bois à Havre-Sillage et vendez-le à Port-Ambre, à l’est. On accoste avec le bouton rouge, près du ponton.', goal:'ambre' },
  depart: { title:'Rejoindre la balise', text:'Une balise signale une épave au sud de l’Île Muette, au nord-est. Mettez toute la toile : le vent vous y porte.', goal:'epave' },
  bronze: { title:'Fabriquer la cloche', text:'Réunissez 3 bronze, 2 bois et 40 écus, puis touchez « Fabriquer » dans l’onglet Chantier de Havre-Sillage. Le bronze s’achète à Port-Ambre, ou se récupère aux Brisants avec un fond plat.', goal:'havre' },
  plonger:{ title:'Retourner sur l’épave', text:'La cloche est à bord. L’air est compté : vous ne visiterez pas tout.', goal:'epave' },
  aiguille:{ title:'Récupérer l’Aiguille', text:'La Ligue a pillé l’étrave après votre passage. L’éclat est en vente à Port-Ambre, à prix d’ami.', goal:'ambre' },
  monter: { title:'Monter l’Aiguille en proue', text:'Le chantier de Havre-Sillage peut fixer l’éclat sur le beaupré.', goal:'havre' },
  fracture:{ title:'Approcher la Fracture', text:'Au nord, le courant repousse tout navire. L’Aiguille peut le retourner. Gardez la toile haute.', goal:'fracture' },
  fin:    { title:'Mer libre', text:'Vous avez entendu la cloche de l’autre côté. La traversée viendra avec un navire capable d’y survivre.', goal:null }
};

// Colonie. `r` : encombrement ; `jobs` : postes ; `make`/`from` : production et matière consommée (`need` par unité) ; `rate` : unités par minute et par travailleur.
export const BUILDINGS = {
  maison:  { name:'Maison', r:5.2, cost:{ ecus:10, bois:4 }, text:'Quatre lits. Des habitants arrivent s’il reste des vivres.' },
  pecherie:{ name:'Pêcherie', r:5.4, cost:{ ecus:15, bois:4 }, shore:true, jobs:2, make:'vivres', rate:1.15, text:'Nourrit la colonie. Le surplus se vend à Port-Ambre.' },
  scierie: { name:'Scierie', r:6.2, cost:{ ecus:25, bois:3 }, jobs:2, make:'bois', rate:.95, text:'Le bois ne s’achète plus : il se charge.' },
  lin:     { name:'Champ de lin', r:7.5, cost:{ ecus:15, bois:2 }, jobs:2, make:'lin', rate:1.1, text:'Matière première de la toile.' },
  voilerie:{ name:'Voilerie', r:5.8, cost:{ ecus:35, bois:6 }, jobs:2, make:'toile', from:'lin', need:2, rate:.4, text:'Tisse le lin. Ouvre les voiles de gros temps au chantier.' },
  entrepot:{ name:'Entrepôt', r:6, cost:{ ecus:20, bois:6 }, text:'Agrandit le dépôt, d’autant plus qu’il est près du ponton.' },
  guet:    { name:'Phare de guet', r:4.6, cost:{ ecus:40, bois:5 }, steep:3.6, jobs:1, text:'Suit le grain sur la carte et dévoile la mer alentour. Plus il est haut, plus il voit loin.' },
  pilotes: { name:'Maison des pilotes', r:5.2, cost:{ ecus:45, bois:6, toile:2 }, jobs:1, text:'Le second apprend à tenir la barre sous toute la toile.' },
  comptoir:{ name:'Comptoir', r:5.8, cost:{ ecus:35, bois:8 }, jobs:1, text:'Un caboteur vend le surplus du dépôt à Port-Ambre pendant que vous naviguez.' },
  cale:    { name:'Cale sèche', r:7.5, cost:{ ecus:50, bois:8 }, shore:true, text:'Carène avec le bois du dépôt, sans payer. Ouvre le doublage de bronze.' }
};
export const TRADES = { pecherie:'pêche', scierie:'charpente', lin:'culture', voilerie:'tissage', guet:'guet', pilotes:'pilotage', comptoir:'négoce' };
export const STAGES = [ { name:'Campement', at:0 }, { name:'Village côtier', at:7 }, { name:'Bourg maritime', at:15 }, { name:'Ville portuaire', at:26 } ];
export const NAMES = ['Aubin','Ysaline','Gaspard','Enora','Lubin','Perrine','Malo','Isaure','Ronan','Clervie','Anselme','Nolwenn','Hippolyte','Azélie','Goulven','Philomène','Titouan','Églantine','Mériadec','Apolline','Elouan','Rosalie','Armel','Violaine','Judicaël','Sidonie','Briac','Honorine'];

// Caboteur : `keep` = réserve laissée au dépôt ; `load` = caisses par voyage ; `leg` = secondes par traversée ; `share` = part du prix de Port-Ambre versée à la colonie
export const COASTER = { load:8, leg:95, share:.8, keep:{ bois:8, vivres:10, toile:4 }, goods:['toile','bois','vivres'] };
export const ADVANCE = 40; // avance de la colonie après le sondage de l'épave
