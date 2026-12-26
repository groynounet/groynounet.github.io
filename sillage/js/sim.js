// Simulation : navigation, vent, grain, économie, récit, sauvegarde. Aucun accès à l'affichage.
import { COASTER, ADVANCE, WORLD, BUILDINGS, ISLES, SITES, STORM, GOODS, MARKET, SPREAD, PARTS, HULL, DIVE, LEAGUE_NEEDLE_PRICE } from './data.js';
import { clamp, lerp, smooth, wrapA, ground, currentAt, berth, route } from './world.js';
import * as C from './colony-sim.js';
export { C };
export const SAVE_VERSION=2, FOG=100;
const isle=id=>ISLES.find(i=>i.id===id);
export function newGame(){const b=berth(isle('havre'));return{
  v:SAVE_VERSION,t:0,x:b.x+b.ax*45,z:b.z+b.az*45,h:b.ang,speed:0,rudder:0,sail:0,hull:100,ecus:70,
  col:C.newColony(),cargo:{bois:0,sel:0,bronze:0,toile:0,vivres:0},parts:{greement:'carre',quille:'haute',pont:'cale',equip:'rien',proue:'nue'},
  owned:['greement.carre','quille.haute','pont.cale','equip.rien','proue.nue'],price:{},boost:{},quest:'depart',flags:{},seen:['havre'],
  fog:new Uint8Array(FOG*FOG),docked:null,mark:null,mate:false,invert:0,invertCd:0,storm:{i:0,x:STORM.path[0][0],z:STORM.path[0][1]},log:[]}}
export const berthOf=berth;
// Accostage à distance (canots du port). Navigation facile par défaut : contre le vent on avance quand même ; `s.real` rétablit la rigueur.
export const DOCK=320, EASE={ oars:.16, floor:.45, leeway:.35, current:.35, hurt:.5 };
export const drive=(s,rel)=>Math.max(polar(s,rel),s.real?EASE.oars:EASE.floor);
export const part=(s,k)=>PARTS[k].options[s.parts[k]];
export const cargoCount=s=>Object.values(s.cargo).reduce((a,b)=>a+b,0);
export const mass=s=>HULL.mass+Object.keys(PARTS).reduce((m,k)=>m+part(s,k).mass,0)+Object.keys(GOODS).reduce((m,g)=>m+s.cargo[g]*GOODS[g].mass,0);
export const hold=s=>part(s,'pont').hold;
export const draft=s=>part(s,'quille').draft+(mass(s)-23)*.02;
export const massK=s=>clamp(1.12-(mass(s)-18)*.014,.6,1.1);
export function polar(s,rel){const p=part(s,'greement').polar,a=Math.abs(wrapA(rel))*180/Math.PI/15,i=Math.min(11,a|0);return lerp(p[i],p[i+1],a-i)}

export function stormAt(s,x,z){return smooth(STORM.r,STORM.r*.45,Math.hypot(x-s.storm.x,z-s.storm.z))}
export function wind(s,x=s.x,z=s.z){ // `to` : direction vers laquelle souffle le vent
  const t=s.t,f=stormAt(s,x,z);return{to:s.adm?.wind!=null?s.adm.wind:.62+.6*Math.sin(t/120)+.16*Math.sin(t/47)+1.9*Math.sin(t/520),force:(s.adm?.calm?.6:1)*(10.5+1.6*Math.sin(t/38)+1.1*Math.sin(t/13))*(1+.95*f),storm:f}}
export const windAngle=(s,h,w)=>wrapA(h-w.to-Math.PI); // 0 = face au vent
export function current(s){let[a,b]=currentAt(s.x,s.z);if(s.invert>0){a=-a;b=-b}if(!s.real&&s.z>WORLD.repelFrom+60&&a*Math.sin(s.h)-b*Math.cos(s.h)<0){a*=EASE.current;b*=EASE.current}return[a,b]}
export function sailSpeed(s,h,w,sail=s.sail){return(s.adm?.quick?3:1)*drive(s,windAngle(s,h,w))*Math.min(w.force,17)*1.95*massK(s)*[0,.62,1][sail]*(part(s,'equip').sailK||1)*(.7+.3*s.hull/HULL.max)}

