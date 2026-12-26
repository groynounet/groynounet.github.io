// Chef d'orchestre : boucle, caméra, commandes, enchaînement des écrans.
import { T, U, M } from './gfx.js';
import { buildOcean, buildSky, buildFracture, buildWind, buildRain } from './ocean.js';
import { buildShip } from './ship.js';
import { buildIsles } from './isles.js';
import { buildDive } from './dive.js';
import { WORLD, ISLES, SITES, DIVE, QUESTS, PARTS } from './data.js';
import { ground, waveY, berth, clamp, lerp, smooth, wrapA } from './world.js';
import * as S from './sim.js';import * as A from './audio.js';
import { $, toast, dialog, hud, drawMap, portPanel, MAP } from './ui.js';
const KEY='sillage.v1',store={get(){try{return localStorage.getItem(KEY)}catch{return null}},set(v){try{localStorage.setItem(KEY,v);return true}catch{return false}}};
await new Promise(r=>setTimeout(r,30));
let R;try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('load').textContent='Ce navigateur n’affiche pas la 3D (WebGL indisponible).';throw e}
R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.info.autoReset=false;
let px=Math.min(devicePixelRatio||1,2);const scene=new T.Scene();scene.fog=new T.FogExp2(0xffffff,.00052);const cam=new T.PerspectiveCamera(50,1,.5,9000);
const sun=new T.DirectionalLight(0xffffff,3),hemi=new T.HemisphereLight(0xffffff,0x334444,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:220});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target,hemi);
const sky=buildSky(scene),sea=buildOcean(scene);buildFracture(scene);const isles=buildIsles(scene),windFx=buildWind(scene),rain=buildRain(scene);let dive=null;
let s=S.newGame(),mode='title',ship,shipKey='',fast=false,tab='marche',adm=false,fps=60,lastHit=0;
const lamp=new T.PointLight(0xffb860,0,26,1.5);scene.add(lamp);
function refit(){const k=JSON.stringify(s.parts)+S.cargoCount(s);if(k===shipKey)return;shipKey=k;if(ship){scene.remove(ship);ship.traverse(o=>{if(o.geometry)o.geometry.dispose()})}ship=buildShip(s.parts,{cargo:S.cargoCount(s)});scene.add(ship)}
// Heures du jour
const K=[[0,'#12305a','#3f6c8c','#a8c4e8',1.0,'#06283a','#1a6470',.62,1],[.2,'#16365e','#587a92','#a8c4e8',.9,'#08303f','#1c6872',.62,1],[.265,'#3d6d94','#f3b48c','#ffb27a',2.6,'#0b3a48','#3a9a92',.72,.12],[.36,'#1f6fb8','#a9d6e6','#ffe6c0',3.9,'#07485c','#2fb7ac',1.05,0],[.5,'#1a66b4','#aedbea','#fff3dc',4.2,'#075066','#35c4b6',1.15,0],[.66,'#2f74b0','#f0d2a0','#ffd59a',4.0,'#0a4a5a','#38b0a2',1.0,0],[.745,'#46608f','#f59a62','#ff9a55',3.0,'#10394a','#3d8f88',.95,.12],[.81,'#1c3a66','#6c7a9c','#a8bce0',1.0,'#08303f','#1c6872',.66,.9],[1,'#12305a','#3f6c8c','#a8c4e8',1.0,'#06283a','#1a6470',.62,1]].map(k=>k.map((v,i)=>typeof v==='string'?new T.Color(v):v));
const grey=new T.Color('#8b9ba3'),dk=new T.Color('#46565f'),tc=new T.Color();const dayF=()=>(s.t/WORLD.dayLength+.33)%1;
function light(w){const f=dayF();let i=0;while(i<K.length-2&&K[i+1][0]<=f)i++;const a=K[i],b=K[i+1],t=smooth(a[0],b[0],f),st=w.storm;const mixc=(u,k)=>u.copy(a[k]).lerp(b[k],t),num=k=>lerp(a[k],b[k],t);
  mixc(U.zen.value,1).lerp(dk,st*.8);mixc(U.hor.value,2).lerp(grey,st*.8);mixc(U.sunC.value,3).multiplyScalar(num(4)*.27*(1-st*.8));mixc(U.deep.value,5).lerp(dk,st*.35);mixc(U.shal.value,6).multiplyScalar(1-st*.35);U.night.value=num(8);U.storm.value=st;
  const an=(f-.25)*Math.PI*2,el=Math.sin(an);const v=U.sun.value;if(el>-.06)v.set(Math.cos(an)*.85,Math.max(el,.035)*.95,-.52+.15*Math.cos(an*2));else v.set(-Math.cos(an)*.7,Math.max(-el,.12)*.8,-.6);v.normalize();
  mixc(sun.color,3);sun.intensity=num(4)*(1-st*.72);hemi.color.copy(U.zen.value).lerp(U.hor.value,.6);hemi.groundColor.copy(U.shal.value).multiplyScalar(.45).lerp(U.hor.value,.18);hemi.intensity=num(7)*2.5+.25;
  scene.fog.color.copy(U.hor.value).add(tc.copy(U.sunC.value).multiplyScalar(.05));scene.fog.density=.00052*(1+st*1.8);U.fog.value=.00052*(1+st*1.8);R.toneMappingExposure=.92;
  M.glow.color.setScalar(lerp(.62,1.7,U.night.value));lamp.intensity=60*U.night.value}
