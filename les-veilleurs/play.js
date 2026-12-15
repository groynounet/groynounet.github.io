'use strict';
const names={axe:'Hache',berry:'Baies',water:'Eau',bandage:'Bandage',wood:'Bois',stone:'Pierre',fiber:'Fibres',scrap:'Ferraille',herb:'Achillée',mushroom:'Girolles',can:'Conserve',rope:'Corde',soup:'Soupe',medkit:'Trousse de soins',filter:'Filtre',core:'Éclat de sève',battery:'Batterie',radio:'Radio',vest:'Veste renforcée',pack:'Sac de randonnée',boots:'Bottes',charm:'Ambre',bench:'Établi',well:'Collecteur d’eau',fence:'Palissade',fire:'Foyer renforcé',tower:'Relais',torch:'Torche',tent:'Tente',map:'Carte',coil:'Bobine',crate:'Caisse',truck:'Épave',sign:'Panneau',ruin:'Ruines',shambler:'Égaré',runner:'Rôdeur',guardian:'Gardien des racines'};
Object.assign(names,{knife:'Couteau',club:'Massue',pistol:'Pistolet',sabre:'Sabre des marées',trident:'Trident',blaster:'Éclateur',ammo:'Munitions',pearl:'Perle',coral:'Corail',basalt:'Basalte',resin:'Résine',crystal:'Cristal',silk:'Soie',ingot:'Lingot',plank:'Planche',hide:'Cuir',fish:'Poisson',coin:'Pièce',compass:'Boussole',boat:'Voilier',floor:'Dalle',wall:'Mur',door:'Porte',chest:'Coffre',sawmill:'Scierie',forge:'Forge',loom:'Métier à tisser',stove:'Fourneau',dock:'Chantier naval',lamp:'Lampe',farm:'Potager',bed:'Lit',portal:'Faille',crown:'Couronne',logs:'Réserve de bois',aid:'Infirmerie',tanker:'Citerne',dam:'Barrage',mine:'Mine',lighthouse:'Phare',wreck:'Épave',totem:'Monolithe',pier:'Ponton'});
const neutralRules=Object.freeze({speed:1,clock:1});
function rules(){return neutralRules}
function freeBuild(){return !!rules().free}
function infiniteUse(){return !!rules().infinite}
function canPay(cost){return freeBuild()||Object.entries(cost).every(([k,n])=>count(k)>=n)}
function pay(cost){if(!canPay(cost))return false;if(!freeBuild())for(let [k,n] of Object.entries(cost))s.bag[k]-=n;return true}
const effects={berry:[3,17,5],water:[0,0,45],bandage:[32,0,0],medkit:[85,0,0],soup:[28,55,20],can:[8,43,0],charm:[100,100,100]};
const recipes=[
 ['bench','Camp',{wood:3,stone:2},'Débloque l’équipement et les circuits.'],
 ['well','Camp',{wood:4,stone:2,fiber:2},'Produit de l’eau potable à volonté.'],
 ['fence','Camp',{wood:6,stone:4,rope:1},'Éloigne les égarés du camp la nuit.'],
 ['fire','Camp',{wood:2,stone:2},'Le feu rétablit lentement ta santé à proximité.'],
 ['bandage','Survie',{fiber:1,herb:1},'Rend 32 points de vie.'],
 ['soup','Survie',{mushroom:2,berry:1},'Rend 28 PV, 55 de satiété et 20 d’eau.','camp'],
 ['rope','Survie',{fiber:2},'Utile pour les constructions et les vêtements.'],
 ['filter','Survie',{fiber:1,stone:1},'À utiliser au bord de la rivière pour obtenir 3 eaux.'],
 ['medkit','Survie',{bandage:2,herb:1},'Rend 85 points de vie.'],
 ['radio','Signal',{scrap:3,wood:1},'Décode les trois relais de la vallée.','bench'],
 ['battery','Signal',{coil:3,core:3,scrap:3},'Alimente la grande antenne de la Vigie.','bench'],
 ['boots','Tenue',{rope:1,scrap:2},'Augmente ta vitesse de déplacement de 23 %.','bench'],
 ['vest','Tenue',{rope:2,scrap:4},'Réduit les dégâts reçus de 35 %.','bench'],
 ['pack','Tenue',{rope:2,wood:2},'Double le rendement de tes récoltes.','bench'],
 ['torch','Tenue',{wood:1,fiber:2},'Étend ton halo de lumière la nuit.'],
 ['charm','Survie',{core:3,herb:1},'Rétablit toutes tes jauges.']
].map(([id,cat,cost,desc,need])=>({id,cat,cost,desc,need,once:['Camp','Tenue','Signal'].includes(cat)}));
const desc={axe:'Maintiens le bouton de combat pour frapper les ennemis proches.',berry:'Une poignée de baies. +17 de satiété, +5 d’eau et +3 PV.',water:'Une bouteille d’eau claire. +45 d’eau.',can:'Une ration intacte. +43 de satiété et +8 PV.',wood:'Ramasse des bûches ou coupe des arbres.',stone:'Récolte les petits tas de pierres et les rochers.',fiber:'Cherche les touffes de paille dorée.',scrap:'Fouille les épaves et les ruines pour récupérer du métal.',herb:'Une plante médicinale à fleurs mauves.',mushroom:'Des champignons à cuisiner au feu de camp.',core:'Récupéré sur les créatures des bois. Trois éclats alimentent la batterie.',coil:'Un composant en cuivre récupéré en réactivant un relais.'};
Object.assign(desc,{resin:'Dans les forêts de Canopée et aux Fumerolles. Cherche aussi au camp des trappeurs.',plank:'Transforme du bois à la scierie ou fouille les réserves de bois.',ingot:'Utilise la forge ou explore la Mine du levant.',hide:'Les créatures et les trappeurs fournissent du cuir.',silk:'Récolte sur Canopée et le Givre. Se tisse aussi au refuge.',pearl:'Les plages de Corail cachent ces perles.',coral:'Sur les récifs de Corail, au nord-ouest de l’archipel.',crystal:'Ramasse les cristaux sur le Givre.',basalt:'Cette roche sombre abonde aux Fumerolles.',coin:'Monnaie du Comptoir. Termine des contrats ou combats des créatures.',fish:'Sur les rives et en mer. Cuisine tes prises au fourneau.',boat:'Choisis une destination sur la carte ou entre dans la mer depuis la côte.',compass:'Réduit le prix des voyages entre les lieux déjà visités.',ammo:'Réserve commune aux équipements à distance.'});
const quests=[
 ['Premier bivouac','Ramasser du bois','Cherche les bûches au sol ou approche-toi d’un tronc. Touche la main pour récolter.',3,()=>s.found.wood,'wood','wood'],
 ['Reprendre des forces','Manger ou boire','Depuis que la sève bleue a noyé la vallée, l’eau claire et les vivres sont précieux. La satiété et l’hydratation baissent d’heure en heure. Touche les baies ou l’eau dans ta ceinture.',1,()=>s.meals,'berry','eat'],
 ['Pierre par pierre','Récolter des pierres','Ramasse des pierres grises. Tu peux aussi extraire de la pierre des gros rochers.',2,()=>s.found.stone,'stone','stone'],
 ['L’atelier','Construire un établi','Ouvre la fabrication avec le marteau et construis un établi dans ton camp.',1,()=>s.bench,'bench','bench'],
 ['Un toit pour la nuit','Poser une dalle au refuge','Le bivouac deviendra ton foyer. Touche Refuge dans ta ceinture, choisis Sol puis une case du plan. Chaque nouvelle pièce agrandit ton abri.',1,()=>Build.objects().length,'floor','refuge'],
 ['Sur les ondes','Fabriquer la radio','Fouille la camionnette et les caisses. Depuis la rubrique Signal de la fabrication, assemble une radio.',1,()=>count('radio'),'radio','radio'],
 ['Les égarés','Vaincre un égaré','Les égarés étaient des habitants de la vallée avant que la sève ne les prenne. Maintiens le bouton de combat pour frapper. Quand le sol rougit, esquive. La flèche dorée te mène au plus proche.',1,()=>s.kills,'shambler','foe'],
 ['Au-delà du bivouac','Découvrir un nouveau lieu','Touche la mini-carte, choisis un lieu puis Suivre ce lieu. Chaque lieu découvert s’inscrit sur la carte et ouvre le voyage rapide.',1,()=>s.seen.length-1,'map','map'],
 ['La voix des pins','Réactiver les relais','Rejoins le Bois d’ambre, Ferraille et les Marais. Utilise la main au pied de chaque antenne.',3,()=>s.relays.length,'tower','relays'],
 ['La sève bleue','Obtenir des éclats de sève','Les créatures laissent un éclat après un combat. Garde trois éclats pour la batterie.',3,()=>count('battery')?3:count('core'),'core','core'],
 ['Le dernier circuit','Assembler la batterie','Utilise les trois bobines de cuivre et les éclats de sève. La recette est dans Signal.',1,()=>count('battery'),'battery','battery'],
 ['Avant la Vigie','Fabriquer la veste renforcée','Maël parlait d’un cœur qui bat sous la Vigie. Avant d’y aller, tresse de la corde avec des fibres et assemble une veste à l’établi. Elle réduit les dégâts reçus.',1,()=>count('vest'),'vest','vest'],
 ['Sous les racines','Vaincre le Gardien','Rejoins la Vigie au sud-est. Esquive quand le sol rougit. Garde des bandages sous la main.',1,()=>s.boss,'guardian','guardian'],
 ['Les Veilleurs','Émettre depuis la Vigie','Utilise la grande antenne au sud-est pour avertir les survivants.',1,()=>s.won,'tower','signal'],
 ['L’archipel','Explorer le monde','Retrouve les Veilleurs au port puis pars vers les îles.',landmarks.length,()=>s.seen.length,'map','explore']
];
// Les étapes sont repérées par leur identifiant. Les anciennes sauvegardes stockaient une position dans cette liste.
const oldQuests=['wood','stone','bench','radio','relays','core','battery','guardian','signal','explore'];
const tutoSteps=quests.length-1,questIndex=id=>quests.findIndex(q=>q[6]===id),questIs=(...ids)=>ids.includes(quests[s.quest]?.[6]);
const letters=[
 'Jour 0. La sève bleue a englouti la vallée. Hier, j’ai entendu trois mots à la radio. « Ici les Veilleurs. » Si quelqu’un est encore là, je veux le retrouver.',
 '« Ici Maël. Le vieux relais fonctionne encore. Après la crue, nous avons laissé des bobines dans les trois antennes. La Vigie a besoin des trois. »',
 '« N’approchez plus des fleurs bleues. Les égarés ne supportent pas la lumière d’un grand feu. Nous sommes partis à l’aube, vers la côte. »',
 '« On entend battre un cœur sous la Vigie. Ses racines ont envahi le poste émetteur. Quand la terre rougit, éloigne-toi. »',
 '« On te reçoit cinq sur cinq ! Suis la rivière vers la mer. Au lever du jour, on allumera les feux du port. Tu n’es plus seul. »'
];
const storeName='les-veilleurs-03';
const health={shambler:50,runner:36,guardian:420};
function maxHealth(o){
 if(o.wave)return 40+o.wave*13+(o.k==='guardian'?190:0);
 if(o.elite)return 270+(o.site-17)*75+(o.site===21?340:0)+(o.tier||0)*125;
 return health[o.k]+(o.site>=17?30+9*(o.site-17)+(o.tier||0)*12:0)
}
function freshFoe(o){return {...o,hp:o.site===21&&o.elite?0:maxHealth(o),cool:0,dir:'down',walk:false}}
function journeyState(){return {tier:0,seals:[],story:0,orders:0,request:null,best:0,wave:0,matching:0,relics:[0,0,0],trade:0,catches:0,history:[],crafts:{},rewards:[],pass:0,flags:{}}}