export function step(s,dt,emit=()=>{}){
  s.t+=dt; const w=wind(s);
  // grain itinérant et ses conséquences économiques
  const P=STORM.path[(s.storm.i+1)%STORM.path.length],dx=P[0]-s.storm.x,dz=P[1]-s.storm.z,D=Math.hypot(dx,dz);
  if(D<12)s.storm.i=(s.storm.i+1)%STORM.path.length;else{s.storm.x+=dx/D*STORM.speed*dt;s.storm.z+=dz/D*STORM.speed*dt}
  const A=isle('ambre');if(!s.boost.ambre&&Math.hypot(A.x-s.storm.x,A.z-s.storm.z)<190){s.boost.ambre={good:'bois',k:1.75,left:300};emit('boost')}
  for(const p in s.boost){s.boost[p].left-=dt;if(s.boost[p].left<=0&&Math.hypot(A.x-s.storm.x,A.z-s.storm.z)>260)delete s.boost[p];else if(s.boost[p].left<=0)s.boost[p].k=1}
  for(const p in s.price)for(const g in s.price[p])s.price[p][g]+=(1-s.price[p][g])*dt/200;
  C.tick(s,dt,emit);coaster(s,dt,emit);
  if(s.docked)return w;
  if(s.invert>0)s.invert-=dt;else if(s.invertCd>0)s.invertCd-=dt;
  if(s.mate&&s.mark)helm(s,w,C.has(s,'pilotes')&&(w.storm<.3||part(s,'equip').stormproof)?2:1);
  // navigation
  const q=part(s,'quille'),target=sailSpeed(s,s.h,w);
  s.speed+=(target-s.speed)*dt*(target>s.speed?.42:.3);
  s.h=wrapA(s.h+s.rudder*q.turn*(.2+.34*clamp(s.speed/15))*dt);
  // aide au pilotage : en mode facile, le navire s'écarte de lui-même des hauts-fonds
  s.dodge=0;if(!s.real){const nd=draft(s)+.35,at=(a,r)=>-ground(s.x+Math.sin(s.h+a)*r,s.z-Math.cos(s.h+a)*r),r=20+s.speed*1.4;if(at(0,r)<nd||at(0,r*.5)<nd||at(.45,r*.6)<nd||at(-.45,r*.6)<nd){let L=0,R=0;for(const a of[.35,.7,1.1,1.6]){L+=Math.min(at(-a,r),12);R+=Math.min(at(a,r),12)}if(!s.side||s.t-s.sideT>5)s.side=R>=L?1:-1;s.sideT=s.t;s.h=wrapA(s.h+s.side*1.5*dt);s.speed*=1-.5*dt;s.dodge=1}}
  const rel=windAngle(s,s.h,w),lee=-Math.sin(rel)*w.force*q.leeway*(s.real?1:EASE.leeway)*(s.sail?1:.4),[cx,cz]=current(s),sh=Math.sin(s.h),ch=Math.cos(s.h);
  let vx=sh*s.speed+ch*lee+cx,vz=-ch*s.speed+sh*lee+cz;
  // toile affalée et presque arrêté : en mode facile, l'ancre tient
  if(!s.real&&s.sail===0&&s.speed<3&&s.z>WORLD.repelFrom)vx=vz=0;
  // bords du monde : la mer se referme doucement
  const E=WORLD.half-170;for(const[k,v]of[['x',s.x],['z',s.z]]){const o=Math.abs(v)-E;if(o>0&&!(k==='z'&&v<0)){const f=-Math.sign(v)*o*.4;if(k==='x')vx+=f;else vz+=f}}
  if(s.z<WORLD.fractureZ+45&&vz<0)vz=0;
  const nx=s.x+vx*dt,nz=s.z+vz*dt,dr=draft(s),d=-ground(nx,nz);
  if(d<dr){ // talonnage : dégâts selon la vitesse, puis repoussé vers l'eau profonde
    const e=4,gx=ground(s.x+e,s.z)-ground(s.x-e,s.z),gz=ground(s.x,s.z+e)-ground(s.x,s.z-e),g=Math.hypot(gx,gz)||1;
    const hit=Math.max(0,s.speed-2)*.95*(part(s,'equip').hit||1)*(s.real?1:EASE.hurt);if(hit>.8&&!(s.t-s.hitT<(s.real?.4:3))){s.hitT=s.t;s.hull-=hit;emit('hit',hit)}
    s.speed*=.25;s.x-=gx/g*7*dt;s.z-=gz/g*7*dt;s.ground=1;
    if(-ground(s.x,s.z)<dr){s.x-=gx/g*5*dt;s.z-=gz/g*5*dt}
  }else{s.x=nx;s.z=nz;s.ground=Math.max(0,(s.ground||0)-dt)}
  if(w.storm>.35&&s.sail===2&&!part(s,'equip').stormproof){s.hull-=q.storm*2.1*(s.real?1:EASE.hurt)*w.storm*dt;s.strain=1}else s.strain=0;
  if(s.adm?.god)s.hull=HULL.max;
  if(s.hull<=0){const lost=cargoCount(s);for(const g in s.cargo)s.cargo[g]=0;s.hull=35;dock(s,'havre');emit('wreck',lost);return w}
  reveal(s);
  for(const I of ISLES)if(!s.seen.includes(I.id)&&Math.hypot(I.x-s.x,I.z-s.z)<I.r+170){s.seen.push(I.id);s.ecus+=15;emit('isle',I)}
  if(s.quest==='fracture'&&s.z<WORLD.fractureZ+95){s.quest='fin';emit('fracture')}
  return w;
}
function reveal(s){const k=FOG/(2*WORLD.half),r=WORLD.revealRadius*k,cx=(s.x+WORLD.half)*k,cz=(s.z+WORLD.half)*k;
  for(let j=Math.max(0,cz-r|0);j<=Math.min(FOG-1,cz+r);j++)for(let i=Math.max(0,cx-r|0);i<=Math.min(FOG-1,cx+r);i++){const v=clamp((r-Math.hypot(i+.5-cx,j+.5-cz))/3)*255;if(v>s.fog[j*FOG+i])s.fog[j*FOG+i]=v}}
