'use strict';
const icons={
 pause:'<rect x="5" y="3" width="5" height="18" rx="1"/><rect x="14" y="3" width="5" height="18" rx="1"/>',
 close:'<path d="M5 5l14 14m0-14L5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
 expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/>',
 bag:'<path d="M8 5a4 4 0 018 0h-2a2 2 0 00-4 0zm-4 6H2a1 1 0 00-1 1v6a2 2 0 002 2h1zm16 0h2a1 1 0 011 1v6a2 2 0 01-2 2h-1z"/><path fill-rule="evenodd" d="M5 21V10c0-4 2-5 7-5s7 1 7 5v11c0 1-1 2-2 2H7c-1 0-2-1-2-2zm2-6v5h10v-5zm1-6v2h8V9zm3 1v3h2v-3z"/><path d="M8 17h8v2H8z"/>',
 tools:'<path d="M3 3l2.5-1.6 3.2 3.4-.2 1.5 4 4-2.2 2.2-4.1-4-1.5.2L1.4 5.4zm9.5 12.5l3-3 6.4 6.4a2.1 2.1 0 01-3 3z"/><path d="M13.8 7l-4-4c3-2.2 6.5-1.7 9.5 1.4l1.2 1.2-1 1 1 1 1.2-.8 2 2-4.5 4.5-2-2 1-1.2-1-1-1.1 1L4.9 21.3a2.1 2.1 0 01-3-3z"/>',
 strike:'<path d="M3.3 18.5L5.5 21l-2 2.1-2.4-2.5zM4 14l1.5-1.5L12 19l-1.5 1.5-2-2-2 2-3-3 2-2zM7 12.2L16.7 2l6-1-1.2 5.7L11.8 17z"/><path fill="#f3b055" d="M9.3 13.1l11-10-10 11.1z"/>',
 hand:'<path d="M5.2 12.5v-6c0-2.1 3-2.1 3 0V12H9V3.9a1.6 1.6 0 013.2 0V12h.8V3a1.6 1.6 0 013.2 0v9.2h.8V5.8a1.6 1.6 0 013.2 0V16c0 2.7-1.8 3.8-2.3 5.8H8.3c-.8-1.3-2-2.1-3.3-3.2L1 14.7c-1.5-1.7.6-3.7 2.3-2.6l3.9 2.6c.4-1.4 1.5-1.7 2.4-1.9z"/>',
 run:'<circle cx="16.4" cy="3.3" r="2.6"/><path d="M16 9l-1.8 4 3.1 1.9a2 2 0 01.8 1.5v5a1.5 1.5 0 01-3 0v-4.2l-4.8-2.3A2.6 2.6 0 019 12l1.8-4-2.9.9-1.7 2.7c-.8 1.5-3 .2-2.2-1.3l2-3.5a2 2 0 011.2-.9l5.5-1.3 2.6 1.3 3 3.4h3.1c1.9 0 1.9 2.8 0 2.8h-4zM8 14l3.1 1.7-2 3.5c-.2.5-.6.7-1.1.9l-5.3 1.5c-1.9.4-2.5-2.4-.7-2.9l4.6-1.3z"/>',
 sun:'<circle cx="12" cy="12" r="5.6"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8l1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
 moon:'<path d="M14 1a11 11 0 109 14A9 9 0 0114 1"/>',
 mark:'<path d="M12 1L22 12 12 23 2 12Z" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10.5 6.5h3l-.5 7h-2z"/><circle cx="12" cy="16.6" r="1.45"/>',
 check:'<path d="M3 12l6 6L21 6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
 heart:'<path fill="#fa6657" stroke="#291f21" stroke-width="1.65" d="M12 22S1 15.2 1 8.3A5.9 5.9 0 0112 5 5.9 5.9 0 0123 8.3C23 15.2 12 22 12 22Z"/><path d="M4.2 9a3 3 0 013.5-3.2" stroke="#ffe0a7" stroke-width="2" fill="none"/>',
 food:'<path d="M8 14l-5 4c-3-1-3 4 0 3 0 3 4 3 4 0l4-5z" fill="#ffefbc" stroke="#2c2518" stroke-width="1.3"/><path fill="#fbb64c" stroke="#2c2015" stroke-width="1.7" d="M5.3 12.5C9 2 13.7 1 17 2.2c5 1.3 7 7.6 3 11-2.6 2.6-6.7 4.6-10 4.2z"/><path d="M10 10l5-4" stroke="#ffedac" stroke-width="2.4"/>',
 drop:'<path fill="#61c9f8" stroke="#112832" stroke-width="1.8" d="M12 1S4 11 4 15a8 8 0 0016 0c0-4-8-14-8-14z"/><path fill="none" stroke="#defafc" stroke-width="2" d="M8 14q-1 4 3 5"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+icons[k]+'</svg>'}
const urls={};
function art(k){if(icons[k])return icon(k);return '<img class="pixel" alt="" src="'+(urls[k]||=ItemArt.url(k))+'">'}
function setText(id,val){let el=$(id);if(el.textContent!=val)el.textContent=val}
function initHUD(){
 document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)));
 $('refuge').innerHTML=art('tent');
 $('diamond').innerHTML=icon('mark');$('expand').innerHTML=icon('expand');
 Actors.portrait($('portrait').getContext('2d'),0,0,48);
 $('bars').innerHTML=['heart','food','drop'].map((k,i)=>'<div class="meter">'+icon(k)+'<div class="bar"><i id="bar'+i+'" style="--color:'+['#ef574b','#f4ac43','#4fbaed'][i]+'"></i></div><b id="val'+i+'"></b></div>').join('');
 $('slots').innerHTML=['axe','berry','water','bandage'].map(k=>'<button class="slot '+(k==='axe'?'selected':'')+'" id="slot'+k+'" aria-label="'+names[k]+'" data-do="quick-'+k+'">'+art(k)+'<b id="n'+k+'"></b></button>').join('');
}
function toast(text,id){
 if(messages.some(m=>m.text===text))return;
 if(messages.length>=3)messages.splice(1,1);
 messages.push({text,id,d:text.length>35?2.45:1.75})
}
function notifyFrame(dt){
 if(!messages.length)return;
 let m=messages[0];if(!m.shown){$('toast').innerHTML=art(m.id)+m.text;$('toast').className='on';m.shown=true}
 m.d-=dt;if(m.d<.19)$('toast').className='';if(m.d<=0)messages.shift()
}
const chart=(()=>{
 const map=mk(W/3,H/3),c=map.getContext('2d'),r=rng(616);
 for(let y=0;y<map.height;y+=2)for(let x=0;x<map.width;x+=2){
 let i=geo.zone(x*3,y*3);rect(c,['#657b43','#b7954e','#367163','#987446','#655b5b'][i],x,y,2,2);
 let n=geo.n(x,y,25)+geo.n(x,y,6)*.5+r()*.29;
 rect(c,n>.29?'#e7e46733':n<0?'#142d2857':'#4b7a4144',x,y,2,2)
 }
 for(let l of landmarks){oval(c,'#b5975a88',l.x/3,l.y/3,41,21)}
 c.lineCap=c.lineJoin='round';
 for(let p of paths){c.beginPath();for(let [x,y] of p)c.lineTo(x/3,y/3);c.lineWidth=7;c.strokeStyle='#b49b60';c.stroke();c.lineWidth=4;c.strokeStyle='#d3b770';c.stroke()}
 for(let y=0;y<H;y+=3){
 let w=geo.width(y)/3,x=geo.river(y)/3;
 rect(c,'#a4b67f',x-w-2,y/3,w*2+4,2);rect(c,'#4ab6b0',x-w,y/3,w*2,2);rect(c,'#268696',x-w+2,y/3,w*2-4,2)}
 for(let b of geo.bridges)rect(c,'#916842',b.x/3-32,b.y/3-4,64,9);
 for(let y=0;y<map.height;y+=2)for(let x=620;x<map.width;x+=2){
   const d=geo.coast(x*3,y*3),is=geo.isle(x*3,y*3);
   if(d<0){
     const n=geo.n(x,y,16)+geo.n(x,y,7)*.4;
     rect(c,d>-6?'#a1ebcf':d>-22?'#54c1b6':d>-51?'#2a9fa6':d>-105?'#1f7990':n>.11?'#195d76':'#14546e',x,y,2,2);
     if(r()>.993)rect(c,'#83deec55',x,y,4,1)
   }else if(d<12)rect(c,'#e1c684',x,y,2,2);
   else if(is){
     rect(c,['','#77aa65','#784749','#a7d2d3','#487541','#635381'][is],x,y,2,2);
     rect(c,geo.n(x,y,11)+r()*.24>.25?'#ffeb8c37':'#122e3c2a',x,y,2,2)
   }
 }
 for(let o of land.list){
 let x=o.x/3,y=o.y/3;
 if(treeKeys.includes(o.k)&&o.k!=='stump'){
 let a=3+r()*4;oval(c,'#203f31a5',x,y,a+1,a*.64);poly(c,'#1d4b37',x-a,y,x,y-2*a,x+a,y);poly(c,({birch:'#dca343',embertree:'#ef784d',frostpine:'#e4ffff',relictree:'#c89dd5',palm:'#9aca65'})[o.k]||'#427541',x-a,y-1,x,y-2*a,x+1,y-1)
 }else if(o.r>18&&o.k!=='fence'&&!o.built)rect(c,'#704f39',x-o.r/3,y-6,o.r*.65,7)
 }
 return map
})();
function minimap(){
 let c=$('mini').getContext('2d');rect(c,'#1c3231',0,0,156,156);
 c.drawImage(chart,round(78-s.x/3),round(78-s.y/3));
 let poi=destination();
 for(let [i,l] of landmarks.entries()){
 let x=78+(l.x-s.x)/3+(i?0:-20),y=78+(l.y-s.y)/3+(i?-7:-15);
 if(hyp(x-78,y-78)>73)continue;
 oval(c,'#172720c9',x,y,12,12);
 if(!i){poly(c,'#ffe9b7',x-9,y+6,x,y-8,x+9,y+6,x+2,y+6,x,y-1,x-3,y+6)}
 else ItemArt.draw(c,l.tag,x-10,y-10,20)
 }
 if(poi){
 let dx=poi.x-s.x,dy=poi.y-s.y,f=Math.max(3,Math.hypot(dx,dy)/65);
 let x=78+dx/f,y=78+dy/f;poly(c,'#ffcc51',x-5,y,x,y-7,x+5,y,x,y+7)
 }
 for(let o of s.foes)if(o.hp>0&&dist(o,s)<222){
 let x=78+(o.x-s.x)/3,y=78+(o.y-s.y)/3;oval(c,'#612d26',x,y,5,5);oval(c,'#ff7561',x,y,3.8,3.8)}
 c.save();c.translate(78,78);c.rotate({right:1.57,left:-1.57,up:0,down:Math.PI}[s.dir]);
 poly(c,'#132425',0,-16,11,12,0,8,-11,12);poly(c,'#fff7dd',0,-12,8,9,0,5,-8,9);c.restore();
}
function clockText(){return [Math.floor(hour()),Math.floor(s.minutes%60)].map(n=>('0'+n).slice(-2)).join(':')}
function hud(){
 setText('level',s.level);setText('day','JOUR '+day());setText('time',clockText());let w=isNight()?'moon':'sun';if($('weather').dataset.k!==w){$('weather').innerHTML=icon(w);$('weather').dataset.k=w}
 let q=quests[s.quest],mission=Voyage.hintText();setText('quest',mission?mission[0]:'Tuto · '+q[0]);let txt=mission?mission[1]:q[1]+(q[3]===1?'':'<b>'+Math.min(q[3],q[4]()||0)+' / '+q[3]+'</b>');if($('objective').innerHTML!==txt)$('objective').innerHTML=txt;
 [s.hp,s.food,s.water].forEach((v,i)=>{setText('val'+i,Math.ceil(v));$('bar'+i).style.width=v+'%';$('bar'+i).parentNode.parentNode.classList.toggle('low',v<25)});
 for(let k of ['berry','water','bandage']){setText('n'+k,count(k));$('slot'+k).style.opacity=count(k)?1:.46}
 let hand=Gear.current(),slot=$('slotaxe'),st=Gear.stats();
 if(slot.dataset.id!==hand){slot.dataset.id=hand;slot.setAttribute('aria-label','Équipement · '+names[hand]);slot.querySelector('img').src=urls[hand]||=ItemArt.url(hand)}
 let units=st.ranged?count('ammo'):st.durability;
 setText('naxe',infiniteUse()?'∞':units>999?'999+':units);$('naxe').style.color=units||infiniteUse()?'':'#fa7564';
 $('dot').hidden=!recipes.some(r=>r.once&&!canCraft(r));$('gather').classList.toggle('ready',!!target);
 $('cool').style.transform='scaleY('+(dashCD/1.35)+')';minimap()
}
function panel(title,id,html,slim=false){
 if(['radio','death','win'].includes(menu)){messages=[];$('toast').className=''}
 $('panel').className=slim?'slim':'';
 $('panel').innerHTML='<header>'+art(id)+'<h2 id="heading">'+title+'</h2>'+(menu==='death'?'':'<button data-do="close" aria-label="Fermer">'+icon('close')+'</button>')+'</header><div id="content">'+html+'</div>';
 $('overlay').hidden=false
}
const btn=(action,txt,cls='primary',disabled=false)=>'<button class="'+cls+'" data-do="'+action+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
const line='<div class="line"></div>',row=(a,b)=>'<div class="row">'+a+b+'</div>';
function info(id){return desc[id]||recipes.find(r=>r.id===id)?.desc||names[id]}
function openCraft(cat,id){
 menu='craft';resetInput();
 let list=recipes.filter(r=>r.cat===cat),r=list.find(r=>r.id===id)||list[0],issue=canCraft(r);
 const tabs=['Camp','Survie','Tenue','Signal'].map(k=>btn('tab-'+k,k,k===cat?'active':'')).join('');
 const entries=list.map(a=>btn('select-'+a.id,art(a.id)+'<span>'+names[a.id]+'</span><b class="recS">'+(canCraft(a)==='Terminé'?'✓':!canCraft(a)?'Prêt':'')+'</b>',a===r?'chosen':'')).join('');
 let needs=Object.entries(r.cost).map(([k,n])=>btn('material-'+r.id+'-'+k,art(k)+count(k)+' / '+n,count(k)<n?'lack':'')).join('');
 let cta=issue||((cat==='Camp'?'Construire':'Fabriquer'));
 let detail='<div class="detail">'+row(art(r.id).replace('pixel','pixel big'),'<h3>'+names[r.id]+'</h3>')+'<p>'+r.desc+'</p><div class="needs">'+needs+'</div>'+btn('make-'+r.id,cta,'primary',!!issue)+'</div>';
 panel('Fabrication','tools','<div class="tabs shortcuts">'+vbtn('build','Refuge')+vbtn('work dock','Ateliers')+vbtn('gear','Équipement')+'</div><div class="tabs">'+tabs+'</div><div class="pair"><div class="list recs">'+entries+'</div>'+detail+'</div>')
}
function openBag(id){
 menu='bag';resetInput();
 let items=Object.keys(s.bag).filter(k=>count(k)>0);
 if(!items.includes(id))id=items[0];
 let html=items.map(k=>btn('item-'+k,art(k)+(count(k)>1?'<b>'+count(k)+'</b>':''),id===k?'chosen':'').replace('<button','<button aria-label="'+names[k]+'"')).join('');
 for(let i=items.length;i<12;i++)html+='<button disabled></button>';
 let use=effects[id]?btn('use-'+id,id==='water'?'Boire':effects[id][1]&&id!=='charm'?'Manger':'Utiliser'):btn('craft','Fabrication','minor');
 const gear=['axe','knife','club','pistol','sabre','trident','blaster','boots','pack','torch','vest','ammo'].includes(id);
 if(gear)use=vbtn('gear '+id,'Équipement','primary');
 if(id==='boat')use=vbtn('map 17','Naviguer','primary');
 let detail='<div class="detail">'+row(art(id).replace('pixel','pixel big'),'<h3>'+names[id]+'</h3>')+'<p>'+info(id)+'</p><small>'+(['boots','vest','pack','torch','radio',Gear.current()].includes(id)?'Équipé':'Quantité en réserve • '+count(id))+'</small>'+use+'</div>';
 panel('Sac à dos','bag','<div class="pair"><div class="grid">'+html+'</div>'+detail+'</div>')
}
let lastLetter=0;
function readLetter(i){
 menu='radio';resetInput();lastLetter=i;
 panel(i===0?'Carnet de route':'Transmission 0'+i,'radio','<div class="stack"><h3>'+landmarks[i].name+'</h3><div class="letter">'+letters[i]+'</div>'+btn('close','Continuer')+'</div>',true)
}
function mapAt(i){
 menu='map';resetInput();
 let l=landmarks[i];
 let html='<div class="pair"><canvas width="1216" height="576" class="bigmap" id="large" aria-label="Carte interactive"></canvas><div class="detail">'+row(art(l.tag).replace('pixel','pixel big'),'<div><h3>'+l.name+'</h3><small>'+Math.ceil(dist(s,l)/5)+' m · '+(s.relays.includes(i)||i===4&&s.won?'Signal actif':s.seen.includes(i)?'Exploré':'À découvrir')+'</small></div>')+'<p>'+l.note+'</p>'+btn('mark-'+i,s.mark===i?'Retirer le repère':'Suivre ce lieu')+Voyage.trip(i)+'</div></div>';
 const picker='<select id="dest" aria-label="Destination">'+landmarks.map((m,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+(j>=17?'Île · ':'')+m.name+(s.seen.includes(j)?' ✓':'')+'</option>').join('')+'</select>';
 panel('Vallée et archipel','map',picker+html);
 $('dest').onchange=e=>mapAt(+e.target.value);
 let c=$('large').getContext('2d');c.drawImage(chart,0,0);
 for(let [j,m] of landmarks.entries()){
 let x=m.x/3,y=m.y/3;oval(c,i===j?'#ffd36c':'#d0bc81',x,y,i===j?38:29,i===j?38:29);oval(c,s.relays.includes(j)?'#21544f':'#152320',x,y,i===j?32:26,i===j?32:26);
 ItemArt.draw(c,m.tag,x-24,y-24,48);
 if(s.mark===j)poly(c,'#fecd44',x,y-28,x-11,y-47,x+11,y-47)
 }
 let x=s.x/3,y=s.y/3;
 oval(c,'#123335',x,y,15,15);oval(c,'#fffbd9',x,y,12,12);oval(c,'#42dada',x,y,9,9);
 $('large').onclick=e=>{
 let b=e.target.getBoundingClientRect(),p={x:(e.clientX-b.left)/b.width*W,y:(e.clientY-b.top)/b.height*H};
 let closest=landmarks.map((m,i)=>[i,dist(p,m)]).sort((a,b)=>a[1]-b[1])[0];mapAt(closest[0])
 }
}
function toggle(k,title){return btn('pref-'+k,'<span>'+title+'</span><b class="'+(prefs[k]?'ok':'')+'">'+(prefs[k]?'Oui':'Non')+'</b>','toggle')}
function openMenu(id){
 menu=id;resetInput();save();
 if(id==='bag')return openBag('axe');
 if(id==='craft'){
 if(questIs('vest'))return count('rope')>=2?openCraft('Tenue','vest'):openCraft('Survie','rope');
 let cat=questIs('radio','battery')?'Signal':'Camp';
 return openCraft(cat,questIs('battery')?'battery':questIs('radio')?'radio':s.bench?'well':'bench')
 }
 if(id==='map'){
 let dest=destination();if(!landmarks.includes(dest))dest=landmarks.slice().sort((a,b)=>dist(a,s)-dist(b,s))[0];
 return mapAt(landmarks.indexOf(dest))
 }
 if(id==='journal')return Voyage.fromHUD();
 if(id==='guide'){menu='journal';
 const q=quests[s.quest],n=Math.min(s.quest+1,tutoSteps);
 let rec=questIs('bench','radio','battery','vest'),next=rec?['craft','Fabrication']:questIs('eat')?['item-berry','Ouvrir le sac']:questIs('refuge')?['build','Plan du refuge']:questIs('foe')?['close','Continuer']:s.quest>=questIndex('map')?['map','Voir la carte']:['close','Continuer'];
 let goal='<div class="detail"><small>OBJECTIF '+n+' / '+tutoSteps+'</small><h3>'+q[0]+'</h3><h4>'+q[1]+' '+(q[3]>1?Math.min(q[3],q[4]()||0)+' / '+q[3]:'')+'</h4><p>'+q[2]+'</p>'+(next[0]==='build'?vbtn('build',next[1],'primary'):btn(next[0],next[1]))+'</div>';
 let notes=btn('letter-0',art('map')+'Le premier jour','')+s.relays.map(i=>btn('letter-'+i,art('radio')+landmarks[i].name,'')).join('')+(s.won?btn('letter-4',art('radio')+'La Vigie',''):'');
 panel('Journal','mark',Voyage.tabs(0)+'<div class="pair">'+goal+'<div class="stack" style="align-content:start"><h3>Carnet de route</h3><div class="list">'+notes+'</div><small>Relais actifs • '+s.relays.length+' / 3</small>'+btn('help','Comment jouer','minor')+'</div></div>')
 }
 if(id==='camp')panel('Le Bivouac','tent','<div class="stack"><h3>Ton refuge</h3><p>Le repos restaure toute ta santé et consomme 12 points de satiété et d’eau. Les ressources se renouvellent avec le temps.</p><div class="metrics">'+[['bench','Établi'],['well','Collecteur'],['fence','Palissade']].map(([k,v])=>'<div><b>'+(s[k]?'✓':'—')+'</b>'+v+'</div>').join('')+'</div>'+btn('sleep','Dormir jusqu’à 7 h','primary',s.food<=12||s.water<=12)+vbtn('build','Construire mon refuge')+btn('tab-Camp','Améliorer le bivouac','minor')+'</div>',true);
 if(id==='stats'){
 let html='<div class="detail">'+row(art('pack').replace('pixel','pixel big'),'<div><h3>Niveau '+s.level+'</h3><small>'+s.xp+' / '+needXP()+' XP</small><div class="progress noGap"><i style="width:'+100*s.xp/needXP()+'%"></i></div></div>')+'<p>Jour '+day()+' à '+clockText()+' · '+(isNight()?'Nuit':'Jour')+'</p>'+
 [['heart','Santé',s.hp],['food','Satiété',s.food],['drop','Hydratation',s.water]].map(([k,title,val])=>'<div class="help">'+icon(k)+'<p>'+title+' • '+Math.ceil(val)+' / 100</p></div>').join('')+'</div>';
 panel(Identity.name(),'heart','<div class="pair">'+html+'<div class="stack"><div class="metrics"><div><b>'+s.kills+'</b>Vaincus</div><div><b>'+s.seen.length+'/'+landmarks.length+'</b>Lieux</div><div><b>'+s.crafted+'</b>Créations</div></div><h3>Équipement</h3><p>'+[Gear.current(),'radio','boots','pack','vest','torch'].filter(k=>count(k)).map(k=>names[k]).join(' · ')+'</p>'+vbtn('gear','Équipement','primary')+btn('rename','Modifier le personnage','minor')+btn('bag','Sac à dos','minor')+'</div></div>')
 }
 if(id==='pause'){
 let download=!window.portable&&location.protocol.startsWith('http')&&location.hostname!=='appassets.androidplatform.net'&&navigator.onLine?'<a id="download" href="./Les-Veilleurs.html" download="Les-Veilleurs.html">Télécharger la version HTML</a>':'';
 panel('Pause','pause','<div class="stack">'+btn('close','Reprendre')+row(btn('journal','Journal','minor'),btn('map','Carte','minor'))+row(btn('help','Commandes','minor'),btn('settings','Réglages','minor'))+row(vbtn('build','Refuge'),vbtn('work dock','Ateliers'))+download+'<small style="text-align:center">'+(saved?'Partie sauvegardée sur cet appareil':'Sauvegarde indisponible sur cet appareil')+'</small></div>',true)
 }
 if(id==='settings')panel('Réglages','tools',toggle('music','Musique')+toggle('sfx','Sons et ambiance')+toggle('hints','Guidage visuel')+line+'<h4>Vitesse de marche</h4><div class="tabs pace">'+[.7,1,1.5,2].map(n=>btn('pace-'+n,'×'+String(n).replace('.',','),prefs.pace===n?'active':'')).join('')+'</div>'+line+'<div class="stack">'+btn('reset','Nouvelle partie','minor alert')+btn('pause','Retour')+'</div><small id="verRow">Version du jeu 2.1'+(typeof Admin!=='undefined'?' · admin':'')+'</small>',true);
 if(id==='reset')panel('Nouvelle partie','mark','<div class="stack"><p>Ta progression actuelle sera effacée sur cet appareil. Veux-tu recommencer depuis le premier jour ?</p>'+btn('settings','Garder ma partie')+btn('restart','Effacer et recommencer','minor alert')+'</div>',true);
 if(id==='help'){
 let rows=[['run','Déplace-toi avec le joystick ou touche le sol. Le bouton de course permet d’esquiver.'],['hand','Touche la main près d’un objet ou touche directement l’objet. La flèche dorée indique la cible.'],['strike','Maintiens le bouton de combat pour frapper. Sors du cercle rouge avant l’attaque ennemie.'],['tools','Fabrique des objets avec le marteau. Touche les matériaux pour voir où les trouver.'],['bag','Mange, bois et soigne-toi depuis le sac ou les raccourcis. Le repos sous la tente restaure ta santé.'],['floor','Refuge ouvre le plan de construction. Touche l’objet équipé pour le changer ou l’améliorer. Depuis la fabrication, ouvre Ateliers pour construire le voilier. En mer, maintiens la main pour pêcher.'],['map','Touche la mini-carte pour choisir une destination. La mission en haut à gauche ouvre le journal.']];
 panel('Commandes','run','<div class="stack">'+rows.map(([k,txt])=>'<div class="help">'+art(k)+'<p>'+txt+'</p></div>').join('')+'<small>Clavier • Flèches ou ZQSD / WASD pour marcher, E pour agir, Espace pour attaquer, Maj pour esquiver. I, C, M et J ouvrent le sac, la fabrication, la carte et le journal. B ouvre le refuge, G l’équipement, V les ateliers et R change d’arme. Échap met en pause.</small>'+btn('close','Retour au jeu')+'</div>')
 }
 if(id==='death')panel('À terre','heart','<div class="stack"><h3>Le camp veille sur toi.</h3><p>Tu retrouves ton refuge le lendemain. Ton équipement et ta progression sont conservés.</p>'+btn('respawn','Revenir au bivouac')+'</div>',true);
 if(id==='win')panel('Transmission reçue','radio','<div class="stack"><div class="laurel">'+art('tower')+'<h3>Les Veilleurs</h3></div><div class="letter">'+letters[4]+'</div><p>Tutoriel terminé au jour '+day()+'. Le récit se poursuit au-delà de la vallée. Retrouve Maël et pars à la découverte de l’archipel.</p>'+vbtn('journal 1','Ouvrir le récit','primary')+btn('close','Continuer','minor')+'</div>',true)
}
function closeMenu(){
 if(menu==='death')return;
 menu='';$('overlay').hidden=true;$('panel').innerHTML='';playing=true;Sound.pause(false);Sound.play('close');resetInput();save()
}
function restore(){
 Voyage.endWave();s.boatMode=false;shots=[];
 s.minutes=day()*1440+420;s.x=X;s.y=Y;s.hp=100;s.dir='down';if(menu==='death'){s.food=80;s.water=80}else{s.food-=12;s.water-=12}
 hit=cd=dash=dashCD=harvest=0;fx=[];danger=0;menu='';closeMenu();toast('Jour '+day()+'  ·  Réveil au camp','tent')
}
function action(cmd){
 let [a,k,l]=cmd.split('-');
 switch(a){
 case 'close':return closeMenu();
 case 'pace':prefs.pace=+k;return openMenu('settings');
 case 'build':return Build.open();
 case 'gear':return Gear.open();
 case 'workshop':return Workshop.open();
 case 'rename':return Identity.edit();
 case 'quick':
 if(k==='axe')return Gear.open();
 if(!count(k))return toast('Aucun objet en réserve',k);
 return consume(k);
 case 'use':consume(k);return openBag(k);
 case 'item':return openBag(k);
 case 'select':return openCraft(recipes.find(r=>r.id===k).cat,k);
 case 'make':return craft(k);
 case 'material':return toast(names[l]+' · '+info(l),l);
 case 'tab':return openCraft(k);
 case 'pref':prefs[k]=!prefs[k];Sound.set(prefs.music,prefs.sfx);return openMenu('settings');
 case 'mark':s.mark=s.mark===+k?null:+k;closeMenu();return;
 case 'letter':return readLetter(+k);
 case 'sleep':case 'respawn':return restore();
 case 'restart':s=createState();fx=[];messages=[];$('toast').className='';hit=cd=dash=harvest=dashCD=0;shots=[];impacts=[];closeMenu();Identity.start();return;
 default:return openMenu(cmd)
 }
}

// Comme Prismonde : 7 appuis rapides sur la version, dans Réglages, ouvrent ou referment l'édition admin en ligne.
let verTaps=0,verTime=0;
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#verRow')||!location.protocol.startsWith('http'))return;
 const now=Date.now();verTaps=now-verTime<1500?verTaps+1:1;verTime=now;
 if(verTaps<7)return;
 verTaps=0;const inAdmin=typeof Admin!=='undefined';
 try{inAdmin?localStorage.removeItem('les-veilleurs-mode-admin'):localStorage.setItem('les-veilleurs-mode-admin','1')}catch(_){}
 toast(inAdmin?'Mode admin désactivé':'Mode admin activé','radio');
 setTimeout(()=>location.href=inAdmin?'../':'./admin/',900)
});
