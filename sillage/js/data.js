// SILLAGE — données du jeu (aucune logique ici). Ajouter une île, une pièce ou une marchandise se fait dans ce fichier.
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
  bronze:{ name:'Bronze', mass:1.6 }
};
export const MARKET = { // prix de base ; null = non traité dans ce port
  havre:{ bois:8,  sel:23, bronze:null },
  ambre:{ bois:18, sel:12, bronze:40 }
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
    cloche:{ name:'Cloche de plongée', cost:{ ecus:60, bois:2, bronze:3 }, mass:4, hold:5, dive:true, text:'Une cloche de bronze et son bossoir. Ouvre les fonds marins, prend la place de la cale.' } } },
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
export const LEAGUE_NEEDLE_PRICE = 180;

export const QUESTS = {
  depart: { title:'Rejoindre la balise', text:'Une balise signale une épave au sud de l’Île Muette, au nord-est. Mettez toute la toile : le vent vous y porte.', goal:'epave' },
  bronze: { title:'Obtenir une cloche de plongée', text:'Le chantier de Havre-Sillage peut la fondre : 3 bronze, 2 bois, 60 écus. Achetez le bronze à Port-Ambre, ou arrachez-le à la carcasse des Brisants avec un fond plat.', goal:'havre' },
  plonger:{ title:'Retourner sur l’épave', text:'La cloche est à bord. L’air est compté : vous ne visiterez pas tout.', goal:'epave' },
  aiguille:{ title:'Récupérer l’Aiguille', text:'La Ligue a pillé l’étrave après votre passage. L’éclat est en vente à Port-Ambre, à prix d’ami.', goal:'ambre' },
  monter: { title:'Monter l’Aiguille en proue', text:'Le chantier de Havre-Sillage peut fixer l’éclat sur le beaupré.', goal:'havre' },
  fracture:{ title:'Approcher la Fracture', text:'Au nord, le courant repousse tout navire. L’Aiguille peut le retourner. Gardez la toile haute.', goal:'fracture' },
  fin:    { title:'Mer libre', text:'Vous avez entendu la cloche de l’autre côté. La traversée viendra avec un navire capable d’y survivre.', goal:null }
};
