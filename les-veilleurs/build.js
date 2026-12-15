'use strict';
// Each part is a plain save record. A floor and one other structure can share a tile.
window.Build=(()=>{
 const cols=11,rows=8,tile=32,west=X-176,north=Y+140;
 const prefabs={
   floor:['Plancher',{wood:1},'Peut accueillir une autre construction.'],
   wall:['Mur',{wood:2},'Bloque le passage. Prévois une porte.'],
   door:['Porte',{wood:2,scrap:1},'Touche la porte pour ouvrir ou fermer.'],
   chest:['Coffre',{wood:3,scrap:1},'Range tes réserves dans ce coffre.'],
   bed:['Lit',{wood:3,fiber:4},'Permet de dormir et de récupérer.'],
   lamp:['Lanterne',{scrap:1,fiber:1},'Éclaire les alentours à la nuit tombée.'],
   sawmill:['Scierie',{wood:4,stone:2,scrap:2},'Transforme le bois en planches.'],
   forge:['Forge',{stone:5,wood:2,scrap:3},'Travaille le métal et fabrique des lingots.'],
   loom:['Métier à tisser',{wood:3,fiber:4},'Tisse les fibres à l’atelier.'],
   stove:['Fourneau',{stone:3,scrap:2},'Prépare des plats au camp.'],
   farm:['Potager',{wood:2,fiber:2,berry:1},'Produit des baies toutes les 6 h.']
 };
 const stock='wood stone fiber scrap herb mushroom rope core berry water can soup bandage medkit filter charm plank ingot hide silk coral pearl basalt resin crystal fish coin ammo'.split(' ');
 const slotTypes=()=>new Set([...stock,...Object.keys(effects)]);
 const parts=()=>Array.isArray(s.base)?s.base:(s.base=[]);
 const find=id=>parts().find(p=>p.id===id);
 const at=(i,floor=false)=>parts().find(p=>p.cell===i&&!!p.floor===floor);
 const has=k=>parts().some(p=>p.k===k);
 const thresholds=[0,5,14,26,42];
 const score=()=>parts().length+new Set(parts().map(p=>p.k)).size;
 const level=()=>thresholds.filter(v=>score()>=v).length;
 const slots=()=>6+2*level(),crop=()=>level()+1;
 const title=k=>prefabs[k][0];
 const xy=i=>[west+(i%cols)*tile+16,north+Math.floor(i/cols)*tile+28];
 const square=i=>String.fromCharCode(65+i%cols)+(Math.floor(i/cols)+1);
 let tool='floor',selected=null,moving=false,mode='in',amt=1;
 const wall=k=>k==='wall'||k==='door';
 function bounds(p){
   let [r,ry,h]=({floor:[0,0,28],wall:[16,14,37],door:p.open?[0,0,37]:[16,14,37],bed:[13,11,26],chest:[12,8,22],lamp:[5,5,39],sawmill:[14,8,27],forge:[14,11,35],loom:[12,8,32],stove:[13,9,30],farm:[0,0,24]})[p.k];
   [p.x,p.y]=xy(p.cell);p.h=h;p.r=r;p.ry=ry;p.v=0;p.builtPart=true;p.floor=p.k==='floor';return p
 }
 function add(k,i,paid=false){
   let n=(s.baseSerial||0)+1;while(find('base'+n))n++;s.baseSerial=n;
   const o=bounds({k,cell:i,id:'base'+n,paid:paid?{...prefabs[k][1]}:{}});
   if(k==='farm')o.harvest=s.minutes+360;
   if(k==='chest')o.items={};
   parts().push(o);return o
 }
 function occupied(k,i){
   if(['floor','farm'].includes(k))return false;
   let [x,y]=xy(i);return Math.abs(s.x-x)<20&&Math.abs(s.y-y+8)<20
 }
 const artCache=new Map();
 function sprite(k,variant=0){
   const key=k+variant;
   if(artCache.has(key))return artCache.get(key);
   const cv=mk(40,48),c=cv.getContext('2d');c.translate(20,44);
   const P=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
   const L=(color,x,y,u,v,size=1)=>{let n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)P(color,x+(u-x)*i/n,y+(v-y)*i/n,size,size)};
   const E=(color,x,y,w,h)=>{for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/(h*h)));P(color,x-a,y+j,2*a+1)}};
   let rand=rng(3651+variant),D='#182325',ink='#2e201b',deep='#523225',mid='#875033',oak='#ad6d3e',amber='#d89a50',hi='#ffc87b',gold='#ffd76d',M='#354247',steel='#65777c',light='#a8b7ae',white='#e5ecd2';
   function post(x,y,w,h){
     P(ink,x,y,w,h);P(mid,x+1,y+1,w-2,h-2);P(oak,x+1,y+2,1,h-3);P(amber,x+1,y+1,w-2,2);
     P(hi,x+1,y+1,w-3);P(deep,x+w-2,y+4,1,h-5);P(D,x+1,y+h-4,w-2,2);P(steel,x+1,y+h-4,w-3);
   }
   function stone(x,y,w,h){
     P(D,x,y,w,h);P(M,x+1,y+1,w-1,h-1);P(steel,x+1,y+1,w-2,h-2);P(light,x+1,y+1,w-3);
     P('#586469',x+w-3,y+2,2,h-3);P(white,x+1,y+1,2)
   }
   function board(x,y,w,h){
     P(ink,x,y,w,h); P(oak,x+1,y+1,w-2,h-2);P(amber,x+1,y+1,w-2);P(mid,x+1,y+h-2,w-2);
     for(let i=0;i<Math.floor(w/5);i++)P(i%2?mid:amber,x+1+Math.floor(rand()*(w-5)),y+1+Math.floor(rand()*(h-2)),1+Math.floor(rand()*3));
     P(deep,x+2,y+2);P(deep,x+w-3,y+2)
   }
   function logCabin(){
     for(let j=0;j<5;j++)board(-16,-28+j*5,32,6);
     P(deep,-16,-4,32,3);P(ink,-16,-1,32,2);P(oak,-14,-4,27);
     P(amber,-15,-28,30);P(hi,-13,-28,8)
   }
   if(k==='floor'){
     // Matte, weathered boards keep the taller walls and furniture readable.
     P('#49372e',-16,-28,32,32);
     for(let i=0;i<4;i++) {
       let y=-28+i*8,w=[9,23,14,26][i];
       for(const [x,n] of [[-16,w],[w-16,32-w]]){
         P(rand()<.5?'#795038':'#82593e',x+1,y+1,n-1,7);
         P('#a67950',x+1,y+1,n-1);P('#63422f',x+1,y+7,n-1);
         P('#4d3830',x+2,y+3);P('#4d3830',x+n-2,y+5);
         if(n>9){
           P('#956744',x+3,y+4,Math.floor(n/3));P('#6f4935',x+n-7,y+6,4);
           if(i%2)P('#a1704b',x+n-6,y+2,4)
         }
       }
     }
   }else if(k==='wall'||k==='door'){
     if(k==='wall')logCabin();
     else if(!variant){
       P(ink,-14,-31,28,32);P(deep,-12,-29,24,29);
       for(let i=-10;i<10;i+=4){P(oak,i,-25,3,23);P(amber,i,-25,1,22);P(mid,i+2,-25,1,22)}
       L(ink,-9,-5,7,-24,3);L(amber,-9,-6,7,-25,2);
       for(let y of [-24,-7]){P(D,-11,y,22,4);P(steel,-10,y,20);P(M,-10,y+1,20,2);P(light,-9,y+1);P(light,8,y+1)}
       P(D,4,-16,5,6);P(amber,5,-15,3,4);P(gold,5,-15,3)
     }else{
       for(let i=0;i<6;i++){P(ink,10+i,-29-i,2,30);P(oak,11+i,-28-i,1,27)}
       L(amber,10,-29,15,-34);L(M,10,-6,15,-11)
     }
     if(k==='wall')board(-16,-33,32,7);
     else{P(deep,-16,-32,7,5);P(deep,9,-32,7,5)}
     for(let x of [-16,10])post(x,-35,6,36);
     if(k==='wall'){
       for(let x=-13;x<=13;x+=5){P('#45532b',x,-32,4,2);P('#738b36',x,-33,3);P('#c3cb5f',x+2,-33)}
     }else for(let x of [-14,12]){P(ink,x-1,-31,4,4);P(gold,x,-30,2,2)}
   }else if(k==='chest'){
     P(ink,-13,-17,26,18);P(ink,-11,-20,22,4);
     P(mid,-12,-15,24,14);P(oak,-11,-18,22,8);P(amber,-9,-19,18,4);P(hi,-8,-19,14);
     P(amber,-11,-16,20);P(ink,-13,-11,26,2);P(amber,-10,-9,21);P(oak,-11,-7,22,2);
     for(let i of [-10,6]){P(D,i,-19,4,18);P(steel,i+1,-18,2,16);P(light,i+1,-18,2,4);P(white,i+1,-16);P(white,i+1,-5);P(M,i,-11,4,3)}
     P(D,-4,-12,8,8);P('#b56a28',-3,-11,6,6);P(gold,-3,-11,6,4);P('#fff3bc',-3,-11,6);
     P(ink,-1,-10,2,3);P(ink,0,-8,1,2)
   }else if(k==='bed'){
     post(-11,-28,5,28);post(6,-28,5,28);board(-10,-25,20,6);P(ink,-12,-20,24,19);
     P('#c69e75',-11,-21,22,16);P('#fff3c9',-10,-22,19,6);P('#d7ca9d',-9,-18,19,3);
     P('#1c4c48',-11,-16,22,13);P('#328070',-11,-16,19,10);P('#4b9d82',-11,-16,16,6);
     P('#97d1aa',-11,-16,21,2);P('#48a78b',-10,-13,2,7);P('#ffe493',-11,-8,21,2);
     for(let i=-9;i<10;i+=4)P('#87583e',i,-7,2);
     board(-12,-5,24,6);for(let x of [-13,9])post(x,-9,4,10)
   }else if(k==='lamp'){
     stone(-6,-5,13,6);post(-2,-33,5,32);board(-4,-35,17,5);L(amber,1,-26,6,-31);
     P(D,8,-31,2,6);P(ink,4,-28,10,12);P('#bf5628',5,-26,8,9);P('#ffb133',5,-26,7,7);
     P('#fff4ab',6,-25,4,6);P('#fffde3',7,-23,2,4);
     P(D,3,-28,12,3);P(steel,5,-29,8);P(M,6,-17,6);
   }else if(k==='sawmill'){
     for(let x of [-14,9])post(x,-17,5,18);
     board(-16,-18,32,9);P(hi,-14,-17,29);P(ink,-16,-10,32,3);
     for(let y of [-4,-8]){P(deep,-7,y,15,4);P(amber,-6,y,10);E(ink,6,y+1,2,2);E(hi,6,y+1,1,1)}
     for(let i=0;i<10;i++){let a=i*TAU/10;L(steel,4,-17,4+10*Math.sin(a),-17+10*Math.cos(a),2)}
     E(D,4,-17,8,8);E(light,4,-17,7,7);E(steel,5,-16,6,6);E(M,4,-17,3,3);E(white,4,-17,1,1);
     board(-15,-16,25,6);P(hi,-13,-15,17);P(mid,-15,-9,24,2);
   }else if(k==='loom'){
     for(let x of [-13,9])post(x,-32,5,33);board(-14,-29,28,5);
     for(let i=-8;i<=8;i+=2)P('#ffe6af',i,-24,1,14);
     board(-14,-17,28,5);P('#114846',-8,-15,16,14);P('#1c7972',-8,-15,13,12);
     for(let i=-7;i<=7;i++){P(i%2?'#ffcb64':'#ffdba2',i,-9+Math.abs(i)%4);P('#dce5b5',i,-2,1,i%2?3:2)}
     P('#8fd2b2',-8,-14,16,2);P('#e7c783',-8,-5,16);P(hi,-12,-22,2,2)
   }else if(k==='forge'||k==='stove'){
     const f=k==='forge';
     if(f){for(let j=0;j<4;j++)stone(2,-32+j*5,10,6);stone(0,-35,14,5)}
     P(D,-14,-15,28,16);
     for(let j=0;j<3;j++)for(let i=0;i<3;i++)stone(-14+9*i,-14+5*j,10,5);
     for(let j=0;j<3;j++)stone(-15+10*j,-18,11,6);
     P(D,-7,-10,14,10);P(D,-5,-12,10,6);P('#993519',-6,-8,12,7);P('#eb6325',-5,-6,10,4);P('#ffbc37',-3,-7,6,4);P('#ffe476',-2,-5,5,3);
     if(f){P(D,-11,-24,10,6);P(M,-14,-28,17,6);P(steel,-14,-28,20,3);P(light,-14,-28,19);L(steel,-1,-23,5,-27);P(M,-11,-19,12,2)}
     else{P(ink,-14,-23,28,3);E(ink,0,-21,11,7);E('#955024',0,-21,10,6);E('#cc7736',-1,-22,9,5);E('#ffc46a',0,-25,10,3);E(ink,0,-25,9,2);E('#bf6320',0,-24,8,1);P('#ffd950',-7,-21,2,3);P('#df8',2,-25,3)}
   }else if(k==='farm'){
     P(ink,-15,-24,30,25);P(deep,-14,-23,28,22);
     for(let y of [-19,-12,-5]){P(mid,-13,y,26,3);for(let x of [-9,-3,3,9]){
       P('#2f3e24',x-3,y-1,6,3);P('#6e992c',x-3,y-3,3,3);P('#3d803b',x,y-4,3,4);P('#a6c94e',x+1,y-4,2);
       P('#b1c949',x-3,y-3,2);if(variant){P('#a33227',x-1,y-2,3,3);P('#f34827',x-1,y-2,3,2);P('#ffb959',x-1,y-2)}
     }}
     P(oak,-14,-23,1,22);P(oak,13,-23,1,22);board(-15,-3,30,5)
   }
   artCache.set(key,cv);return cv
 }
 function draw(c,o,x,y,t){
   let k=o.k,ripe=k==='farm'&&o.harvest<=s.minutes;
   c.drawImage(sprite(k,o.open||ripe?1:0),x-20,y-44);
   if(k==='lamp'){
     const a=c.globalCompositeOperation;c.globalCompositeOperation='screen';
     halo(c,x+8,y-22,26+night()*33,'#ffb33e',.42+.37*night());c.globalCompositeOperation=a
   }else if(k==='forge'||k==='stove'){
     rect(c,'#ffe876',x+Math.sin(t*7)*2,y-8,2,3);
     for(let i=0;i<3;i++){let p=(t*.42+i/3)%1;rect(c,'rgba(215,228,198,'+(.52*(1-p))+')',x+(k==='forge'?6:0)+Math.sin(i*12+t)*4,y-(k==='forge'?36:29)-p*18,2+p*4,2+p*3)}
   }else if(ripe){let dy=Math.round(2*Math.sin(t*3));rect(c,'#fff0a0',x-3,y-28+dy,7,1);rect(c,'#fff0a0',x,y-31+dy,1,7)}
 }
 function drawing(){
   const canvas=$('bPlan');
   if(!canvas)return;
   let c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
   Ground.draw(c,west,north,cols*tile,rows*tile,0);
   rect(c,'#082b28a8',0,0,352,256);
   for(let i=0;i<cols*rows;i++){
     let x=i%cols*tile,y=Math.floor(i/cols)*tile;
     if((x/tile+y/tile)%2===0)rect(c,'#fff6bb07',x,y,tile,tile);
     const floor=at(i,true),part=at(i),obj=floor||part;
     const a=selected!==null&&[floor?.id,part?.id].includes(selected);
     if(a)rect(c,'#ffc46072',x,y,tile,tile);
     if(floor)c.drawImage(sprite('floor'),x-4,y-16);
     if(!obj){
       rect(c,'#cbe19345',x+14,y+16,5,1);rect(c,'#cbe19345',x+16,y+14,1,5);
     }
     if(part){
       oval(c,'#0b1816a1',x+16,y+26,13,4);
       const k=part.k;
       let ready=k==='farm'&&part.harvest<=s.minutes;
       let img=sprite(k,part.open||ready?1:0);
       if(k==='farm'||k==='chest'||k==='bed')c.drawImage(img,x-4,y-15);
       else c.drawImage(img,x+1,y-4,30,36);
       if(ready)rect(c,'#fff5a8',x+23,y+4,4,4)
     }
     rect(c,'#bcdaba50',x,y,32,1);rect(c,'#bcdaba50',x,y,1,32);
     rect(c,'#cbf0b5ae',x,y,2,2);
     if(a){
       let col=moving?'#82ffe1':'#ffd568';
       rect(c,col,x,y,32,2);rect(c,col,x,y+30,32,2);rect(c,col,x,y,2,32);rect(c,col,x+30,y,2,32)
     }
   }
   let px=round(s.x-west),py=round(s.y-north);
   if(px>=0&&py>=0&&px<352&&py<256){
     oval(c,'#17292a',px,py,6,6);oval(c,'#cffff1',px,py,4.5,4.5);oval(c,'#39e2af',px,py,3,3)
   }
 }
 const shortName={loom:'Tissage',lamp:'Lampe',floor:'Sol',wall:'Mur',door:'Porte',chest:'Coffre',sawmill:'Scierie',forge:'Forge',stove:'Cuisine',farm:'Potager',bed:'Lit'};
 function action(key,word,cls=''){
   return '<button data-build="'+key+'" class="bfBtn '+cls+'">'+word+'</button>'
 }
 const quantity=o=>Object.keys(o.items||{}).filter(k=>o.items[k]>0).length;
 const countDown=o=>Math.max(0,Math.ceil(o.harvest-s.minutes));
 function waitTime(o){
   let n=countDown(o);
   return n?'Encore '+(n>=60?Math.floor(n/60)+' h ':'')+(n%60?n%60+' min':''):'Récolte prête'
 }
 function useWord(p){
   if(p.k==='chest')return 'Ouvrir';
   if(p.k==='door')return p.open?'Fermer':'Ouvrir';
   if(p.k==='farm')return 'Récolter';
   if(p.k==='bed')return 'Dormir';
   if(['sawmill','loom','stove','forge'].includes(p.k))return 'Atelier';
   return ''
 }
 function details(p){
   if(p.k==='chest')return quantity(p)+' / '+slots()+' types d’objets en réserve.';
   if(p.k==='farm')return waitTime(p)+' • '+crop()+' baies.';
   if(p.k==='door')return p.open?'La porte est ouverte.':'La porte est fermée.';
   return prefabs[p.k][2]
 }
 function buildInfo(){
   let p=find(selected);
   const name=p?title(p.k)+' • '+square(p.cell):tool==='select'?'Gestion':title(tool);
   let h='<div class="bfName"><strong>'+name+'</strong>';
   if(!p&&tool!=='select'){
     const cost=prefabs[tool][1];
     h+='<div class="bfCost">'+(freeBuild()?'<span>Gratuit</span>':Object.entries(cost).map(([k,n])=>'<span class="'+(count(k)>=n?'':'lack')+'" aria-label="'+names[k]+' '+count(k)+' / '+n+'">'+art(k)+Math.min(count(k),999)+'/'+n+'</span>').join(''))+'</div>';
   }
   if(p&&at(p.cell,!p.floor))h+=action('layer',p.floor?'Voir le dessus':'Voir le sol','light');
   h+='</div>';
   const hint=p?details(p):tool==='select'?'Choisis un objet posé pour le gérer.':prefabs[tool][2];
   h+='<div class="bfDesc">'+hint+'</div>';
   if(p){
     const u=useWord(p);
     h+='<div class="bfActions">'+(moving?action('cancel','Annuler le déplacement'):((u?action('use',u,'gold'):'')+action('move','Déplacer')+action('remove','Retirer','red')))+'</div>';
   }
   return h
 }
 function refresh(note='',error=false){
   let p=find(selected),lv=level(),pts=score(),goal=thresholds[lv];
   const status=$('bfRank');
   if(status){
     status.innerHTML='<span>Refuge '+lv+'</span><div><i style="width:'+(goal?100*(pts-thresholds[lv-1])/(goal-thresholds[lv-1]):100)+'%"></i></div><b>'+(goal?pts+' / '+goal:'MAX')+'</b>';
   }
   for(let item of document.querySelectorAll('#bChoices [data-build]')){
     let k=item.dataset.build.split(' ')[1];
     item.setAttribute('aria-pressed',String(p?false:k===tool));
     item.classList.toggle('poor',k!=='select'&&!canPay(prefabs[k][1]))
   }
   const hint=$('bHint');
   hint.textContent=note||(moving?'Touche la case de destination.':p?'Retirer rembourse les matériaux.':tool==='select'?'Touche une construction sur le plan.':'Touche une case pour construire.');
   hint.className=error?'bad':note?'done':'';
   $('bInfo').innerHTML=buildInfo();
   for(let b of $('bTiles').children){
     let i=Number(b.dataset.build.split(' ')[1]),o=at(i)||at(i,true);
     b.setAttribute('aria-label',square(i)+(o?' • '+title(o.k):' • Libre'))
   }
   drawing()
 }
 function open(){
   if(s.hp<=0)return;
   menu='build';resetInput();selected=null;moving=false;tool='floor';
   messages=[];$('toast').className='';
   let html='<div id="bWork"><div class="bfWest">'+
     '<div class="bfNorth"><span>▲ Bivouac</span><span>11 × 8</span></div>'+
     '<div id="bMap"><canvas width="352" height="256" id="bPlan"></canvas><div id="bTiles">'+
     Array.from({length:cols*rows},(_,i)=>'<button data-build="cell '+i+'"></button>').join('')+
     '</div></div><div id="bHint" role="status"></div></div>'+
     '<div class="bfEast"><div id="bChoices">'+Object.keys(prefabs).concat('select').map(k=>{
       return '<button data-build="tool '+k+'" aria-label="'+(k==='select'?'Sélectionner':title(k))+'">'+art(k==='select'?'hand':k)+'<span>'+(k==='select'?'Gérer':shortName[k])+'</span></button>'
     }).join('')+'</div><div id="bInfo"></div>'+
     '<div class="bfFoot"><span id="bPerk"></span>'+action('perks','Bonus du refuge','light')+'</div></div></div>';
   panel('Construction','tools',html);$('panel').classList.add('bfPlan');
   $('heading').insertAdjacentHTML('afterend','<div id="bfRank"></div>');
   $('bWork').onclick=e=>{
     const b=e.target.closest('button[data-build]');if(!b)return;
     let [cmd,arg]=b.dataset.build.split(' ');
     trigger(cmd,arg)
   };
   refresh();updatePerks()
 }
 function updatePerks(){
   if($('bPerk'))$('bPerk').textContent=slots()+' piles par coffre · '+crop()+' baies';
 }
 function changed(msg,lv){
   save();Sound.play(lv<level()?'level':'build');updatePerks();
   refresh(level()>lv?'Refuge amélioré • Niv. '+level():msg)
 }
 function trigger(cmd,arg){
   let p=find(selected),lv=level();
   if(cmd==='tool'){
     tool=arg;selected=null;moving=false;Sound.play('tap');refresh();return
   }
   if(cmd==='perks'){
     refresh('1 pt par pièce et par modèle différent. Chaque niveau ajoute 2 piles et 1 baie.');return
   }
   if(cmd==='cell'){
     let i=Number(arg),floor=at(i,true),obj=at(i);
     if(moving&&p){
       if(p.cell===i){moving=false;refresh();return}
       if(p.floor?floor:obj)return refresh('Cette case est déjà occupée.',true);
       if(occupied(p.k,i))return refresh('Change de case ou éloigne-toi.',true);
       p.cell=i;bounds(p);moving=false;changed(title(p.k)+' déplacé • '+square(i),lv);return
     }
     let active=tool==='floor'?floor:obj;
     if(tool==='select'||active){
       let pick=active||obj||floor;
       if(!pick){selected=null;refresh('Choisis une case occupée.');return}
       selected=pick.id;tool='select';Sound.play('tap');refresh();return
     }
     if(occupied(tool,i))return refresh('Ton personnage se trouve sur cette case.',true);
     const cost=prefabs[tool][1];
     if(!canPay(cost))return refresh('Il manque '+Object.entries(cost).filter(([id,n])=>count(id)<n).map(([id,n])=>(n-count(id))+' '+names[id].toLowerCase()).join(' et ')+'.',true);
     const paid=!freeBuild();pay(cost);
     add(tool,i,paid);selected=null;
     changed(title(tool)+' • '+square(i)+'  ✓',lv);progress();return
   }
   if(!p)return;
   if(cmd==='layer'){selected=at(p.cell,!p.floor)?.id||null;moving=false;refresh();return}
   if(cmd==='move'||cmd==='cancel'){moving=cmd==='move';refresh();return}
   if(cmd==='remove'){
     if(p.k==='chest'&&quantity(p))return refresh('Vide ce coffre avant de le retirer.',true);
     for(const [k,n] of Object.entries(p.paid||{}))s.bag[k]=count(k)+n;
     parts().splice(parts().indexOf(p),1);
     selected=null;moving=false;
     changed(Object.keys(p.paid||{}).length?'Matériaux rendus au sac.':'Construction retirée.',lv);return
   }
   if(cmd==='use'){interact(p,true);return}
 }
 function storage(p,fromEdit,note='',reset=false){
   menu='build';resetInput();
   let source=mode==='in'?s.bag:p.items;
   let ids=Object.keys(source).filter(k=>source[k]>0&&slotTypes().has(k));
   const page=$('bChest'),prevTop=page&&!reset?$('bStocks').scrollTop:0;
   let html='<div id="bChest"><div class="bfStorageHeader">'+
     '<div class="bfActions">'+action('in','Déposer',mode==='in'?'gold':'')+action('out','Retirer',mode==='out'?'gold':'')+'</div>'+
     '<div class="bfAmounts">'+[1,5,0].map(n=>action('amt '+n,n?'×'+n:'Tout',amt===n?'lit':'')).join('')+'</div></div>'+
     '<div class="bfStockTitle"><span>'+(mode==='in'?'Dans le sac':'Dans le coffre')+'</span><span>Coffre • '+quantity(p)+' / '+slots()+' piles</span></div>'+
     '<div id="bStocks">'+(ids.map(k=>'<button data-build="transfer '+k+'">'+art(k)+'<span>'+(names[k]||k)+'</span><b>'+source[k]+'</b><i>›</i></button>').join('')||
       '<div class="bfEmpty">'+art(mode==='in'?'pack':'chest')+'<span>'+(mode==='in'?'Aucune ressource à déposer.':'Ce coffre est vide.')+'</span></div>')+'</div>'+
     '<div class="bfFoot"><span role="status">'+(note||'Touche un objet pour le transférer.')+'</span>'+action('back',fromEdit?'Plan':'Fermer','light')+'</div></div>';
   panel('Coffre '+square(p.cell),'chest',html);$('panel').classList.add('bfStorage');
   $('bStocks').scrollTop=prevTop;
   $('bChest').onclick=e=>{
     let b=e.target.closest('button[data-build]');if(!b)return;
     let [cmd,key]=b.dataset.build.split(' ');
     if(cmd==='back'){
       if(!fromEdit)return closeMenu();
       open();selected=p.id;tool='select';refresh();return
     }
     if(cmd==='in'||cmd==='out'){mode=cmd;storage(p,fromEdit,'',true);return}
     if(cmd==='amt'){amt=Number(key);storage(p,fromEdit);return}
     if(cmd!=='transfer'||!ids.includes(key))return;
     let dest=mode==='in'?p.items:s.bag;
     if(mode==='in'&&!p.items[key]&&quantity(p)>=slots())return storage(p,fromEdit,'Coffre plein. Retire une pile.');
     let n=amt?Math.min(amt,source[key]):source[key];
     if(!n)return;
     source[key]-=n;dest[key]=(dest[key]||0)+n;
     if(!source[key])delete source[key];
     save();Sound.play(mode==='in'?'chest':'pick');
     storage(p,fromEdit,n+' '+names[key].toLowerCase()+(mode==='in'?' → coffre':' → sac'))
   }
 }
 function interact(o,fromEdit=false){
   let p=find(o.id);if(!p)return false;
   let report=(text,bad=false)=>fromEdit?refresh(text,bad):toast(text,p.k);
   if(p.k==='chest'){
     mode=quantity(p)?'out':'in';amt=1;Sound.play('chest');storage(p,fromEdit)
   }else if(p.k==='door'){
     if(p.open&&occupied('door',p.cell)){report('Éloigne-toi pour fermer la porte.',true);return true}
     p.open=!p.open;bounds(p);Sound.play('wood');save();report(p.open?'Porte ouverte.':'Porte fermée.')
   }else if(p.k==='farm'){
     if(countDown(p)){report(waitTime(p));return true}
     give('berry',crop());p.harvest=s.minutes+360;save();Sound.play('pick');report('Baies récoltées • +'+crop())
   }else if(p.k==='bed')openMenu('camp');
   else if(['sawmill','forge','loom','stove'].includes(p.k))Workshop.open(p.k);
   else{open();tool='select';selected=p.id;refresh()}
   return true
 }
 function max(){
   // Fill an example house without discarding existing buildings or their contents.
   const put=(k,i)=>{
     if(at(i,k==='floor')||occupied(k,i))return;
     return add(k,i,false)
   };
   for(let y=1;y<7;y++)for(let x=1;x<10;x++)put('floor',y*cols+x);
   const plan=['...........','.####D####.','.#CSFLKBT#.','.#.......#.','.#..A.A..#.','.#C.....C#.','.####D####.','..G.G.G.G..'];
   const key={'#':'wall',D:'door',C:'chest',S:'sawmill',F:'forge',L:'loom',K:'stove',B:'bed',T:'lamp',A:'lamp',G:'farm'};
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
     let k=key[plan[y][x]];if(!k)continue;
     let p=put(k,y*cols+x);
     if(k==='farm'&&p)p.harvest=s.minutes;
     if(k==='door'&&p){p.open=true;bounds(p)}
   }
   for(let k of Object.keys(prefabs))if(!has(k)){
     for(let i=0;i<cols*rows;i++)if(put(k,i))break
   }
   save()
 }
 return {open,objects:parts,draw,interact,has,level,active:()=>menu==='build',max}
})();