// Le second à la barre : choisit le cap le plus rentable vers le repère, louvoie, contourne les fonds. Toile réduite.
export function helm(s,w,sail=1){
  const D=Math.hypot(s.mark.x-s.x,s.mark.z-s.z);s.sail=sail;
  if(D<(s.mark.stop||40)){s.sail=0;s.rudder=0;s.mate=false;if(!s.real)s.speed=Math.min(s.speed,1);return}
  const need=draft(s)+(part(s,'quille').draft<2?.45:1);let R=s._route;
  if(!R||R.mx!==s.mark.x||R.mz!==s.mark.z||s.t-R.t>6||s.t<R.t){R={mx:s.mark.x,mz:s.mark.z,t:s.t,p:route(s.x,s.z,s.mark.x,s.mark.z,need,{...s.storm,r:STORM.r*.75})};Object.defineProperty(s,'_route',{value:R,writable:true,configurable:true,enumerable:false})}
  // viser le point le plus lointain de la route visible en ligne droite sans haut-fond
  let aim=R.p[0];for(const p of R.p){const d=Math.hypot(p[0]-s.x,p[1]-s.z);if(d>420)break;let ok=true;for(let r=15;r<d-12;r+=15)if(-ground(s.x+(p[0]-s.x)*r/d,s.z+(p[1]-s.z)*r/d)<need){ok=false;break}if(ok)aim=p}
  const ax=aim[0]-s.x,az=aim[1]-s.z,ad=Math.hypot(ax,az)||1;let best=-1e9,bh=s.h;const[cx,cz]=current(s);
  for(let i=0;i<48;i++){const h=i*Math.PI/24,v=sailSpeed(s,h,w,sail),vx=Math.sin(h)*v+cx,vz=-Math.cos(h)*v+cz;let q=(vx*ax+vz*az)/ad;
    const l=Math.hypot(vx,vz)||1;for(const r of[15,32,55,85,120])if(r<D+10&&-ground(s.x+vx/l*r,s.z+vz/l*r)<need)q-=r<40?50:r<90?16:5;
    if(v<2)q-=4;q-=Math.abs(wrapA(h-s.h))*1.3;if(q>best){best=q;bh=h}}
  s.rudder=clamp(wrapA(bh-s.h)*2.5,-1,1);
}
// Actions possibles à la position courante
export function action(s){ if(s.docked)return null;
  for(const I of ISLES)if(I.port){const b=berth(I);if(Math.hypot(b.x-s.x,b.z-s.z)<DOCK)return{id:'dock',port:I.id,label:'Accoster à '+I.name}}
  const near=(p,r)=>Math.hypot(p.x-s.x,p.z-s.z)<r;
  if(near(SITES.epave,95)&&!s.flags.dived){if(part(s,'pont').dive)return{id:'dive',label:'Descendre la cloche'};if(!s.flags.sounded)return{id:'sound',label:'Sonder l’épave'}}
  if(near(SITES.carcasse,80)&&!s.flags.salvaged)return{id:'salvage',label:'Fouiller la carcasse'};
  return null}