// Taille et qualité adaptative
let W=0,Ht=0;function size(){const w=innerWidth,h=innerHeight;W=w;Ht=h;R.setPixelRatio(px);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?62:46;cam.updateProjectionMatrix();if(dive){dive.cam.aspect=w/h;dive.cam.fov=w<h?62:48;dive.cam.updateProjectionMatrix()}}addEventListener('resize',size);size();
// Caméra
const C={yaw:.5,pitch:.2,dist:44,uy:0,look:new T.Vector3(),pos:new T.Vector3(),h:s.h,init:false};
const pts=new Map();$('c').addEventListener('pointerdown',e=>{A.start();$('c').setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])});
$('c').addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const o=[...pts.values()].filter(q=>q!==p)[0];if(o){const d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);C.dist=clamp(C.dist*d0/Math.max(d1,1),18,120)}else{C.yaw-=(e.clientX-p[0])*.006;C.pitch=clamp(C.pitch+(e.clientY-p[1])*.004,.03,1.2)}pts.set(e.pointerId,[e.clientX,e.clientY])});
for(const n of['pointerup','pointercancel'])$('c').addEventListener(n,e=>pts.delete(e.pointerId));$('c').addEventListener('wheel',e=>{C.dist=clamp(C.dist*(1+e.deltaY*.001),18,120)},{passive:true});
function camera(dt,rt){const por=W<Ht;let yaw,pitch=C.pitch,dist=C.dist*(por?1.12:1),ty=por?6.5:7,ox=0;
  if(mode==='title'){yaw=-.72+Math.sin(rt*.05)*.25;pitch=.055;dist=por?46:37;ty=por?8:8.5}
  else if(mode==='port'){C.uy+=dt*.05;yaw=s.h+2.45+C.yaw-.5+Math.sin(C.uy)*.35;pitch=Math.max(C.pitch,.16);dist=Math.min(C.dist,por?52:40);if(por)ty=-5;else ox=9}
  else{C.h+=wrapA(s.h-C.h)*(1-Math.exp(-dt*1.6));yaw=C.h+Math.PI+C.yaw-.12}
  const lx=s.x,lz=s.z,ry=Math.sin(yaw),rz=-Math.cos(yaw),h=Math.cos(pitch)*dist;const look=new T.Vector3(lx-rz*ox*-1,ty,lz+ry*ox*-1),pos=new T.Vector3(lx+ry*h,Math.max(ty*.6,0)+4+Math.sin(pitch)*dist+(por&&mode==='port'?4:0),lz+rz*h);
  const g=Math.max(ground(pos.x,pos.z)+2.5,2.2);pos.y=Math.max(pos.y,g);const k=C.init?1-Math.exp(-dt*(mode==='sail'?7:3)):1;C.init=true;
  if(C.pos.distanceTo(pos)>160){C.pos.copy(pos);C.look.copy(look)}C.pos.lerp(pos,k);C.look.lerp(look,k);cam.position.copy(C.pos);cam.lookAt(C.look)}
