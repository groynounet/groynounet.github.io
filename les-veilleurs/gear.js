/* Les Veilleurs — inventaire permanent et progression de l’équipement. */
(() => {
 'use strict';
 const tools={
  axe:    {damage:17, range:46,  delay:42, life:64, restore:{wood:2,stone:1}},
  knife:  {damage:12, range:35,  delay:26, life:48, cost:{stone:2,fiber:2},restore:{stone:1,fiber:1}},
  club:   {damage:32, range:55,  delay:64, life:80, cost:{wood:4,stone:3,rope:1},restore:{wood:3}},
  pistol: {damage:29, range:132, delay:48, life:0, cost:{scrap:5,core:2}},
  sabre:  {damage:33, range:55,  delay:35, life:98, cost:{coral:4,pearl:2,ingot:1},restore:{scrap:2,stone:1}},
  blaster:{damage:60, range:175, delay:59, life:0, cost:{basalt:4,resin:2,ingot:1}},
  trident:{damage:51, range:78,  delay:52, life:114,cost:{crystal:4,silk:2,ingot:1},restore:{stone:3,fiber:1}}
 };
 const outfit={
  vest:['Dégâts reçus','−35 %','−45 %','−55 %'],
  boots:['Vitesse de marche','+23 %','+33 %','+43 %'],
  pack:['Quantité récoltée','×2','×3','×4'],
  torch:['Rayon lumineux','×2','×3','×4']
 };
 const upgrades={
  axe:[{stone:4,rope:1},{plank:2,ingot:1}],
  knife:[{scrap:2,stone:3},{ingot:1,hide:1}],
  club:[{wood:5,scrap:3},{plank:3,ingot:1}],
  pistol:[{scrap:4,core:2},{ingot:2,core:3}],
  sabre:[{coral:3,pearl:2},{pearl:3,ingot:2}],
  blaster:[{basalt:4,resin:2},{resin:4,ingot:2}],
  trident:[{crystal:3,silk:2},{crystal:5,ingot:2}],
  vest:[{hide:2,scrap:3},{hide:4,ingot:2}],
  boots:[{hide:2,rope:1},{hide:3,silk:2}],
  pack:[{hide:3,rope:2},{plank:3,silk:2}],
  torch:[{fiber:3,core:1},{resin:2,core:3}]
 };
 const combat=Object.keys(tools), attire=Object.keys(outfit), rare=combat.slice(4);
 const supply={scrap:1,stone:2}, batch=12;
 const ranks=['','I','II','III'];
 const state=()=>s.gear ||= {active:'axe',levels:{},condition:{}};
 const rank=id=>state().levels[id]||1;
 const current=()=>combat.includes(state().active)&&count(state().active)?state().active:'axe';
 const bonus=id=>attire.includes(id)&&count(id)?rank(id):0;
 const fr=value=>String(value).replace('.',',');
 const levelDamage=()=>Math.min(14,s.level*2);

 function stats(id=current(),n=rank(id)){
  const item=tools[id];
  const max=Math.round(item.life*(1+(n-1)*.5));
  return {
   damage:Math.round(item.damage*(1+(n-1)*.25))+levelDamage(),
   range:item.range+(n-1)*(item.life?5:10),
   cooldown:(item.delay-2*(n-1))/100,
   ranged:!item.life,
   durability:state().condition[id]??max,
   max
  }
 }
 let lastWarning=0;
 function warn(id){
  const now=Date.now();
  if(now-lastWarning<2200)return;
  lastWarning=now;
  toast(tools[id].life?'Objet brisé · Ouvre l’équipement.':'Réserve vide · Ouvre l’équipement.',tools[id].life?id:'ammo')
 }
 function usable(id){
  return infiniteUse() || (tools[id].life?stats(id).durability>0:count('ammo')>0)
 }
 function ready(){
  const id=current();
  if(usable(id))return true;
  warn(id);return false
 }
 function wear(){
  if(infiniteUse())return;
  const id=current(), a=stats(id);
  if(a.ranged)s.bag.ammo=Math.max(0,count('ammo')-1);
  else state().condition[id]=Math.max(0,a.durability-1);
  if(!usable(id)){warn(id);save()}
 }
 function equip(id){
  state().active=id;
  lastWarning=0;
  Sound.play('pick');save()
 }
 function cycle(){
  const start=combat.indexOf(current());
  for(let i=1;i<combat.length;i++){
   const id=combat[(start+i)%combat.length];
   if(count(id)&&usable(id)){equip(id);toast(names[id]+' · Rang '+ranks[rank(id)],id);return}
  }
  open()
 }
 function max(){
  const g=state();
  for(const id of combat.concat(attire)){
   s.bag[id]=1;
   g.levels[id]=3;
   if(tools[id]?.life)g.condition[id]=stats(id).max
  }
  s.bag.ammo=Math.max(count('ammo'),999);save()
 }

 // All prices and availability checks come from the same offer as the UI.
 function offers(id){
  if(id==='ammo')return [{cmd:'stock',label:'Fabriquer ×'+batch,cost:supply}];
  if(!count(id)){
   if(outfit[id])return [{cmd:'craft',label:'Ouvrir la fabrication'}];
   return [{cmd:'create',label:'Fabriquer',cost:tools[id].cost,forge:rare.includes(id),bench:id==='pistol'}]
  }
  const n=rank(id), list=[];
  if(tools[id]?.life&&stats(id).durability<stats(id).max)list.push({cmd:'restore',label:'Restaurer',cost:tools[id].restore});
  if(n<3)list.push({cmd:'upgrade',label:'Rang '+ranks[n+1],cost:upgrades[id][n-1],forge:n===2||rare.includes(id)});
  return list
 }
 function blocked(o){
  if(!o.cost||freeBuild())return '';
  if(o.forge&&!Build.has('forge'))return 'Forge requise';
  if(o.bench&&!s.bench)return 'Établi requis';
  return canPay(o.cost)?'':'Ressources insuffisantes'
 }
 function act(id,cmd){
  if(cmd==='equip'){
   if(tools[id]&&count(id)&&id!==current()&&usable(id))equip(id);
   return open(id)
  }
  const o=offers(id).find(q=>q.cmd===cmd);
  if(!o||blocked(o))return;
  if(cmd==='craft')return openCraft('Tenue',id);
  pay(o.cost);
  if(cmd==='stock')give('ammo',batch);
  if(cmd==='create'){
   give(id);
   if(!tools[id].life)give('ammo',batch);
  }
  if(cmd==='upgrade')state().levels[id]=rank(id)+1;
  if(tools[id]?.life)state().condition[id]=stats(id).max;
  if(cmd!=='restore'){s.crafted++;xp(cmd==='stock'?2:9)}
  lastWarning=0;Sound.play(cmd==='upgrade'?'quest':'build');
  progress();open(id)
 }

 const control=(cmd,text,cls='',disabled=false,extra='')=>
  '<button class="'+cls+'" data-gear="'+cmd+'" '+(disabled?'disabled ':'')+extra+'>'+text+'</button>';
 function cell(id,chosen){
  const have=count(id)>0, active=have&&(id===current()||!!outfit[id]);
  const a=tools[id]?.life&&have?stats(id):null;
  const tag=active?'<i>'+icon('check')+'</i>':'';
  const dead=a&&!a.durability;
  const n=id==='ammo'?count('ammo'):dead?'!':have?ranks[rank(id)]:'';
  const classes='ge-cell'+(id===chosen?' ge-selected':'')+(have?'':' ge-absent')+(dead?' ge-broken':'')+(rare.includes(id)?' ge-rare':'');
  return control('show-'+id,art(id)+tag+'<b>'+n+'</b>',classes,false,'aria-label="'+names[id]+(active?' · Équipé':'')+'" aria-pressed="'+(id===chosen)+'"')
 }
 function heading(id){
  const hand=tools[id], have=count(id)>0;
  const category=id==='ammo'?'Réserve commune':!hand?'Tenue':hand.life?'Corps à corps':'À distance';
  const rankText=id==='ammo'?'':have?' · Rang '+ranks[rank(id)]:' · À fabriquer';
  const badge=hand&&have&&id!==current()&&usable(id)?control('equip','Équiper','primary ge-equip'):'';
  return '<div class="ge-title">'+art(id)+'<div><h3>'+names[id]+'</h3><small>'+category+rankText+'</small></div>'+badge+'</div>'
 }
 function metric(label,value,next){
  return '<div><small>'+label+'</small><b>'+value+'</b>'+(next?'<em>→ '+next+'</em>':'')+'</div>'
 }
 function status(id){
  if(id==='ammo')return '<div class="ge-boost"><span>En réserve</span><b>'+count(id)+'</b></div><p>Une unité par tir. Cette réserve est partagée entre tous les équipements à distance.</p>';
  const n=rank(id), have=count(id)>0, preview=have&&n<3;
  const bonus=outfit[id];
  if(bonus)return '<div class="ge-boost"><span>'+bonus[0]+'</span><b>'+bonus[n]+(preview?'<em> → '+bonus[n+1]+'</em>':'')+'</b></div><p>'+(have?'Bonus actif en permanence.':'Fabrique cet objet dans la rubrique Tenue pour activer son bonus.')+'</p>';
  const a=stats(id), b=preview?stats(id,n+1):null;
  const rows='<div class="ge-metrics">'+metric('Dégâts',a.damage,b?.damage)+metric('Portée',fr(a.range/5)+' m',b&&fr(b.range/5)+' m')+metric('Intervalle',fr(a.cooldown)+' s',b&&fr(b.cooldown)+' s')+'</div>';
  if(a.ranged)return rows+(have?control('show-ammo',art('ammo')+'<span>'+names.ammo+' · '+count('ammo')+'</span><b>Fabriquer ›</b>','ge-ammo'):'<small>Sans usure · '+batch+' munitions incluses</small>');
  const pct=a.durability/a.max*100;
  const condition=a.durability?'Solidité':'Objet brisé';
  const durability='<div class="ge-life'+(pct<=20?' ge-low':'')+'"><div>'+condition+'<b>'+a.durability+' / '+a.max+'</b></div><div><i style="width:'+pct+'%"></i></div></div>';
  return rows+durability
 }
 function offerRow(id,o,first){
  const reason=blocked(o), lock=reason&&reason!=='Ressources insuffisantes';
  const needs=!o.cost?'':freeBuild()?'<small>Gratuit</small>':Object.entries(o.cost).map(([k,cost])=>{
   const available=count(k);
   return '<button data-do="material-'+id+'-'+k+'" class="'+(available<cost?'lack':'')+'" aria-label="'+names[k]+' '+available+' sur '+cost+'" title="'+names[k]+'">'+art(k)+'<span>'+available+'/'+cost+'</span></button>'
  }).join('');
  return '<div class="ge-offer">'+(needs?'<div class="needs">'+needs+'</div>':'')+
   control(o.cmd,lock?reason:o.label,first?'primary':'minor',!!reason,'aria-label="'+o.label+(reason?' · '+reason:'')+'"')+'</div>'
 }
 function detail(id){
  const offersNow=offers(id);
  const next=offersNow.some(o=>o.cmd==='upgrade');
  let foot='';
  if(next)foot='<small class="ge-tip">→ Rang suivant'+(tools[id]?.life?' · Solidité rétablie':'')+'</small>';
  else if(!offersNow.length)foot='<small class="ge-max">Rang maximal atteint</small>';
  return '<div class="detail ge-card">'+heading(id)+status(id)+foot+offersNow.map((o,i)=>offerRow(id,o,!i)).join('')+'</div>'
 }
 function open(id=current()){
  const clothes=attire.includes(id);
  if(!clothes&&!combat.includes(id)&&id!=='ammo')id=current();
  menu='gear';resetInput();
  const tabs='<div class="tabs">'+control('show-'+current(),'Combat',clothes?'':'active')+control('show-vest','Tenue',clothes?'active':'')+'</div>';
  const grid='<div class="ge-grid">'+(clothes?attire:combat.concat('ammo')).map(k=>cell(k,id)).join('')+'</div>';
  const equipped=clothes?'Bonus actifs · '+attire.filter(k=>count(k)).length+' / 4':'En main · '+names[current()];
  const note='<div class="ge-note">'+icon('check')+equipped+'</div>';
  const content='<div id="gearPane"><div>'+tabs+grid+note+'</div>'+detail(id)+'</div>';
  panel('Équipement','vest',content);
  $('gearPane').onclick=e=>{
   const b=e.target.closest('button[data-gear]');
   if(!b||b.disabled)return;
   const [cmd,key]=b.dataset.gear.split('-');
   if(cmd==='show'){Sound.play('tap');open(key)}
   else act(id,cmd)
  }
 }
 window.Gear={open,current,stats,wear,bonus,max,ready,cycle}
})();