export function dock(s,id){s.flags['v_'+id]=1;const b=berth(isle(id));Object.assign(s,{x:b.x,z:b.z,h:b.ang,speed:0,sail:0,rudder:0,docked:id,mate:false,invert:0});
  if(id==='ambre'&&s.flags.dived&&!s.flags.needle)s.flags.offer=true}
export const towCost=s=>Math.min(10,Math.floor(s.ecus));
export function tow(s){s.ecus-=towCost(s);dock(s,'havre')}
export function undock(s){const b=berth(isle(s.docked));s.docked=null;s.x=b.x+b.ax*16;s.z=b.z+b.az*16;s.h=b.ang}
// Caboteur de la colonie : charge le vrai surplus, le vend au vrai prix, revient avec les écus. Le grain le ralentit.
export function coasterAt(s){const c=s.col.boat;if(!c||c.hold>0)return null;const u=c.back?1-c.p:c.p,P=lane();let d=u*P.len,i=0;while(i<P.pts.length-2&&d>P.seg[i])d-=P.seg[i++];const a=P.pts[i],b=P.pts[i+1],k=clamp(d/(P.seg[i]||1)),q=c.back?-1:1;return{x:lerp(a[0],b[0],k),z:lerp(a[1],b[1],k),h:Math.atan2((b[0]-a[0])*q,-(b[1]-a[1])*q)}}
let LN;function lane(){if(LN)return LN;const a=berth(isle('havre')),b=berth(isle('ambre')),pts=[[a.x+a.ax*30,a.z+a.az*30],...route(a.x+a.ax*30,a.z+a.az*30,b.x+b.ax*30,b.z+b.az*30,4)],seg=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));return LN={pts,seg,len:seg.reduce((x,y)=>x+y,0)}}
function coaster(s,dt,emit){const c=s.col;if(!C.has(s,'comptoir')&&!c.boat)return;const b=c.boat??={p:0,back:false,cargo:{},ecus:0,hold:3};
  if(b.hold>0){b.hold-=dt;if(b.hold<=0){if(!C.has(s,'comptoir')){delete c.boat;return}let n=COASTER.load;b.cargo={};for(const g of COASTER.goods){const q=Math.min(n,Math.floor(Math.max(0,c.stock[g]-COASTER.keep[g])));if(q>0){b.cargo[g]=q;c.stock[g]-=q;n-=q}}if(n===COASTER.load)b.hold=6;else{b.p=0;b.back=false}}return}
  const at=coasterAt(s);b.p+=dt/COASTER.leg*(at&&stormAt(s,at.x,at.z)>.3?.35:1);if(b.p<1)return;
  if(!b.back){b.ecus=0;for(const g in b.cargo)for(let i=0;i<b.cargo[g];i++){b.ecus+=price(s,'ambre',g)*COASTER.share;nudge(s,'ambre',g,.975)}b.ecus=Math.round(b.ecus);b.cargo={};b.back=true;b.p=0}
  else{s.ecus+=b.ecus;emit('coaster',b.ecus);b.ecus=0;b.hold=4}}