// Pose du navire sur la houle
const pose={y:0,p:0,r:0};function place(dt,w,rt){const sh=Math.sin(s.h),ch=Math.cos(s.h),q=(a,b)=>waveY(s.x+sh*a+ch*b,s.z-ch*a+sh*b,U.time.value,U.sea.value),f=q(9,0),b=q(-9,0),l=q(0,-2.6),r=q(0,2.6);
  const rel=S.windAngle(s,s.h,w),heel=s.sail?Math.sin(rel)*S.polar(s,rel)*w.force*[0,.007,.0125][s.sail]:0,k=1-Math.exp(-dt*3.2);pose.y+=((f+b+l+r)/4-.1-pose.y)*k;pose.p+=(Math.atan2(f-b,18)*.8-pose.p)*k;pose.r+=(clamp(Math.atan2(l-r,5.2)*.38,-.12,.12)+heel+s.rudder*s.speed*.002-pose.r)*k*.7;
  ship.position.set(s.x,pose.y-.35-(S.draft(s)-S.part(s,'quille').draft)*.6,s.z);ship.rotation.set(pose.p,-s.h,pose.r,'YXZ');ship.userData.update(dt,rt,{sail:mode==='title'?2:s.sail,rel:mode==='title'?2.5:rel,force:w.force,h:s.h,to:w.to});lamp.position.set(s.x-sh*13,7,s.z+ch*13)}
// Barre
const wh=$('wheel');wh.innerHTML='<circle r="36" fill="none" stroke="#5a3a22" stroke-width="9"/><circle r="36" fill="none" stroke="#c99a5c" stroke-width="5.5"/>'+[...Array(8)].map((_,i)=>`<g transform="rotate(${i*45})"><path d="M0-8V-47" stroke="#5a3a22" stroke-width="6" stroke-linecap="round"/><path d="M0-8V-46" stroke="${i?'#d8aa6a':'#c8452c'}" stroke-width="3.4" stroke-linecap="round"/></g>`).join('')+'<circle r="10" fill="#5a3a22"/><circle r="7" fill="#d9ab5a"/><circle r="50" fill="transparent"/>';
let hold=null,rud=0;const keys={};wh.addEventListener('pointerdown',e=>{A.start();wh.setPointerCapture(e.pointerId);hold=e.clientX;s.mate=false});wh.addEventListener('pointermove',e=>{if(hold!==null)rud=clamp((e.clientX-hold)/62,-1,1)});for(const n of['pointerup','pointercancel'])wh.addEventListener(n,()=>{hold=null;rud=0});
const cap=q=>{const I=Object.values(SITES).concat([]);return q};
function setSail(n){if(mode!=='sail')return;s.sail=clamp(n,0,2);s.mate=false;if(n&&s.t<60)$('quest').setAttribute('aria-expanded',false)}
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;const k=e.key.toLowerCase();if(mode==='sail'&&$('dlg').hidden&&$('menu').hidden){if(['arrowleft','q','a'].includes(k)){keys.l=1;s.mate=false}else if(['arrowright','d'].includes(k)){keys.r=1;s.mate=false}else if(['arrowup','z','w'].includes(k)&&!e.repeat)setSail(s.sail+1);else if(['arrowdown','s'].includes(k)&&!e.repeat)setSail(s.sail-1);else if(k==='f')$('fast').click();else if(k==='m')$('bmap').click();else if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!$('act').hidden)$('act').click()}else if(k==='i'&&!$('inv').hidden)$('inv').click()}else if(mode==='map'&&(k==='m'||k==='escape'))$('mclose').click()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowleft','q','a'].includes(k))keys.l=0;if(['arrowright','d'].includes(k))keys.r=0});
$('sails').onclick=e=>{const b=e.target.closest('button');if(b){A.start();setSail(+b.dataset.s)}};$('fast').onclick=()=>{fast=!fast};$('quest').onclick=()=>$('quest').setAttribute('aria-expanded',$('quest').getAttribute('aria-expanded')!=='true');
$('mate').onclick=()=>{s.mate=!s.mate;if(s.mate)toast('Le second prend la barre, sous toile réduite.')};$('inv').onclick=()=>{if(S.invert(s)){A.bell(311,.2,4);toast('L’Aiguille chante. Autour de la coque, le courant se retourne.')}};
const save=()=>store.set(S.save(s));const fade=async f=>{$('fade').classList.add('on');await new Promise(r=>setTimeout(r,470));await f();$('fade').classList.remove('on')};
// Écrans
function show(m){mode=m;$('hud').hidden=m!=='sail';$('title').hidden=m!=='title';$('port').hidden=m!=='port';$('map').hidden=m!=='map';keys.l=keys.r=0;rud=0;hold=null}
async function enterPort(id){fast=false;S.dock(s,id);tab='marche';C.yaw=.5;C.pitch=.2;show('port');portPanel(s,tab);save();A.bell(440)
  if(id==='ambre'&&s.quest==='aiguille'&&s.flags.offer&&!s.flags.told){s.flags.told=1;await dialog('Un visage souriant','« Vous avez laissé quelque chose là-dessous, capitaine. Nos plongeurs n’ont pas votre délicatesse, mais ils ont fini par trouver. Passez voir la Ligue. »',[['Aller voir',1]]);tab='ligue';portPanel(s,tab)}}
