'use strict';
const W=3648,H=1728,X=1056,Y=864,TAU=Math.PI*2;
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a)),hyp=Math.hypot,round=Math.round;
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function mk(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rect(c,col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(c,col,x,y,w,h){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()}
function poly(c,col,...ps){c.fillStyle=col;c.beginPath();c.moveTo(ps[0],ps[1]);for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.closePath();c.fill()}
const landmarks=[
  {x:X,y:Y,name:'Le Bivouac',tag:'tent',note:'Ton refuge. Repose-toi sous la tente et équipe ton camp.'},
  {x:352,y:320,name:'Bois d’ambre',tag:'tower',note:'Au-delà de la rivière, les bouleaux cachent le relais ouest.'},
  {x:1704,y:358,name:'Ferraille',tag:'tower',note:'Les coureurs rôdent près du dépôt. Fouille les épaves.'},
  {x:380,y:1404,name:'Les Marais',tag:'tower',note:'Suis le chemin des roseaux pour retrouver le relais sud.'},
  {x:1750,y:1392,name:'La Vigie',tag:'radio',note:'Le cœur des racines. Un signal brouille les ondes.'},
  {x:1064,y:156,name:'Le Barrage',tag:'crate',note:'Des caisses de ravitaillement attendent près de la source.'},
  {x:1120,y:1490,name:'L’Abri',tag:'crate',note:'Un ancien poste de secours perdu dans la forêt.'},
  {x:1860,y:890,name:'La Friche',tag:'crate',note:'Un convoi abandonné. Idéal pour trouver de la ferraille.'},
  {x:232,y:836,name:'La Scierie',tag:'crate',note:'Les bûcherons ont laissé leurs réserves de bois.'},
  {x:1960,y:1090,name:'Port des Brumes',tag:'dock',note:'Construis ton voilier ici ou depuis les ateliers. Puis choisis une île sur la carte.'},
  {x:1300,y:555,name:'Le Comptoir',tag:'coin',note:'Échange tes pièces contre provisions et matériaux rares.'},
  {x:177,y:549,name:'Mine du levant',tag:'ingot',note:'Ramasse des lingots et des pierres près de la galerie.'},
  {x:609,y:1110,name:'Jardin des simples',tag:'herb',note:'Un jardin d’achillées, de champignons et de fibres.'},
  {x:1458,y:1057,name:'Arène des pins',tag:'crown',note:'Réveille le monolithe pour survivre à des vagues de plus en plus difficiles.'},
  {x:1327,y:1510,name:'Le Sanctuaire',tag:'portal',note:'Les éclats de sève s’y échangent contre des reliques permanentes.'},
  {x:535,y:597,name:'Camp des trappeurs',tag:'hide',note:'Des peaux, de la résine et des provisions sous les pins.'},
  {x:1980,y:538,name:'Cap des naufragés',tag:'fish',note:'Une épave, des vivres et des prises à récupérer.'},
  {x:2390,y:395,name:'Corail',tag:'coral',note:'Les récifs abritent du corail et des perles. Le gardien des récifs protège un sceau.'},
  {x:3260,y:355,name:'Les Fumerolles',tag:'basalt',note:'Du basalte et de la résine dans un volcan éteint. Attention aux braises.'},
  {x:3260,y:1350,name:'Le Givre',tag:'crystal',note:'Les pins glacés recèlent du cristal et de la soie. Surveille tes réserves.'},
  {x:2394,y:1360,name:'Canopée',tag:'silk',note:'Sous les arbres dorés, récolte soie et résine. Les rôdeurs y sont rapides.'},
  {x:2820,y:858,name:'Le Cœur englouti',tag:'portal',note:'Apporte les quatre sceaux au monolithe pour faire apparaître le Souverain.'}
];

const paths=[
[[0,820],[240,836],[494,787],[697,868],[842,885],[983,907],[1057,874],[1146,858],[1262,876],[1484,812],[1680,860],[1860,890],[2112,820]],
[[386,0],[352,320],[480,501],[525,700],[494,787],[444,980],[308,1140],[380,1404],[309,1728]],
[[1730,0],[1704,358],[1542,558],[1484,812],[1544,1022],[1706,1190],[1750,1392],[1680,1728]],
[[0,290],[352,320],[626,275],[782,284],[1064,156],[1360,317],[1545,364],[1704,358],[2112,264]],
[[0,1460],[380,1404],[670,1330],[850,1485],[1120,1490],[1310,1396],[1580,1454],[1750,1392],[2112,1580]],
[[1064,0],[1064,156],[1013,352],[1128,553],[1163,702],[1103,793],[1057,874],[1059,924],[1114,999],[1092,1176],[1011,1304],[1120,1490],[1130,1728]]
];
const geo=(()=>{
 const seed=rng(3321),noise=Float32Array.from({length:65536},()=>seed()-.5);
 function n(x,y,d){x/=d;y/=d;let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j; i+=j*256;
 return (noise[i&65535]*(1-a)+noise[(i+1)&65535]*a)*(1-b)+(noise[(i+256)&65535]*(1-a)+noise[(i+257)&65535]*a)*b}
 function river(y){return 801+89*Math.sin(y*.009+1.6)+40*Math.cos(y*.016+1)+23*Math.sin(y*.028)}
 function width(y){return 47+11*Math.sin(y*.013)+7*Math.cos(y*.034)+7*n(y,91,16)}
 const mask=mk(W,H),m=mask.getContext('2d',{willReadFrequently:true});m.lineJoin=m.lineCap='round';
 for(let p of paths){m.beginPath();for(let [x,y] of p)m.lineTo(x,y);
 for(let i=50;i>8;i-=3){m.lineWidth=i;m.strokeStyle='rgb('+round(245-i*4.8)+',0,0)';m.stroke()}}
 for(let [i,l] of landmarks.entries()){
 const a=i?116:147,b=i?74:77;
 m.save();m.translate(l.x,l.y-15);m.scale(1,b/a);
 let g=m.createRadialGradient(0,0,2,0,0,a);
 g.addColorStop(0,'rgba(200,0,0,.98)');g.addColorStop(.57,'rgba(160,0,0,.87)');g.addColorStop(1,'rgba(123,0,0,0)');m.fillStyle=g;m.fillRect(-a,-a,a*2,a*2);m.restore()}
 let pixels=m.getImageData(0,0,W,H).data;let road=new Uint8Array(W*H);
 for(let i=0;i<road.length;i++)road[i]=pixels[i*4]*pixels[i*4+3]/255;
 mask.width=mask.height=1;
 const dirt=(x,y)=>road[round(y)*W+round(x)]||0;
 let rivers=Array.from({length:H+101},(_,i)=>[river(i-50),width(i-50)]);
 function wet(x,y){let s=rivers[round(y)+50]||[river(y),width(y)];return Math.abs(x-s[0])-s[1]}
 const bridges=[280,888,1446].map(y=>({x:round(river(y)),y}));
 const creek=(x,y)=>wet(x,y)<-4&&!bridges.some(b=>Math.abs(x-b.x)<103&&Math.abs(y-b.y)<17);
 function zone(x,y){return x<750?(y>1020?2:y<680?1:0):x>1380?(y<660?3:y>1060?4:0):0}
 const radii=[[263,285],[300,277],[292,290],[280,291],[316,267]];
 const shore=Float32Array.from({length:H+1},(_,y)=>2044+14*Math.sin(y*.012)+12*Math.sin(y*.037)+n(92,y,32)*19);
 // Baies de Corail, coulées de basalte, fjords du Givre et anses de Canopée.
 const bays=[
   [[2374,117,112,113],[2625,356,80,54]],
   [[3542,424,96,63],[3104,591,60,74]],
   [[3494,1182,129,42],[3094,1140,42,105]],
   [[2230,1583,94,80],[2508,1614,62,81]], []
 ];
 // Évaluer toutes les îles voisines évite les discontinuités de profondeur
 // et de couleur dans les chenaux. Le rendu et les déplacements utilisent ce même relief.
 function relief(x,y,region){
   const mainland=shore[clamp(round(y),0,H)]-x;
   if(x<2000)return region?0:mainland;
   let best=-Infinity,id=0;
   for(let i=0;i<radii.length;i++){
     const l=landmarks[17+i],r=radii[i];
     const dx=(x-l.x)/r[0],dy=(y-l.y)/r[1];
     let d=(1-Math.sqrt(dx*dx+dy*dy))*r[1];
     if(d<=best)continue;
     for(let j=0;j<bays[i].length;j++){
       const b=bays[i][j],a=(x-b[0])/b[2],v=(y-b[1])/b[3];
       d=Math.min(d,(Math.sqrt(a*a+v*v)-1)*Math.min(b[2],b[3]));
     }
     if(i===4)d=Math.min(d,(1.25-Math.abs(dx)-Math.abs(dy))*207);
     if(d>best){best=d;id=i+1}
   }
   if(best>-130)best+=clamp((best+130)/75,0,1)*(n(x,y,68)*47+n(x,y,25)*14);
   if(region)return best>mainland&&best>-14?id:0;
   return Math.max(mainland,best)
 }
 function coast(x,y){return relief(x,y,false)}
 function isle(x,y){return relief(x,y,true)}
 return {n,river,width,dirt,wet,creek,zone,bridges,coast,isle}
})();
function world(){
 const R=rng(6138),list=[],mobs=[];
 const dims={logs:[39,52,15],aid:[39,67,21],tanker:[51,70,21],dam:[56,88,22],mine:[49,76,19],lighthouse:[27,141,16],wreck:[53,93,19],totem:[16,74],boat:[0,70],pier:[0,38],palm:[8,98],embertree:[10,100],frostpine:[10,136],relictree:[10,108],pine:[10,130],fir:[8,86],birch:[10,100],stump:[9,17],snag:[9,72],tent:[41,63,21],fire:[11,34],truck:[47,66,21],bench:[23,32],tower:[23,108,14],well:[15,42],crate:[13,22],sign:[6,31],fence:[26,24,6],ruin:[59,95,24],rock:[14,21],wood:[0,14],stone:[0,13],berry:[0,20],herb:[0,15],fiber:[0,15],mushroom:[0,13],scrap:[0,16],core:[0,19],bush:[0,25],log:[0,20],reed:[0,16],flower:[0,13]};
 function add(k,x,y,extra={}){
 let [r,h,ry]=dims[k]||[0,21],o={k,x:round(x),y:round(y),v:Math.floor(R()*6),r,h,ry:ry||Math.min(r*.76,12),id:list.length,...extra};list.push(o);return o}
 function mob(k,x,y,extra={}){mobs.push({k,x:round(x),y:round(y),id:mobs.length,...extra})}
 const scene=[
 ['tent',-64,-31],['fire',43,6],['crate',-109,-16],['truck',149,-56],
 ['sign',100,24],['fence',-132,-64],['fence',-83,-81],['fence',-26,-89],['fence',28,-93],
 ['pine',-132,-46],['pine',-80,-104],['fir',-32,-100],['pine',20,-112],['fir',72,-76],['pine',111,-110],['pine',204,-58],['fir',222,-25],['birch',-152,51],
 ['fir',-104,135],['pine',-177,187],['pine',-81,208],['pine',152,143],['fir',100,176],['pine',236,93],['pine',257,136],
 ['rock',-147,-18],['rock',-102,93],['rock',192,-18],['rock',137,49],
 ['bush',-103,2],['bush',79,-49],['bush',119,57],['bush',-61,107],['bush',-163,-69],
 ['log',-65,55],['stump',76,59],['stump',-47,-104],['stump',-170,-20],
 ['berry',-89,27],['berry',129,-10],['berry',-73,-84],
 ['wood',-42,23],['wood',57,-42],['wood',87,76],['wood',-126,71],
 ['stone',28,54],['stone',-117,-37],['stone',88,-20],['stone',-28,86],
 ['fiber',-12,-56],['fiber',-82,76],['fiber',176,41],['fiber',-145,14],
 ['herb',67,31],['herb',-117,29],['herb',-27,51],['mushroom',-91,112],['mushroom',-137,-26],
 ['scrap',156,-21],['scrap',110,-35],['scrap',202,39],['flower',-25,-27],['flower',36,-23],['flower',-59,-12],['flower',8,67],['flower',-23,20],['flower',55,74],['flower',90,1]
 ];
 for(let [k,x,y] of scene)add(k,X+x,Y+y);
 for(let [k,x,y] of [['bench',-8,-69],['well',-131,16],['fence',22,112],['fence',-36,112],['fence',-100,-81]])add(k,X+x,Y+y,{built:true});
 const plans=[[],
 [['birch',-63,-46],['birch',84,-16],['logs',-112,42],['stump',62,54],['crate',44,-10],['crate',-50,28],['fiber',0,40],['resin',-88,10]],
 [['ruin',-100,-42],['tanker',93,-28],['truck',77,59],['scrap',-56,60],['crate',-45,17],['crate',58,-3],['ammo',38,35]],
 [['aid',100,-42],['well',73,41],['wreck',-98,12],['crate',-48,36],['crate',50,-5],['fish',33,40],['herb',-26,-40]],
 [['totem',-93,16],['totem',96,16],['ruin',-107,-45],['snag',119,-45],['crate',-69,50],['crate',72,50],['core',46,6]],
 [['dam',-18,-20],['dam',111,-20],['crate',36,32],['crate',-45,25],['tanker',-123,41],['ingot',50,70]],
 [['aid',-40,-21],['aid',68,-29],['well',-95,32],['crate',45,26],['crate',-5,54],['herb',90,35],['medkit',-20,13]],
 [['truck',-96,42],['tanker',-35,-28],['truck',75,-55],['crate',45,32],['crate',-27,9],['scrap',106,6],['ammo',-71,-9]],
 [['logs',-62,0],['logs',59,-39],['bench',78,44],['crate',-61,49],['crate',3,-25],['plank',35,35],['log',-114,65]],
 [['lighthouse',-20,-30],['pier',88,20],['crate',-55,48],['plank',-98,-8],['rope',-69,-26],['fish',36,39],['sign',14,-4]],
 [['tent',-76,-43],['logs',94,-44],['bench',0,-14],['sign',55,46],['crate',-71,36],['coin',-37,0]],
 [['mine',-7,-11],['rock',-81,6],['rock',68,-8],['crate',-44,42],['ingot',12,32],['ingot',77,37],['stone',-116,-22]],
 [['well',-40,-18],['birch',70,-57],['fence',13,-60],['fence',-45,-60],['crate',82,40],['herb',-48,41],['fiber',27,46]],
 [['totem',0,-21],['rock',108,-47],['rock',-108,-47],['fence',-114,60],['fence',115,60],['sign',79,81]],
 [['totem',6,-20],['relictree',-76,-64],['relictree',89,-60],['core',-66,3],['core',33,44],['crate',-92,60]],
 [['tent',-49,-38],['fire',50,-16],['snag',-91,36],['hide',-42,21],['hide',29,41],['resin',108,13],['crate',97,-41]],
 [['wreck',-3,-10],['crate',-74,35],['fish',8,44],['fish',40,14],['rope',-93,-43]],
 [['wreck',-98,-29],['palm',70,-71],['totem',1,-29],['crate',-55,42],['coral',63,29],['pearl',97,-18]],
 [['mine',-106,-35],['embertree',94,-57],['totem',1,-33],['crate',71,34],['basalt',-65,8],['resin',-57,53]],
 [['dam',100,-32],['frostpine',-85,-68],['totem',7,-42],['crate',-94,26],['crystal',-45,-5],['silk',68,35]],
 [['logs',-85,-32],['birch',72,-55],['totem',0,-39],['crate',94,27],['resin',-73,40],['silk',59,2]],
 [['totem',0,-32],['totem',-111,-23],['totem',111,-23],['relictree',-62,-87],['relictree',80,-89],['crate',-110,66],['crate',108,68]]
 ];
 for(let i=1;i<landmarks.length;i++){
   let {x,y}=landmarks[i];if(i<=4)add('tower',x,y-19,{site:i});
   for(let [k,u,v] of plans[i])add(k,x+u,y+v,{site:i});
   if(i<=4)for(let [k,u,v] of [['scrap',-21,55],['herb',-56,-15],['stone',131,55]])add(k,x+u,y+v,{site:i});
   if(![9,10,12,13,14,15].includes(i))for(let j=0;j<(i===4?2:i<=3?4:i>16?6:3);j++){
     let a=j*2+.6,r=i>16?155:118;
     // Rapprocher un point de départ du site si la côte passe au milieu de la patrouille.
     while(r>36&&geo.coast(x+r*Math.cos(a),y+r*.86*Math.sin(a))<11)r-=12;
     mob(j%2?'runner':'shambler',x+r*Math.cos(a),y+r*.86*Math.sin(a),{site:i})
   }
   if(i===4)mob('guardian',x+5,y+14,{site:i});
   if(i>=17)mob('guardian',x+18,y+28,{site:i,elite:true})
 }
 function clear(x,y){return Math.abs(x-X)<188&&y>Y+125&&y<Y+443}
 for(let i=0;i<5550;i++){
   let x=R()*W,y=R()*H,zone=geo.zone(x,y),z=R(),k=['pine','fir','birch','pine','fir','snag','rock','stump','bush','bush','log','flower'][Math.floor(z*12)],is=geo.isle(x,y);
   if(geo.coast(x,y)<10||clear(x,y)||hyp((x-X)/245,(y-Y)/150)<1||landmarks.some(l=>Math.abs(l.x-x)<155&&Math.abs(l.y-y)<95)||geo.dirt(x,y)>12||geo.wet(x,y)<7)continue;
   if(zone===1&&z<.48)k=R()<.8?'birch':'pine';if(zone===3&&z<.5)k=R()<.5?'snag':'rock';if(zone===4&&z<.4)k=R()<.5?'snag':'pine';
   if(is)k=z<.58?['','palm','embertree','frostpine','birch','relictree'][is]:z<.74?'rock':z<.85?'flower':'bush';
   if(list.some(o=>Math.abs(o.x-x)<29&&Math.abs(o.y-y)<26))continue;
   add(k,x,y)
 }
 for(let i=0;i<3000;i++){
   let x=R()*W,y=R()*H,is=geo.isle(x,y);
   if(clear(x,y)||geo.coast(x,y)<6||Math.abs(x-X)<200&&Math.abs(y-Y)<121||geo.wet(x,y)<1||list.some(o=>Math.abs(x-o.x)<Math.max(18,o.r)&&Math.abs(o.y-y)<18))continue;
   let a=['wood','wood','wood','fiber','stone','stone','berry','mushroom','herb','scrap','fiber','flower','flower'];
   if(is)a=[[''],['pearl','coral','coral','fish','fiber','berry'],['basalt','basalt','ingot','resin','stone','scrap'],['crystal','crystal','silk','fish','herb'],['silk','resin','resin','herb','berry','wood'],['crystal','basalt','core','pearl','silk']][is];
   if(!is&&geo.coast(x,y)<48)a=['fish','rope','plank','scrap'];
   add(a[Math.floor(R()*a.length)],x,y)
 }
 for(let y=5;y<H;y+=4+R()*16){let x=geo.river(y)+(geo.width(y)+R()*9-4)*(R()<.5?-1:1);if(!clear(x,y)&&geo.bridges.every(b=>Math.abs(b.y-y)>21))add(R()<.9?'reed':'rock',x,y)}
 for(let i=0;i<72;i++){
   let x=R()*1890+70,y=R()*(H-140)+70;
   if(clear(x,y)||geo.wet(x,y)<-5||hyp(x-X,y-Y)<296||landmarks.some(l=>hyp(x-l.x,y-l.y)<165))continue;
   mob(i%4?'shambler':'runner',x,y)}
 // Garder les dernières rangées du refuge visibles sans renuméroter les objets sauvegardés.
 const occludesCamp=o=>o.y>=Y+443&&o.y-o.h<Y+400&&Math.abs(o.x-X)<214
   &&(o.k==='pine'||o.k==='fir'||o.k==='birch');
 let objects=list.filter(o=>!clear(o.x,o.y)&&!occludesCamp(o));
 objects.sort((a,b)=>a.y-b.y);
 return {list:objects,mobs}
}
const land=world();