// Ce qui manque encore pour une pièce
export function missing(s,k,o){const c=PARTS[k].options[o].cost||{},m={};for(const g in c){const h=g==='ecus'?s.ecus:C.have(s,g);if(h<c[g])m[g]=c[g]-h}return m}
export function sound(s){if(!s.flags.sounded)s.ecus+=ADVANCE;s.flags.sounded=true;if(s.quest==='depart'||s.quest==='commerce')s.quest='bronze'}
export function salvage(s){const room=hold(s)-cargoCount(s);if(room<3)return false;s.cargo.bronze+=3;s.flags.salvaged=true;return true}

// Commerce
export function price(s,port,g){const b=MARKET[port][g];if(b==null)return null;const k=s.price[port]?.[g]??1,e=s.boost[port];return b*k*(e&&e.good===g?e.k:1)}
export const buyPrice=(s,p,g)=>Math.ceil(price(s,p,g)), sellPrice=(s,p,g)=>Math.floor(price(s,p,g)*SPREAD);
const nudge=(s,p,g,k)=>{(s.price[p]??={})[g]=clamp((s.price[p][g]??1)*k,.4,2.2)};
export function buy(s,g){const p=s.docked,c=buyPrice(s,p,g);if(s.ecus<c||cargoCount(s)>=hold(s))return false;s.ecus-=c;s.cargo[g]++;nudge(s,p,g,1.035);return true}
export function sell(s,g){const p=s.docked;if(!s.cargo[g]||MARKET[p][g]==null)return false;s.ecus+=sellPrice(s,p,g);s.cargo[g]--;if(p==='ambre'&&!s.flags.sold){s.flags.sold=1;if(s.quest==='commerce')s.quest='depart'}nudge(s,p,g,.955);return true}
// Avec une cale sèche, on carène au bois du dépôt
export const careen=s=>s.docked==='havre'&&C.has(s,'cale')?Math.ceil((HULL.max-s.hull)/14):0;
export function doCareen(s){const n=Math.min(careen(s),Math.floor(s.col.stock.bois));s.col.stock.bois-=n;s.hull=Math.min(HULL.max,s.hull+n*14)}
export const repairCost=s=>Math.ceil((HULL.max-s.hull)*.45);
export function repair(s){const n=Math.min(HULL.max-s.hull,s.ecus/.45);if(n<=0)return;s.ecus=Math.max(0,s.ecus-Math.ceil(n*.45));s.hull=n>HULL.max-s.hull-.01?HULL.max:s.hull+n}

// Chantier
export function canFit(s,k,o){const O=PARTS[k].options[o],own=s.owned.includes(k+'.'+o);
  if(O.cost===null&&!own)return'inconnu';if(!own&&!s.adm?.free){const c=O.cost;if(O.needs&&!C.has(s,O.needs))return BUILDINGS[O.needs].name.toLowerCase()+' requise';if(s.ecus<(c.ecus||0))return'écus insuffisants';for(const g in GOODS)if(C.have(s,g)<(c[g]||0))return GOODS[g].name.toLowerCase()+' insuffisant'}
  if(k==='pont'){const used=own?0:Object.keys(GOODS).reduce((a,g)=>a+Math.max(0,(O.cost[g]||0)-(s.docked==='havre'?Math.floor(s.col.stock[g]||0):0)),0);if(cargoCount(s)-used>O.hold)return'cale trop pleine'}return null}
export function fit(s,k,o){if(canFit(s,k,o))return false;const id=k+'.'+o,O=PARTS[k].options[o];
  if(!s.owned.includes(id)){C.pay(s,O.cost);s.owned.push(id)}
  s.parts[k]=o;if(o==='cloche'&&!s.flags.dived)s.quest='plonger';if(o==='aiguille'&&s.quest!=='fin')s.quest='fracture';return true}