$('port').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;let hit=true;if(d.tab)tab=d.tab;else if(d.buy)S.buy(s,d.buy);else if(d.sell)S.sell(s,d.sell);else if('rep'in d)S.repair(s);else if(d.fit){const[k,o]=d.fit.split('.');if(S.fit(s,k,o)){A.thud();A.bell(392);if(o==='cloche')toast('La cloche est à bord.')}}else if('needle'in d){S.buyNeedle(s);A.bell(311,.2,4)}else hit=false;
  if(b.id==='leave'){S.undock(s);C.h=s.h;C.yaw=.12;show('sail');save();return}if(hit){const y=$('pB').scrollTop;refit();portPanel(s,tab);if(!d.tab)$('pB').scrollTop=y;save()}};
$('act').onclick=async()=>{const a=S.action(s);if(!a)return;fast=false;
  if(a.id==='dock')return fade(()=>enterPort(a.port));
  if(a.id==='sound'){s.sail=0;A.bell(330);await dialog('Quarante mètres d’eau','La sonde remonte avec de la vase, un éclat de vernis bleu et une eau étrangement tiède. Une coque entière repose là-dessous. Sur la balise, un nom gravé : Premier Sillage.\nIl faudrait une cloche de plongée. Le chantier de Havre-Sillage saurait la fondre, avec trois mesures de bronze.',[['Où trouver du bronze ?',0]]);await dialog('Deux routes','Port-Ambre en vend, cher : il faudra commercer pour le payer.\nLa carcasse des Brisants en est couverte, gratuitement, mais votre quille profonde ne passera pas le récif. Un fond plat, si.',[['Compris',0]]);S.sound(s);s.mark=null;save()}
  if(a.id==='salvage'){if(S.salvage(s)){A.thud();refit();toast('Trois mesures de bronze arrachées à la carcasse.');save()}else toast('Il faut trois places libres en cale.')}
  if(a.id==='dive')startDive()};
async function startDive(){s.sail=0;s.speed=0;s.mate=false;await fade(()=>{dive??=buildDive();dive.reset();size();show('dive')});let air=DIVE.air;const got=[];
  await dialog('La cloche touche l’obscurité','L’épave est couchée sur son flanc, intacte comme si elle avait coulé hier. L’air de la cloche permet deux visites, pas trois. Ce que vous laissez, d’autres viendront le prendre.',[['Descendre',0]]);
  while(air>=2){const ch=Object.keys(DIVE.rooms).filter(k=>!got.includes(k)).map(k=>[DIVE.rooms[k].name,k]);const k=await dialog('Où porter la lanterne ?',`Air restant : ${air/2} visite${air>2?'s':''}.\n`+ch.map(([n,q])=>`${n} : ${DIVE.rooms[q].text}`).join('\n'),ch);dive.go(k);A.bell(220,.12,3);await new Promise(r=>setTimeout(r,3400));if(k==='etrave')dive.crystal.visible=false;got.push(k);air-=2;await dialog(DIVE.rooms[k].name,DIVE.rooms[k].found,[['Continuer',0]])}
  S.dive(s,got);if(!s.flags.needle)await dialog('Des feux à la surface','En remontant, vous apercevez deux canots aux couleurs de la Ligue d’Ambre. Ils attendent que vous partiez.',[['Regagner le bord',0]]);save();await fade(()=>show('sail'))}