function createState(){
 return {x:X,y:Y,dir:'down',hp:100,food:86,water:78,xp:0,level:1,minutes:8*60+10,quest:0,qv:2,meals:0,kills:0,deaths:0,
 bag:{axe:1,berry:4,water:3,bandage:2},found:{},used:{},seen:[0],relays:[],bench:false,well:false,fence:false,fire:false,boss:false,won:false,crafted:0,
 foes:land.mobs.map(freshFoe),mark:null,journey:journeyState(),boatMode:false,base:[],v:2}
}
function migrate(state){
 if(!state?.bag||!state?.foes)return createState();
 let a=createState(),old=state.v!==2||state.foes.length!==land.mobs.length;
 if(old){if(state.boss)for(let f of a.foes)if(f.site===4&&f.k==='guardian')f.hp=0;state={...state,v:2,foes:a.foes,used:{},boatMode:false};if(geo.coast(state.x,state.y)<0){state.x=X;state.y=Y}}
 if(state.qv!==2){state={...state,qv:2,quest:Math.max(0,questIndex(oldQuests[state.quest]))}}
 return {...a,...state,journey:{...journeyState(),...state.journey}}
}
let saved=true,prefs={sfx:true,music:true,hints:true,pace:1},s=createState();
try{let state=JSON.parse(localStorage.getItem(storeName));s=migrate(state);
 if(state&&state.v!==2&&!localStorage.getItem(storeName+'-v1'))localStorage.setItem(storeName+'-v1',JSON.stringify(state));
 Object.assign(prefs,JSON.parse(localStorage.getItem(storeName+'-prefs')))}catch(e){saved=false}
