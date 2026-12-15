'use strict';
const vbtn=(cmd,label,cl='minor',locked=false)=>'<button class="'+cl+'" data-v="'+cmd+'" '+(locked?'disabled':'')+'>'+label+'</button>';
const vlist=(cost)=>Object.entries(cost).map(([k,n])=>'<span class="vPrice" title="'+names[k]+'">'+art(k)+n+' '+names[k]+'</span>').join('');
const costLine=cost=>'<div class="needs">'+Object.entries(cost).map(([k,n])=>btn('material-none-'+k,art(k)+count(k)+' / '+n,count(k)<n?'lack':'')).join('')+'</div>';
function showVoyage(id,title,im,html){menu=id;resetInput();panel(title,im,html)}
const Workshop=(()=>{
 const stations=['sawmill','forge','loom','stove','dock'];
 const catalog={
  sawmill:[['plank',3,{wood:4},'Du bois sec pour les coques et les améliorations.'],['resin',2,{wood:3,herb:1},'Une résine extraite des pins.'],['wood',2,{plank:1},'Récupère le bois d’une planche.']],
  forge:[['ingot',2,{scrap:3,stone:2},'Un métal précieux pour l’équipement.'],['ammo',24,{scrap:2,basalt:1},'Un lot de réserve.'],['compass',1,{ingot:2,pearl:1,core:1},'Voyage sans payer entre les lieux déjà explorés.']],
  loom:[['rope',3,{fiber:3},'Des cordes pour le voilier.'],['silk',1,{fiber:5,hide:1},'Un tissage fin pour les améliorations rares.'],['bandage',3,{herb:2,fiber:1},'Un lot de pansements pour la traversée.']],
  stove:[['soup',2,{fish:1,herb:1},'Chaudrée du pêcheur.'],['can',3,{mushroom:2,fish:2},'Des provisions pour tes voyages.'],['charm',1,{pearl:1,herb:2},'Un repas de fête qui restaure les trois jauges.']],
  dock:[['boat',1,{plank:6,rope:3,resin:2,scrap:3},'Construit au port à distance. Entre dans la mer depuis la côte ou sélectionne une île sur la carte.'],['rope',1,{fiber:2},'Tresse les fibres récoltées en chemin.'],['plank',1,{wood:3},'Débit manuel. Construis une scierie pour économiser du bois.']]
 };
 function open(k='dock',idx=0){
  const [id,n,cost,desc]=catalog[k][idx],needs=k!=='dock'&&!Build.has(k)&&!freeBuild(),owned=['boat','compass'].includes(id)&&count(id);
  let tabs='<div class="tabs stations">'+stations.map(j=>vbtn('work '+j,art(j)+'<span>'+({sawmill:'Scierie',forge:'Forge',loom:'Tissage',stove:'Cuisine',dock:'Port'})[j]+'</span>',k===j?'active':'')).join('')+'</div>';
  let left='<div class="list">'+catalog[k].map(([m,a],i)=>vbtn('work '+k+' '+i,art(m)+'<span>'+names[m]+'</span><b>×'+a+'</b>',idx===i?'chosen':'')).join('')+
    (k==='forge'?vbtn('gear','Équipement ›','minor'):vbtn('build','Plan du refuge ›','minor'))+'</div>';
  let right='<div class="detail"><h3>'+names[id]+' ×'+n+'</h3><p>'+desc+'</p>'+(owned?'<small>Déjà obtenu</small>':costLine(cost))+
   (needs?vbtn('build','Construire • '+names[k],'primary'):owned?vbtn('map 17','Ouvrir la carte','primary'):vbtn('make '+k+' '+idx,canPay(cost)?'Fabriquer':'Ressources manquantes','primary',!canPay(cost)))+'</div>';
  showVoyage('workshop','Ateliers','tools',tabs+'<div class="pair">'+left+right+'</div>')
 }
 function make(k,i){
   let [id,n,c]=catalog[k][i];if((k!=='dock'&&!Build.has(k)&&!freeBuild())||(['boat','compass'].includes(id)&&count(id))||!pay(c))return;
   give(id,n);s.journey.crafts[id]=(s.journey.crafts[id]||0)+n;s.crafted++;xp(14);progress();Sound.play('build');toast(names[id]+' ×'+n,id);open(k,i)
 }
 return {open,make}
})();
const Voyage=(()=>{
 const loc=i=>dist(s,landmarks[i]);
 const J=()=>s.journey;
 const flags=()=>J().flags;
 const bosses=['La Nacre','Le Fondeur','Le Dormeur','La Roncière','Le Souverain'];
 const dyes=['#55fff0','#ff8758','#bddfff','#eaf371','#de99ff'];
 const theme=id=>dyes[id-17]||'#ff9249';
 const bossName=o=>o.elite?bosses[o.site-17]:o.wave?'Champion des pins':names[o.k];
 const sealLoot=['pearl','basalt','crystal','silk'];
 function reward(items){
   for(let [k,n] of Object.entries(items))give(k,n);
   toast(Object.entries(items).map(([k,n])=>'+'+n+' '+names[k]).join(' · '),Object.keys(items)[0])
 }
 const story=[
  ['Des braises sous la pluie','Maël','On ne passera pas un deuxième hiver sous la toile. Je te confie les clés de notre ancienne parcelle.','Construire un refuge de niveau 2',()=>Build.level()>=2,{scrap:5,wood:8,coin:10},'build','floor'],
  ['La dernière infirmière','Lise','Mon équipe a quitté l’Abri en catastrophe. Il reste des médicaments dans nos deux tentes.','Fouiller l’infirmerie de l’Abri',()=>flags().aid,{medkit:2,herb:4,coin:14},'map 6','aid'],
  ['À prix d’or','Nino','Les convois se font rares. Pour que mon commerce tienne, j’ai besoin de clients.','Faire un achat au Comptoir',()=>J().trade>0,{plank:4,resin:2,coin:16},'map 10','coin'],
  ['Le vent d’est','Maël','Dans le journal de bord de mon frère, personne n’a signé la dernière page. Il a fait cap sur les îles.','Construire un voilier',()=>count('boat'),{rope:3,can:4,water:3},'work dock','boat'],
  ['À la dérive','Lise','J’ai vu de l’argent sous les vagues. On pourrait nourrir tout le village.','Pêcher trois fois en mer',()=>J().catches>=3,{coin:30,ingot:3},'map 9','fish'],
  ['Le chant du récif','Nino','Une boussole prise sur une épave tourne en rond depuis trois jours. Je crois que quelqu’un nous appelle.','Obtenir le sceau de Corail',()=>J().history.includes(17),{coral:5,pearl:2},'map 17','coral'],
  ['Sous la cendre','Maël','Le sol respire près de la mine. Regarde où tu mets les pieds.','Obtenir le sceau des Fumerolles',()=>J().history.includes(18),{basalt:5,resin:4},'map 18','basalt'],
  ['Les vivants du nord','Lise','Une station de recherche dort sous les glaces. Leur dernier message parle du Cœur.','Obtenir le sceau du Givre',()=>J().history.includes(19),{crystal:5,silk:2},'map 19','crystal'],
  ['Le pacte des racines','Maël','Sous le plus grand arbre, mon frère a gravé quatre signes et une adresse.','Obtenir le sceau de Canopée',()=>J().history.includes(20),{hide:8,coin:40},'map 20','silk'],
  ['La lumière au fond','La Vigie','Le dernier signal vient du centre de la mer. Rassemble les sceaux et touche le monolithe.','Vaincre le Souverain',()=>J().tier>0,{coin:100,core:20},'map 21','portal'],
  ['Les nouveaux Veilleurs','Lise','Les cloches de la côte ont sonné toute la nuit. Construisons un foyer pour celles et ceux qui reviennent.','Atteindre le niveau 5 du refuge',()=>Build.level()===5,{coin:60,plank:20},'build','tent'],
  ['La relève','Maël','On cherche quelqu’un pour former la prochaine patrouille. La piste des pins est à toi.','Survivre à cinq vagues dans l’arène',()=>J().best>=5,{coin:140,core:24},'map 13','crown']
 ];
 const tabs=(selected)=>'<div class="tabs">'+['Tutoriel','Récit','Contrats','Défis'].map((a,i)=>vbtn('journal '+i,a,i===selected?'active':'')).join('')+'</div>';
 function storyPanel(){
   let j=J(),q=story[j.story];
   let seals='<div class="detail"><h3>Sceaux • '+j.seals.length+' / 4</h3>'+[17,18,19,20].map(i=>vbtn('map '+i,art(sealLoot[i-17])+'<span>'+landmarks[i].name+'</span><b>'+(j.seals.includes(i)?'✓':'›')+'</b>','minor route')).join('')+
    vbtn('map 21','Le Cœur • Cycle '+(j.tier+1),j.seals.length===4?'primary':'minor')+'</div>';
   let b=q?'<div class="stack"><small>RÉCIT '+(j.story+1)+' / '+story.length+'  •  '+q[1]+'</small><h3>'+q[0]+'</h3><p class="letter">'+q[2]+'</p><h4>'+q[3]+'</h4><div>'+vlist(q[5])+'</div>'+vbtn(q[4]()?'claim':q[6],q[4]()?'Recevoir la récompense':'Voir l’objectif','primary')+'</div>':
    '<div class="detail"><h3>La côte revit</h3><p>Le canot de Maël rejoint enfin le quai. Les Veilleurs restent en contact avec les cinq îles. Chaque nouveau cycle rend les gardiens plus puissants.</p>'+vbtn('journal 3','Poursuivre les défis','primary')+'</div>';
   showVoyage('journal','Journal','map',tabs(1)+'<div class="pair">'+b+seals+'</div>')
 }
 function claim(){
   let j=J(),q=story[j.story];if(!q||!q[4]())return;
   reward(q[5]);j.story++;xp(55);progress();Sound.play('quest');storyPanel()
 }
 const deals=[['wood',6,8],['fiber',4,8],['scrap',3,10],['rope',2,9],['plank',3,10],['resin',2,12],['ingot',2,15],['hide',3,14],['water',3,9],['bandage',3,12],['ammo',15,9],['medkit',1,14]];
 function shop(){
   const list=deals.map(([k,a,c],i)=>vbtn('buy '+i,art(k)+'<span>'+names[k]+' ×'+a+'</span><b>'+c+' ◈</b>','',!canPay({coin:c}))).join('');
   showVoyage('shop','Comptoir • '+count('coin')+' pièces','coin','<div class="list market">'+list+'</div><p class="gap">Gagne des pièces en combattant ou en remplissant des contrats.</p>'+vbtn('journal 2','Contrats disponibles'))
 }
 function buy(i){
   let [k,a,c]=deals[i];if(!pay({coin:c}))return;
   reward({[k]:a});J().trade++;Sound.play('pick');progress();shop()
 }
 const orders=[
  ['Charpente','plank',5],['Une parure pour Lise','pearl',3],['Vieux moteurs','scrap',9],['Provisions','fish',5],['La réserve de bois','wood',12],['Les tisserands','silk',5],['La serre','herb',8],['Le forgeron','basalt',4],['Sous la neige','crystal',3],['Infirmerie','bandage',5],['Le cordier','rope',5],['Le joaillier','coral',5],['Les tanneurs','hide',5],['Le chaudron','soup',4]
 ];
 function offers(){
   let j=J(),n=j.orders+(j.pass||0),tier=Math.min(5,Math.floor(j.orders/4));
   return [[...orders[n%orders.length]],['Chasse aux égarés','kills',4],['Patrouille','visit',1]].map(([title,id,qty],i)=>({title,id,qty:id==='visit'?1:qty+tier,site:1+(n*7)%(count('boat')?21:16),prize:15+i*6+tier*5,from:s.kills}))
 }
 const jobDone=o=>o.id==='visit'?loc(o.site)<125:o.id==='kills'?s.kills-o.from>=o.qty:count(o.id)>=o.qty;
 function jobs(){
   let a=J().request;
   const body=(a?[a]:offers()).map((o,i)=>{
    const what=o.id==='visit'?'Rejoindre '+landmarks[o.site].name:o.id==='kills'?'Vaincre '+o.qty+' créatures'+(a?' • '+(s.kills-o.from)+' / '+o.qty:''):'Livrer '+o.qty+' × '+names[o.id]+' • '+count(o.id)+' en sac';
    return '<div class="detail"><h3>'+o.title+'</h3><p>'+what+'</p><div>'+vlist({coin:o.prize,core:2})+'</div>'+
    (!a?vbtn('take '+i,'Accepter','primary'):jobDone(o)?vbtn('deliver','Terminer','primary'):(o.id==='visit'?vbtn('map '+o.site,'Voir le lieu','primary'):'<small>Contrat en cours</small>'))+'</div>'
   }).join('');
   showVoyage('journal','Journal','map',tabs(2)+'<div class="contracts '+(a?'solo':'')+'">'+body+'</div><p class="gap">'+J().orders+' contrats honorés • '+count('coin')+' pièces</p>'+row(vbtn('skip',a?'Abandonner':'Autres contrats'),vbtn('map 10','Le Comptoir')))
 }
 function deliver(){
   const j=J(),o=j.request;if(!o||!jobDone(o))return;
   if(!['visit','kills'].includes(o.id))s.bag[o.id]-=o.qty;
   j.request=null;j.orders++;reward({coin:o.prize,core:2});xp(35);progress();jobs()
 }
 function challenges(){
   const j=J();
   let goals=[['Cartographe',s.seen.length,22,'map'],['Bâtisseur',Build.level(),5,'floor'],['Loup de mer',j.catches,15,'fish'],['Mercenaire',j.orders,10,'coin'],['Vétéran',s.kills,100,'crown'],['Champion',j.best,10,'portal'],['Maître artisan',s.crafted,50,'forge'],['Explorateur',j.tier,3,'compass']];
   showVoyage('journal','Journal','map',tabs(3)+row(vbtn('arena','Arène • Record '+j.best,'primary'),vbtn('relic','Reliques'))+
   '<div class="list market gap">'+goals.map(([n,v,total,k],i)=>vbtn('goal '+i,art(k)+'<span>'+n+'</span><b>'+(j.rewards.includes(i)?'✓':v>=total?'Réclamer':v+' / '+total)+'</b>','',j.rewards.includes(i)||v<total)).join('')+'</div><small>Chaque exploit rapporte 40 pièces et 75 XP.</small>')
 }
 function journal(i){
   if(i===0)return openMenu('guide');
   [null,storyPanel,jobs,challenges][i]()
 }
 function relic(){
   let j=J(),choices=['Force • +10 % dégâts','Garde • −3,5 % dégâts subis','Marée • +1 prise par pêche'];
   let list=choices.map((n,i)=>{
     let lv=j.relics[i],c=relicCost(i);
     return '<div class="detail"><h4>'+n+'</h4><span>Rang '+lv+' / 5</span>'+(lv>=5?'<b>Complet</b>':'<div>'+vlist(c)+'</div>'+vbtn('bless '+i,loc(14)>130?'Voir le sanctuaire':'Améliorer','primary',loc(14)<=130&&!canPay(c)))+'</div>'
   }).join('');
   showVoyage('relic','Sanctuaire','portal','<div class="contracts">'+list+'</div><p class="gap">Les bonus restent actifs entre deux cycles.</p>')
 }
 function relicCost(i){let lv=J().relics[i];return {coin:15*(1+lv),core:2*(1+lv),...(lv>1?{[sealLoot[i]]:lv-1}:{})}}
 function arena(){
   const j=J(),here=loc(13)<140;
   showVoyage('arena','Arène des pins','crown','<div class="stack"><h3>Record • '+j.best+' vagues</h3><p>Survis aux assauts dans la clairière des pins. Les vagues de boss arrivent tous les cinq tours. Chaque victoire rapporte pièces et soins. Sortir de l’arène termine ta série.</p>'+
    (j.wave?vbtn('quit','Arrêter après '+(j.wave-1)+' vagues'):here?vbtn('fight','Commencer','primary'):vbtn('map 13','Rejoindre l’arène','primary'))+vbtn('journal 3','Voir les défis')+'</div>')
 }
 function endWave(){
   for(let o of s.foes)if(o.wave)s.foes[o.id]=o.returnTo||freshFoe(land.mobs[o.id]);
   J().wave=0;J().matching=0;impacts=[]
 }
 function spawnWave(n){
   let pool=s.foes.filter(o=>!o.wave&&!o.elite&&o.k!=='guardian'&&dist(s,o)>500&&!o.training);
   if(n%5===0)pool.unshift(...s.foes.filter(o=>o.k==='guardian'&&o.site===4&&!o.wave));
   const num=Math.min(4+Math.floor(n/2),13);
   for(let i=0;i<Math.min(num,pool.length);i++){
     let old=pool[i],a=i*TAU/num,x=landmarks[13].x+Math.cos(a)*83,y=landmarks[13].y+Math.sin(a)*78;
     let o={...land.mobs[old.id],x,y,wave:n,returnTo:old,cool:.6,dir:'down',walk:false};
     o.hp=maxHealth(o);s.foes[o.id]=o
   }
   J().wave=n;J().matching=0;save();toast('Arène • Vague '+n,'crown')
 }
 function tick(dt){
   const j=J();
   if(j.wave){
     if(loc(13)>202){endWave();save();toast('Fin de la série','crown')}
     else if(j.matching>0){
       j.matching-=dt;
       if(j.matching<=0){let n=j.wave;endWave();spawnWave(n+1)}
     }else if(!s.foes.some(o=>o.wave&&o.hp>0)){
       j.best=Math.max(j.best,j.wave);j.matching=3;reward({coin:10+2*j.wave,bandage:1,ammo:6});xp(20);save()
     }
   }
   if(!rules().freeze){
     for(let q of impacts){q.time-=dt;if(q.time<=0){
       if(!s.boatMode&&dist(q,s)<q.r)hurt(q.damage);
       particle(q.x,q.y,q.color,15,74,.35)
     }}
     impacts=impacts.filter(q=>q.time>0)
   }
 }
 function special(o,dt){
   o.spell=(o.spell??1)-dt;if(o.spell>0)return;
   o.spell=Math.max(1.05,2.7-.13*(o.tier||0));let k=o.site;
   let blast=(x,y,r,d)=>impacts.push({x,y,r,time:d,life:d,damage:18+(o.tier||0)*3,color:theme(k)});
   blast(s.x,s.y,k===18?48:32,.86);
   if(k===19||k===21)for(let i=-2;i<=2;i++)if(i)blast(s.x+i*42,s.y,23,1.04);
   if(k===20||k===21)for(let i=0;i<6;i++)blast(o.x+Math.cos(i*TAU/6)*68,o.y+Math.sin(i*TAU/6)*68,26,1.2);
   if(k===17||k===21)blast(o.x,o.y,56,.68)
 }
 function elite(o){
   let j=J();
   if(o.site===21){
     j.tier++;j.seals=[];impacts=[];
     for(let a of s.foes)if(a.site>=17&&a.site!==21&&!a.wave){
       let next=freshFoe(land.mobs[a.id]);next.tier=j.tier;next.hp=maxHealth(next);s.foes[a.id]=next
     }
     reward({coin:55+j.tier*20,crystal:5,pearl:5});Sound.play('win');
     showVoyage('ascend','Cycle '+j.tier+' achevé','crown','<div class="stack"><h3>Le Souverain est tombé</h3><p>Les quatre gardiens ont repris vie au cycle '+(j.tier+1)+'. Ils sont plus résistants et plus dangereux. Ton refuge, tes améliorations et tes reliques sont conservés.</p>'+btn('close','Continuer')+'</div>');return
   }
   if(!j.seals.includes(o.site))j.seals.push(o.site);
   if(!j.history.includes(o.site))j.history.push(o.site);
   reward({[sealLoot[o.site-17]]:4,core:3});Sound.play('quest');toast('Sceau obtenu • '+j.seals.length+' / 4','portal')
 }
 function summonKing(){
   let boss=s.foes.find(o=>o.site===21&&o.elite);if(!boss||boss.hp>0)return;
   let next=freshFoe(land.mobs[boss.id]);next.tier=J().tier;next.hp=maxHealth(next);s.foes[boss.id]=next;Sound.play('roar');save()
 }
 function totem(i){
   if(i===13)return arena();if(i===14)return relic();
   if(i===21){
     if(J().seals.length<4&&!freeBuild())return storyPanel();
     summonKing();toast('Le Souverain se réveille','crown');return
   }
   storyPanel()
 }
 function fish(){
   if(harvest>0)return;
   harvest=1.5;J().catches++;reward({fish:1+J().relics[2],...(J().catches%4===0?{pearl:1}:{})});Sound.play('splash');particle(s.x,s.y,'#9fe7fb',12,60,.5);save()
 }
 function travelCost(i){return count('compass')||i===0||count('boat')&&(i>=17||i===9)||freeBuild()?0:2}
 function travel(i){
   if(i>=17&&!count('boat')&&!freeBuild())return Workshop.open('dock');
   if(i<17&&!s.seen.includes(i)&&!(i===9&&count('boat'))&&!freeBuild())return;
   let c=travelCost(i);if(c>count('coin'))return;
   if(c)s.bag.coin-=c;
   let l=landmarks[i];endWave();
   s.x=l.x;s.y=l.y+(i>=17?138:i===0?0:40);
   hit=dash=cd=harvest=0;fx=[];shots=[];s.mark=null;s.boatMode=false;
   nearby=land.list.concat(parts()).filter(o=>dist(o,s)<260);settle(s);target=nearbyTarget();
   closeMenu();Sound.play(i>=17?'splash':'radio');toast(l.name,l.tag)
 }
 function trip(i){
   if(typeof Admin!=='undefined')return btn('labgo-'+i,'Téléportation admin','minor');
   if(i>=17&&!count('boat'))return vbtn('work dock','Construire le voilier');
   if(i<17&&!s.seen.includes(i)&&!(i===9&&count('boat')))return '';
   let cost=travelCost(i);
   return vbtn('travel '+i,(i>=17?'Naviguer':'Voyage rapide')+(cost?' · '+cost+' pièces':''),'minor',cost>count('coin'))
 }
 function hintText(){
   const j=J();
   if(j.wave)return ['Arène • Vague '+j.wave,j.matching>0?'Prochain assaut…':s.foes.filter(o=>o.wave&&o.hp>0).length+' adversaires'];
   if(j.request)return ['Contrat • '+j.request.title,jobDone(j.request)?'Recevoir la prime':'Consulter le journal'];
   if(s.quest<tutoSteps)return null;
   let q=story[j.story];return q?[q[0],q[4]()?'Récompense disponible':q[3]]:['Cycle '+(j.tier+1),'Sceaux • '+j.seals.length+' / 4']
 }
 function fromHUD(){return journal(J().wave?3:J().request?2:s.quest<tutoSteps?0:1)}
 function handle(cmd){
   let [a,k,l]=cmd.split(' '),j=J();
   switch(a){
   case 'build':return Build.open();
   case 'gear':return Gear.open(k);
   case 'work':return Workshop.open(k,+l||0);
   case 'make':return Workshop.make(k,+l);
   case 'map':return mapAt(+k);
   case 'travel':return travel(+k);
   case 'journal':return journal(+k);
   case 'claim':return claim();
   case 'buy':return buy(+k);
   case 'take':j.request=offers()[+k];save();return jobs();
   case 'skip':j.request=null;j.pass++;save();return jobs();
   case 'deliver':return deliver();
   case 'goal':if(!j.rewards.includes(+k)){j.rewards.push(+k);reward({coin:40});xp(75);save()}return challenges();
   case 'arena':return arena();
   case 'quit':endWave();save();return arena();
   case 'fight':closeMenu();return spawnWave(1);
   case 'relic':return relic();
   case 'bless':if(loc(14)>130)return mapAt(14);if(j.relics[k]<5&&pay(relicCost(k))){j.relics[k]++;save();Sound.play('quest')}return relic()
   }
 }
 document.addEventListener('click',e=>{let b=e.target.closest('[data-v]');if(!b||b.disabled)return;Sound.play('tap');handle(b.dataset.v)});
 return {spawnWave,story,reward,shop,journal,arena,endWave,tick,special,totem,elite,summonKing,fish,trip,fromHUD,hintText,tabs,theme,bossName}
})();