// Carte
$('bmap').onclick=()=>{show('map');requestAnimationFrame(()=>drawMap(s,adm&&s.flags.allmap))};$('mclose').onclick=()=>{C.h=s.h;show('sail')};$('mclr').onclick=()=>{s.mark=null;s.mate=false;drawMap(s)};
const mark=(x,z)=>{let stop=40;for(const I of ISLES)if(I.port){const b=berth(I);if(Math.hypot(x-I.x,z-I.z)<I.r+60||Math.hypot(x-b.x,z-b.z)<90){x=b.x;z=b.z;stop=66}}for(const k in SITES)if(Math.hypot(x-SITES[k].x,z-SITES[k].z)<70){x=SITES[k].x;z=SITES[k].z;stop=45}s.mark={x,z,stop};drawMap(s,s.flags.allmap)};
$('mapc').onclick=e=>{const r=$('mapc').getBoundingClientRect();mark(((e.clientX-r.left)/r.width-.5)*2*WORLD.half,((e.clientY-r.top)/r.height-.5)*2*WORLD.half)};$('mgoal').onclick=()=>{const g=S.goal(s,QUESTS[s.quest]);if(g)mark(g.x,g.z)};
// Menu, sauvegardes, admin
let tap=0;$('bmenu').onclick=()=>{$('code').value='';$('menu').hidden=false};$('mx').onclick=()=>{$('menu').hidden=true};$('mt').onclick=()=>{if(++tap>=7){adm=true;$('adm').hidden=false}};
$('copy').onclick=async()=>{const c=btoa(S.save(s));$('code').value=c;$('code').select();try{await navigator.clipboard.writeText(c);$('copy').textContent='Copié'}catch{$('copy').textContent='Sélectionné : copiez'}setTimeout(()=>$('copy').textContent='Copier ma partie',2500)};
$('imp').onclick=()=>{try{const n=S.load(atob($('code').value.trim()));s=n;$('menu').hidden=true;resume();save()}catch{$('imp').textContent='Code illisible';setTimeout(()=>$('imp').textContent='Charger ce code',2500)}};$('snd').onclick=()=>{A.start();A.set(!A.on);$('snd').textContent='Son : '+(A.on?'oui':'non')};
$('adm').onclick=e=>{const a=e.target.dataset?.a;if(!a)return;if(a==='gold')s.ecus+=500;if(a==='heal')s.hull=100;if(a==='parts'){for(const k in PARTS)for(const o in PARTS[k].options){const i=k+'.'+o;if(!s.owned.includes(i))s.owned.push(i)}s.flags.needle=true}if(a==='map'){s.flags.allmap=1;s.fog.fill(255)}if(a==='storm'){s.storm.x=s.x;s.storm.z=s.z}if(a==='time')s.t+=WORLD.dayLength/12;const P={epave:SITES.epave,carcasse:SITES.carcasse,nord:{x:300,z:-900}}[a];if(P){s.docked=null;s.x=P.x+30;s.z=P.z+25;show('sail')}if(a==='havre'||a==='ambre'){S.dock(s,a);enterPort(a)}$('menu').hidden=true};
function resume(){shipKey='';refit();C.init=false;C.h=s.h;sea.trail.length=0;if(s.docked){show('port');portPanel(s,tab)}else show('sail')}
$('cont').onclick=()=>{A.start();const t=store.get();try{s=S.load(t);resume()}catch{toast('Sauvegarde illisible');begin()}};
$('new').onclick=async()=>{A.start();if(store.get()&&await dialog('Repartir de zéro ?','Votre partie en cours sera remplacée.',[['Garder ma partie',0],['Nouvelle partie',1]])===0)return;begin()};
async function begin(){s=S.newGame();$('quest').setAttribute('aria-expanded',true);C.yaw=.12;C.pitch=.2;resume();save();await dialog('Havre-Sillage, an 1','Un ponton, un chantier, trente âmes. Et depuis ce matin, une lettre trouvée dans une bouteille encore tiède : une balise dérive au sud de l’Île Muette. Elle porte le nom de votre colonie. Personne d’ici ne l’a gravée.',[['Lever l’ancre',0]]);toast('Glissez la barre à gauche ou à droite. Hissez la toile à droite de l’écran.');s.mark={...SITES.epave,stop:45}}
function onEvent(k,v){if(k==='hit'&&performance.now()-lastHit>900){lastHit=performance.now();fast=false;A.thud();toast('Talonnage ! La coque racle le fond.')}
  if(k==='isle'){A.bell(494);toast(`Terre en vue : ${v.name}. ${v.blurb}`)}if(k==='boost')toast('Un grain frappe Port-Ambre. Le bois va s’y arracher.');
  if(k==='wreck'){fast=false;shipKey='';fade(()=>enterPort('havre')).then(()=>dialog('Remorqué au port',`La coque a cédé. Des pêcheurs vous ont ramené à Havre-Sillage.${v?' La cargaison est perdue.':''} Le navire flotte encore, à peine : passez au marché le faire réparer.`,[['Reprendre pied',0]]))}
  if(k==='fracture'){fast=false;save();A.bell(262,.3,6);setTimeout(()=>A.bell(262,.2,6),2600);dialog('De l’autre côté','Le courant vous dépose au pied de la muraille. Le vent tombe. Dans le silence, une cloche de bord répond à la vôtre, une fois, puis deux. Le timbre est celui de votre navire.\nVotre coque ne tiendrait pas la traversée. Pas encore.',[['Virer de bord',0]]).then(()=>dialog('Fin de la première tranche','La mer reste ouverte : la partie continue, vos routes commerciales aussi. La colonie, l’équipage et le combat viendront dans les versions suivantes.',[['Continuer à naviguer',0]]))}}