function save(){try{localStorage.setItem(storeName,JSON.stringify(s));localStorage.setItem(storeName+'-prefs',JSON.stringify(prefs));saved=true}catch(e){saved=false}}
const dist=(a,b)=>hyp(a.x-b.x,a.y-b.y),count=id=>s.bag[id]||0,day=()=>1+Math.floor(s.minutes/1440),hour=()=>s.minutes%1440/60,isNight=()=>hour()>=19||hour()<6,night=()=>clamp(Math.max(6.6-hour(),hour()-18)*.7,0,1),home=()=>hyp(s.x-X,s.y-Y),dirOf=(x,y)=>Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
function needXP(){return 50+(s.level-1)*25}
function xp(n){
 s.xp+=n;
 while(s.xp>=needXP()){s.xp-=needXP();s.level++;s.hp=100;Sound.play('level');toast('Niveau '+s.level+'  ·  Santé rétablie','charm')}
}
let playing=false,menu='',t=0,walk=false,cd=0,hit=0,harvest=0,dash=0,dashCD=0,dashV=[0,0],angle=0,fx=[],target=null,moveTo=null,moveX=0,moveY=0,step=0,saveT=0,drain=0,sceneT=0,danger=0,shake=0;
let nearby=[],attackHeld=false,handHeld=false,keys=new Set(),messages=[];
function particle(x,y,col,amount=6,spread=16,life=.35){
 for(let i=0;i<amount;i++){let a=Math.random()*TAU,r=spread*Math.random();fx.push({x,y,vx:Math.cos(a)*r,vy:Math.sin(a)*r-22,color:col,d:life,life})}
}
function number(x,y,text,color='#ffedb4'){fx.push({x,y,text,color,life:.86,d:.86,vx:0,vy:-19})}
function give(id,n=1,show=false){
 s.bag[id]=count(id)+n;s.found[id]=(s.found[id]||0)+n;
 if(show)number(s.x,s.y-41,'+'+n+' '+names[id])
}
function progress(){
 while(s.quest<quests.length-1){
 let q=quests[s.quest];if(!(q[4]()>=q[3]))break;
 s.quest++;Sound.play('quest');xp(20);
 toast(q[0]+'  ·  +20 XP','check');if(questIs('radio'))give('bandage');if(questIs('core'))give('medkit');
 }
 save()
}
const parts=()=>Build.objects();
const extraLoot=['pearl','basalt','silk','coral','resin','crystal','core','ingot','fish','hide','coin','plank','rope','ammo','medkit'];
const newPlaces=['logs','aid','tanker','dam','mine','lighthouse','wreck','totem','pier'];
function usable(o){
 if(o.builtPart)return !o.floor&&o.k!=='wall'&&o.k!=='lamp';
 if(o.k==='totem'||o.k==='lighthouse'||o.k==='pier')return true;

 if(o.built&&!s[o.k])return false;
 if(o.k==='tower')return o.site===4?!s.won:!s.relays.includes(o.site);
 if(s.used[o.id]>s.minutes)return false;
 return !['fence','bush','reed','flower'].includes(o.k)
}
const woodTypes=['palm','embertree','frostpine','relictree','pine','fir','birch','stump','snag','log'],obstacles=['tent','truck','ruin','tower','bench','well','fire','crate','sign'];
function yields(o){return woodTypes.includes(o.k)?'wood':o.k==='rock'?'stone':o.k}
function clearance(o){return hyp(s.x-o.x,s.y-o.y+(o.ry||0)*.44)-Math.min(o.r,34)}
function nearbyTarget(){
 if(s.boatMode)return {k:"sea",x:s.x,y:s.y};
 let best=40,result=null;
 for(let o of nearby){
 if(!usable(o))continue;
 let score=clearance(o)-(o.builtPart?12:0)+(o.k===yields(o)&&!obstacles.includes(o.k)?-10:0);
 if(yields(o)===quests[s.quest][5]&&score<45)score-=21;
 if(score<best){best=score;result=o}
 }
 if(geo.wet(s.x,s.y)<9&&(!result||best>12))return {k:'river',x:s.x,y:s.y};
 return result
}
function interact(o=target){
 if(menu||harvest>0)return;
 if(s.boatMode)return Voyage.fish();
 if(!o){if(!handHeld)toast('Rapproche-toi d’un objet à récolter.','pack');return}
 if(o.k!=='river'&&(!usable(o)||clearance(o)>66))return;
 let k=o.k,key=yields(o),amount=1+Gear.bonus('pack'),delay=600;
 if(o.builtPart){harvest=.36;return Build.interact(o)}
 if(o.site===10&&k==='bench')return Voyage.shop();
 if(k==='lighthouse'||k==='pier')return Workshop.open('dock');
 if(k==='totem')return Voyage.totem(o.site);
 if(newPlaces.includes(k)){
   if(k==='aid'&&o.site===6)s.journey.flags.aid=true;
   let loot={logs:{plank:4,wood:6},aid:{medkit:1,bandage:3,herb:3},tanker:{water:4,scrap:3},dam:{scrap:4,ingot:2},mine:{ingot:3,stone:5,coin:4},wreck:{rope:2,fish:3,scrap:3}}[k];
   if(loot){s.used[o.id]=s.minutes+780;harvest=.45;Voyage.reward(loot);xp(10);Sound.play('chest');return progress()}
 }

 s.dir=dirOf(o.x-s.x,o.y-s.y);harvest=.38;
 if(k==='tent')return openMenu('camp');
 if(k==='fire')return openCraft('Survie','soup');
 if(k==='bench')return openCraft('Signal',count('radio')?'battery':'radio');
 if(k==='sign')return o.site===9?Workshop.open('dock'):o.site===10?Voyage.shop():o.site===13?Voyage.arena():openMenu('map');
 if(k==='tower'){
 if(!count('radio'))return toast('Fabrique d’abord une radio.','radio');
 if(o.site===4){
 if(!count('battery'))return toast('Il manque la batterie.','battery');
 if(!s.boss)return toast('Le Gardien bloque le signal.','tower');
 s.won=true;progress();Sound.play('win');openMenu('win');return}
 s.relays.push(o.site);give('coil');give('bandage');xp(30);s.mark=null;progress();Sound.play('radio');return readLetter(o.site)
 }
 if(k==='well'){give('water',2,true);Sound.play('splash');progress();return}
 if(k==='river'){
 if(!count('filter'))return openCraft('Survie','filter');
 if(!infiniteUse())s.bag.filter--;give('water',3,true);Sound.play('splash');progress();return
 }
 if(['crate','truck','ruin'].includes(k)){
 let loot=k==='truck'?{scrap:3,water:1}:k==='ruin'?{scrap:2,bandage:1,herb:2}:{scrap:2,can:1,water:1,bandage:1};
 if(o.site===8)loot.wood=4;if(o.site===6)loot.medkit=1;
 Object.entries(loot).forEach(([id,n])=>give(id,n));delay=1440;
 Sound.play('chest');toast(Object.entries(loot).map(([id,n])=>'+'+n+' '+names[id].toLowerCase()).join('  ·  '),'pack')
 }else{
 let n=amount*(woodTypes.includes(k)||k==='rock'||k==='fiber'||k==='berry'||k==='wood'?2:1);
 give(key,key==='ammo'?n*8:n,true);
 if(['pine','fir','birch','palm','relictree'].includes(k)&&o.v%2===0)give('resin',1);
 if(k==='rock'&&geo.isle(o.x,o.y)===2)give('basalt');
 Sound.play(key==='wood'?'wood':key==='stone'?'stone':'pick');
 if(woodTypes.includes(k)||k==='rock'){harvest=.56;angle=Math.atan2(o.y-s.y,o.x-s.x);cd=.32}
 }
 particle(o.x,o.y-8,'#ffe99d',9,46);xp(4);s.used[o.id]=s.minutes+delay;target=null;progress()
}
function canCraft(r){
 if(r.once&&(s[r.id]||count(r.id)))return 'Terminé';
 if(freeBuild())return '';
 if(r.need==='bench'&&!s.bench)return 'Établi requis';
 if((r.cat==='Camp'||r.need==='camp')&&home()>158)return 'Rejoins le camp';
 if(Object.keys(r.cost).some(k=>count(k)<r.cost[k]))return 'Matériaux manquants';
 return ''
}
function craft(id){
 let r=recipes.find(r=>r.id===id);if(!r||canCraft(r))return;
 pay(r.cost);
 if(r.cat==='Camp'){s[id]=true;settle(s)}else give(id);
 s.crafted++;Sound.play('build');xp(9);toast(names[id]+(r.cat==='Camp'?' · Construction terminée':' · Fabrication terminée'),id);
 progress();openCraft(r.cat,id)
}
function consume(id){
 if(!count(id)||!effects[id])return;
 let [h,f,w]=effects[id];if(!(h&&s.hp<100||w&&s.water<100||f&&s.food<100)){toast('Jauges déjà pleines',id);return}
 if(!infiniteUse())s.bag[id]--;s.hp=Math.min(100,s.hp+h);s.food=Math.min(100,s.food+f);s.water=Math.min(100,s.water+w);s.meals=(s.meals||0)+1;
 Sound.play(h>=30?'heal':id==='water'?'splash':'eat');particle(s.x,s.y-18,'#8ef791',9,35,.6);toast(names[id]+' · '+[h?'+'+h+' PV':'',f?'+'+f+' satiété':'',w?'+'+w+' eau':''].filter(Boolean).join('  '),id);
 progress()
}
function settle(a){
 for(let o of nearby){
 if(!o.r||o.built&&!s[o.k])continue;
 let dx=a.x-o.x,dy=a.y-o.y+o.ry*.67,rx=o.r+5,ry=o.ry+4;
 if(Math.abs(dx)>=rx||Math.abs(dy)>=ry)continue;
 let z=hyp(dx/rx,dy/ry);
 if(z<1){a.x=o.x+dx/(z||1);a.y=o.y-o.ry*.67+(z?dy/z:ry)}
 }
 a.x=clamp(a.x,18,W-18);a.y=clamp(a.y,28,H-14)
}
function dashNow(){
 if((dashCD>0&&!rules().rapid)||menu)return;
 let v=moveVector();if(!v[0]&&!v[1])v={left:[-1,0],right:[1,0],down:[0,1],up:[0,-1]}[s.dir];
 dashV=v;dash=.22;dashCD=rules().rapid?0:1.35;Sound.play('dodge')
}
function hurt(n){
 if(dash>0||hit>.18||s.hp<=0||rules().god)return;
 n=Math.max(1,Math.ceil(n*[1,.65,.55,.45][Gear.bonus('vest')]*(1-.035*s.journey.relics[1])));s.hp=Math.max(0,s.hp-n);hit=.46;shake=3;Sound.play('hurt');number(s.x,s.y-37,'−'+n,'#ff8877');
 if(s.hp<=0){s.deaths++;Voyage.endWave();Sound.play('death');openMenu('death');save()}
}
let swingLength=.42,shots=[],impacts=[];
function strike(){
 if(cd>0||menu||s.boatMode)return;
 let st=Gear.stats();if(!Gear.ready()){cd=.36;return}
 const enemies=s.foes.filter(o=>o.hp>0&&dist(s,o)<st.range+(o.k==='guardian'?14:0)).sort((a,b)=>dist(s,a)-dist(s,b));
 let z=enemies[0];if(z){angle=Math.atan2(z.y-s.y,z.x-s.x);s.dir=dirOf(z.x-s.x,z.y-s.y)}
 else angle={left:Math.PI,right:0,up:-1.57,down:1.57}[s.dir];
 swingLength=cd=st.cooldown;Sound.play('swing');
 if(st.ranged){
   shots.push({x:s.x,y:s.y-17,u:z?z.x:s.x+Math.cos(angle)*st.range,v:z?z.y-16:s.y-17+Math.sin(angle)*st.range,left:.14,id:Gear.current()});
   particle(s.x+Math.cos(angle)*15,s.y-17+Math.sin(angle)*13,'#fff0a5',7,36,.12);
 }
 for(let o of enemies){
  if(st.ranged&&o!==z)break;
  if(Math.cos(Math.atan2(o.y-s.y,o.x-s.x)-angle)<.03)continue;
  let dmg=rules().lethal?o.hp:round(st.damage*(1+s.journey.relics[0]*.1));o.hp-=dmg;o.hit=.16;
  if(o.k!=='guardian'){o.x+=Math.cos(angle)*5;o.y+=Math.sin(angle)*5;settle(o)}
  Sound.play('hit');particle(o.x,o.y-14,'#afffdc',9,51);number(o.x,o.y-36,dmg);shake=1;
  if(o.hp<=0)slain(o)
 }
 if(st.ranged||z)Gear.wear()
}
function slain(o){
 o.hp=0;o.dead=s.minutes+860;s.kills++;
 if(o.k==='guardian'&&!o.elite&&!o.wave)s.boss=true;
 give('core');give('coin',o.elite?30:o.wave?1:3);if(s.kills%2===0)give('hide');if(s.kills%3===0)give('bandage');
 Sound.play('kill');xp(o.k==='guardian'?90:13);particle(o.x,o.y-19,'#32efd4',18,59,.55);
 if(o.elite)Voyage.elite(o);else if(!o.wave)toast('+1 Éclat de sève  ·  +3 Pièces'+(s.kills%2===0?'  ·  +1 Cuir':''),'core');
 progress()
}
function enemy(o,dt){
 let boss=o.k==='guardian',run=o.k==='runner',base=land.mobs[o.id];
 if(rules().freeze){o.walk=false;o.hit=Math.max(0,(o.hit||0)-dt);return}
 if(o.hp<=0){if(!boss&&!o.wave&&o.dead<s.minutes&&dist(base,s)>150)Object.assign(o,freshFoe(base),{hit:0,wind:0,training:false});return}
 let d=dist(s,o);if(d>390&&!o.wave)return;
 let reach=boss?49:23,radius=boss?171:run?121:98;
 o.cool=Math.max(0,o.cool-dt);o.hit=Math.max(0,(o.hit||0)-dt);
 o.walk=false;
 if(o.wind>0){
   o.wind-=dt;
   if(o.wind<=0){o.cool=boss?1.06:1.3;o.attack=.3;if(d<reach+(boss?13:7)&&!s.boatMode)hurt((boss?30:run?8:12)+(o.tier||0)*2+(o.wave||0));if(boss){particle(o.x,o.y,'#f08959',32,125,.52);shake=3}}
   return
 }
 o.attack=Math.max(0,(o.attack||0)-dt);
 const chase=!s.boatMode&&(o.training||o.wave||d<radius+(isNight()?41:0)+(o.elite?72:0)&&home()>(s.fence?155:94)&&(!boss||dist(base,s)<(o.elite?340:250)));
 let dest=chase?s:base,a=Math.atan2(dest.y-o.y,dest.x-o.x);
 if(chase){
   danger=Math.max(danger,1-d/225);o.dir=dirOf(s.x-o.x,s.y-o.y);
   if(o.elite||o.wave&&boss)Voyage.special(o,dt);
   if(d<reach){if(!o.cool){o.wind=boss?.74:.39;if(boss)Sound.play('roar')}return}
 }else if(dist(o,dest)<6)return;
 let speed=dt*(run?84:boss?46:37)*(isNight()?1.12:1)*(o.hit?.3:1)*(o.site===20?1.5:1)*(o.wave?1.2:1);
 let bx=o.x,by=o.y;
 o.x+=Math.cos(a)*speed;o.y+=Math.sin(a)*speed;o.walk=true;
 for(let b of s.foes)if(b!==o&&b.hp>0&&Math.abs(o.x-b.x)<17&&Math.abs(o.y-b.y)<16){
 let dis=dist(b,o);if(dis<16){o.x+=(o.x-b.x)*dt*4;o.y+=(o.y-b.y)*dt*4}
 }
 settle(o);
 if(geo.coast(o.x,o.y)<0){o.x=bx;o.y=by}
}
function moveVector(){
 let has=(...codes)=>+codes.some(c=>keys.has(c)),x=moveX+has('ArrowRight','KeyD')-has('ArrowLeft','KeyA','KeyQ'),y=moveY+has('ArrowDown','KeyS')-has('ArrowUp','KeyW','KeyZ');
 if((x||y)&&moveTo)moveTo=null;
 if(moveTo){let d=dist(moveTo,s);x=(moveTo.x-s.x)/(d||1);y=(moveTo.y-s.y)/(d||1)}
 let l=Math.max(1,hyp(x,y));return [x/l,y/l]
}
function update(dt){
 if(menu||!playing)return;
 let before=isNight();
 s.minutes+=dt*3*rules().clock;
 Voyage.tick(dt);
 if(menu)return;
 shots=shots.filter(a=>(a.left-=dt)>0);
 if(before!==isNight())toast(isNight()?'La nuit tombe. Les égarés s’agitent.':'Le jour se lève.','torch');
 if(!rules().needs){
 s.food=Math.max(0,s.food-dt*(!s.boatMode&&geo.isle(s.x,s.y)===3?.35:.15));s.water=Math.max(0,s.water-dt*(!s.boatMode&&geo.isle(s.x,s.y)===2?.37:.2));
 if((s.food===0||s.water===0)&&(drain-=dt)<=0){drain=3;hurt(3);if(menu)return}
 }else{s.food=s.water=100}
 if(s.fire&&home()<80&&s.hp>0)s.hp=Math.min(100,s.hp+dt*1.6);
 for(let [i,l] of landmarks.entries())if(!s.seen.includes(i)&&dist(s,l)<123){s.seen.push(i);xp(12);toast(l.name+'  ·  +12 XP','map');progress()}
 if(s.mark!==null&&dist(s,landmarks[s.mark])<55)s.mark=null;
 cd=Math.max(0,cd-dt*(rules().rapid?4:1));hit=Math.max(0,hit-dt);dash=Math.max(0,dash-dt);dashCD=Math.max(0,dashCD-dt);shake=Math.max(0,shake-dt*20);harvest=Math.max(0,harvest-dt*(rules().rapid?4:1));
 nearby=land.list.concat(parts()).filter(o=>Math.abs(s.x-o.x)<460&&Math.abs(s.y-o.y)<460&&(!o.built||s[o.k]));
 let [x,y]=dash>0?dashV:moveVector();
 walk=!!(x||y);
 if(walk){
 if(cd<.18)s.dir=dirOf(x,y);let water=geo.creek(s.x,s.y);
 let v=(s.boatMode?255:dash?350:174)*[1,1.23,1.33,1.43][Gear.bonus('boots')]*(water&&!dash?.68:1)*dt*rules().speed*(prefs.pace||1);
 if(moveTo)v=Math.min(v,dist(moveTo,s));
 let ox=s.x,oy=s.y;
 for(let m=Math.ceil(v/7);m>0;m--){let d=Math.min(7,v);v-=d;s.x+=x*d;s.y+=y*d;
 if(!rules().ghost)settle(s);else{s.x=clamp(s.x,18,W-18);s.y=clamp(s.y,28,H-14)}
 if(geo.coast(s.x,s.y)<0&&!count('boat')&&!freeBuild()){
 s.x=ox;s.y=oy;moveTo=null;if(!harvest){toast('Construis un voilier dans les ateliers.','boat');harvest=.5}break
 }}
 let sea=geo.coast(s.x,s.y)<0;
 if(sea!==s.boatMode){s.boatMode=sea;Sound.play('splash');particle(s.x,s.y,'#a9eeee',18,75)}
 water=water||sea;
 step-=dt;if(step<=0){Sound.play(water?'splash':'step');step=.23;particle(s.x,s.y,water?'#b9ffff':'#e5c27e',3,23,.18)}
 if(moveTo){moveTo.ttl-=dt;if(dist(moveTo,s)<(moveTo.obj?moveTo.obj.r+27:4)||moveTo.ttl<0){if(moveTo.obj)interact(moveTo.obj);moveTo=null}}
 }
 target=nearbyTarget();if((handHeld||keys.has('KeyE'))&&target&&!target.builtPart&&!newPlaces.includes(target.k)&&!['fire','tent','bench','well','river','sign','tower'].includes(target.k))interact();if(attackHeld||keys.has('Space'))strike();
 danger=0;
 for(let o of s.foes){enemy(o,dt);if(menu)return}
 if((saveT-=dt)<=0){saveT=3;save()}
 if((sceneT-=dt)<=0){sceneT=.28;Sound.scene(night(),clamp(1-Math.min(geo.wet(s.x,s.y),geo.coast(s.x,s.y))/132,0,1),clamp(1-hyp(s.x-X-43,s.y-Y-6)/120,0,1),danger)}
}