// Plongée : air limité ; la Ligue pille ensuite ce qui reste
export function dive(s,rooms){const air=rooms.reduce((a,r)=>a+DIVE.rooms[r].air,0);if(air>DIVE.air)return false;s.flags.dived=true;
  for(const r of rooms){const l=DIVE.rooms[r].loot;if(l==='tresor')s.ecus+=160;if(l==='journal')s.flags.journal=true;if(l==='aiguille'){s.flags.needle=true;s.owned.push('proue.aiguille')}}
  s.quest=s.flags.needle?'monter':'aiguille';return true}
export function buyNeedle(s){if(s.flags.needle||s.ecus<LEAGUE_NEEDLE_PRICE)return false;s.ecus-=LEAGUE_NEEDLE_PRICE;s.flags.needle=true;s.owned.push('proue.aiguille');s.quest='monter';return true}
export function invert(s){if(!part(s,'proue').invert||s.invert>0||s.invertCd>0)return false;s.invert=22;s.invertCd=9;return true}
// Voyage rapide : seulement vers un lieu déjà atteint, et hors du grain
export function canSkip(s){const m=s.mark;if(!m||wind(s).storm>.2)return false;for(const I of ISLES)if(I.port){const b=berth(I);if(Math.hypot(b.x-m.x,b.z-m.z)<60)return!!s.flags['v_'+I.id]||I.id==='havre'}return Math.hypot(SITES.epave.x-m.x,SITES.epave.z-m.z)<60&&!!s.flags.sounded}
// Joue réellement la traversée, sans l'afficher ; s'arrête au premier événement grave
export function skip(s,emit=()=>{}){const t0=s.t;let stop=null;s.mate=true;while(s.mate&&!stop&&s.t-t0<1200)step(s,.1,(k,v)=>{emit(k,v);if(k==='wreck'||k==='isle')stop=k});return{t:s.t-t0,stop,ok:!stop&&!s.mate}}
export function goal(s,q){const g=q.goal;if(!g)return null;if(g==='fracture')return{x:s.x,z:WORLD.fractureZ+60};if(SITES[g])return SITES[g];const b=berth(isle(g));return{x:b.x,z:b.z}}

// Sauvegarde versionnée
export function save(s){const o={...s,fog:rle(s.fog)};return JSON.stringify(o)}
export function load(txt){const o=JSON.parse(txt);if(!o||typeof o.v!=='number'||o.v>SAVE_VERSION)throw Error('Sauvegarde illisible ou plus récente que le jeu');
  const d=newGame(),s={...d,...o,cargo:{...d.cargo,...o.cargo},parts:{...d.parts,...o.parts},flags:{...o.flags},storm:{...d.storm,...o.storm}};s.fog=unrle(o.fog);s.owned=[...new Set([...d.owned,...(o.owned||[])])];const k0=d.col,k1=o.col;s.col=k1&&Array.isArray(k1.b)&&Array.isArray(k1.p)?{...k0,...k1,stock:{...k0.stock,...k1.stock},b:k1.b.filter(b=>BUILDINGS[b.t])}:k0;s.v=SAVE_VERSION;
  for(const k in PARTS)if(!PARTS[k].options[s.parts[k]])s.parts[k]=d.parts[k];
  for(const k of['x','z','h','ecus','hull','t'])if(!Number.isFinite(s[k]))throw Error('Sauvegarde abîmée');return s}
function rle(a){const o=[];for(let i=0;i<a.length;){const v=a[i]>>4;let n=1;while(i+n<a.length&&a[i+n]>>4===v)n++;o.push(v.toString(16)+n.toString(36));i+=n}return o.join('.')}
function unrle(t){const a=new Uint8Array(FOG*FOG);let i=0;for(const p of String(t).split('.')){const v=parseInt(p[0],16)*17,n=parseInt(p.slice(1),36);a.fill(v,i,i+n);i+=n}return a}