// Boucle
let last=performance.now(),uiT=0,saveT=0,slow=0,rt=0,wasStorm=0;
function frame(now,forced){const raw=forced??Math.min((now-last)/1000,.25);last=now;const dt=Math.min(raw,.05);rt+=dt;fps+=(1/Math.max(raw,.001)-fps)*.04;let w=S.wind(s);const paused=!$('dlg').hidden||!$('menu').hidden||mode==='map'||mode==='dive';
  if(mode==='sail'&&!paused){const k=(keys.r?1:0)-(keys.l?1:0),r=hold!==null?rud:k;if(!s.mate)s.rudder+=(r-s.rudder)*Math.min(1,dt*(r?4:7));if(fast&&-ground(s.x+Math.sin(s.h)*70,s.z-Math.cos(s.h)*70)<S.draft(s)+1){if(!s.mate){fast=false;toast('Hauts-fonds devant : allure normale.')}}if(w.storm>.3&&!wasStorm){fast=false;wasStorm=1;toast('Le grain est sur vous.')}if(w.storm<.05)wasStorm=0;for(let i=0;i<(fast?4:1);i++){w=S.step(s,dt,onEvent);if(mode!=='sail')break}}
  else if(mode==='port'&&!paused)S.step(s,dt,onEvent);else if(mode==='title')s.t+=dt*.3;
  const vis=paused||mode==='port'?1:1;U.time.value+=dt*(fast&&mode==='sail'?1.6:1)*vis;U.sea.value+=((.55+(w.force-8)*.075+w.storm*.75)-U.sea.value)*Math.min(1,dt*.6);U.wind.value.set(Math.sin(w.to),-Math.cos(w.to));
  wh.style.transform=`rotate(${s.rudder*110}deg)`;R.info.reset();
  if(mode==='dive'){dive.update(rt,dt,W<Ht);R.toneMappingExposure=1;R.render(dive.scene,dive.cam)}
  else if(mode!=='map'){refit();light(w);place(dt,w,rt);camera(dt,rt);sun.target.position.set(s.x,5,s.z);sun.position.copy(sun.target.position).addScaledVector(U.sun.value,95);sea.update(s,dt,cam);const bu=isles.update(U.time.value,w,s);bu.position.y=waveY(bu.position.x,bu.position.z,U.time.value,U.sea.value)*.9;bu.rotation.set(Math.sin(rt*1.1)*.12,rt*.05,Math.cos(rt*.9)*.12);windFx(s,w,dt,mode==='sail');rain(s,w,dt);R.render(scene,cam)}
  A.update(rt,s.speed,w.force,mode==='dive');uiT+=dt;saveT+=dt;if(uiT>.1){uiT=0;if(mode==='sail')hud(s,w,fast);if(adm&&!$('menu').hidden)$('diag').textContent=`${fps.toFixed(0)} images/s · ${R.info.render.calls} appels · ${(R.info.render.triangles/1e3).toFixed(0)} k triangles · échelle ${px.toFixed(2)} · x ${s.x|0} z ${s.z|0} · sauvegarde ${(S.save(s).length/1024).toFixed(1)} ko`}if(saveT>12&&mode!=='title'){saveT=0;save()}
  // qualité adaptative : on baisse la résolution si l'appareil peine
  if(!forced&&rt>4&&fps<40&&px>1){slow+=raw;if(slow>3){px=Math.max(1,px-.25);slow=0;size()}}else slow=0}
addEventListener('visibilitychange',()=>{if(document.hidden&&mode!=='title')save()});
refit();{const t=store.get();if(t){$('cont').hidden=false;$('new').className=''}else $('new').className='main'}show('title');
{const b=ISLES[0];s.x=b.x-250;s.z=b.z-210;s.h=.5;s.speed=9;s.sail=2}
const manual=new URLSearchParams(location.search).has('test');window.SILLAGE={get s(){return s},set s(v){s=v},S,frame,show,resume,C,U,R,enterPort,startDive,refit,get mode(){return mode},set px(v){px=v;size()}};
frame(performance.now(),.016);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),900);if(!manual)R.setAnimationLoop(t=>frame(t));
