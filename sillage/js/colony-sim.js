// Colonie : emplacement, production, habitants. Calcul pur, sans affichage.
import { ISLES, BUILDINGS, TRADES, NAMES, STAGES } from './data.js';
import { clamp, smooth, fbm, heightAt, berth } from './world.js';
export const HOME=ISLES.find(i=>i.id==='havre');
const B=()=>berth(HOME);
export const plaza=()=>{const b=B();return{x:HOME.x+b.ax*HOME.r*.45,z:HOME.z+b.az*HOME.r*.45}};
export const newColony=()=>({b:[],n:1,stock:{bois:12,lin:0,toile:0,vivres:14},grow:0,auto:true,p:[['Maëlle','pecherie'],['Tancrède','scierie'],['Oriane','lin'],['Corentin',null],['Solveig','voilerie'],['Bastian','guet']].map(([n,m])=>({n,m,post:0,xp:0}))});
export const forest=(x,z)=>{const h=heightAt(x,z);return h>4&&h<HOME.h*.85&&fbm(x/55,z/55,HOME.seed+60,2)>.4?1:0};
const ring=(x,z,r,f)=>{let n=0;for(let i=0;i<12;i++){const a=i*Math.PI/6;n+=f(x+Math.cos(a)*r,z+Math.sin(a)*r)}return n/12};
export const near=(c,t,x,z,r,skip)=>c.b.some(b=>b.t===t&&b.id!==skip&&Math.hypot(b.x-x,b.z-z)<r);
// Rendement d'un emplacement et raison d'un refus
export function site(c,t,x,z,skip){const D=BUILDINGS[t],h=heightAt(x,z),b=B(),no=why=>({ok:false,why,eff:0});
  if(Math.hypot(x-HOME.x,z-HOME.z)>HOME.r*1.4||h<1.4)return no('Il faut la terre ferme.');
  const sl=Math.max(...[[4,0],[-4,0],[0,4],[0,-4]].map(q=>Math.abs(heightAt(x+q[0],z+q[1])-h)));if(sl>(D.steep||2.1))return no('Terrain trop pentu.');
  const u=(x-b.sx)*-b.az+(z-b.sz)*b.ax,v=(x-b.sx)*b.ax+(z-b.sz)*b.az;if(Math.abs(u)<D.r+2.4&&v>-6)return no('Laissez libre l’accès au ponton.');
  const pz=plaza();if(Math.hypot(x-pz.x,z-pz.z)<D.r+5)return no('C’est la place du village.');
  for(const o of c.b)if(o.id!==skip&&Math.hypot(o.x-x,o.z-z)<BUILDINGS[o.t].r+D.r)return no('Trop près d’un autre bâtiment.');
  const shore=ring(x,z,15,(a,q)=>heightAt(a,q)<0?1:0);let eff=1,why='';
  if(D.shore&&!shore)return no('À placer au bord de l’eau.');
  if(t==='scierie'){eff=.25+1.05*(ring(x,z,16,forest)+ring(x,z,30,forest)+ring(x,z,44,forest))/3;why='Forêt autour'}
  if(t==='pecherie'){eff=clamp(.65+shore*1.1,0,1.3);why='Accès à l’eau'}
  if(t==='lin'){eff=clamp(.35+1.5*fbm(x/70,z/70,77,2)-.25*ring(x,z,12,forest)-Math.max(0,h-9)*.03,.2,1.25);why='Fertilité'}
  if(t==='voilerie'){eff=near(c,'lin',x,z,48)?1.25:.8;why=eff>1?'Champ de lin voisin':'Loin du lin'}
  if(t==='entrepot'){eff=clamp(1.25-Math.max(0,Math.hypot(x-b.sx,z-b.sz)-22)/90,.3,1.25);why='Proximité du ponton'}
  if(t==='guet'){eff=clamp((h-3)/24,.1,1.25);why='Altitude'}
  if(t==='maison'){eff=near(c,'scierie',x,z,32)?.6:1;why=eff<1?'Bruit de la scierie':'Quartier calme'}
  return{ok:true,eff,why}}
export const eff=(c,b)=>{const s=site(c,b.t,b.x,b.z,b.id);return s.ok?s.eff:.6};
export const workers=(c,b)=>c.p.filter(p=>p.post===b.id);
export const seats=b=>BUILDINGS[b.t].jobs?BUILDINGS[b.t].jobs+(b.l-1):0;
const skill=(p,t)=>(p.m===t?1.35:1)*(1+Math.min(p.xp/900,1)*.4);
export const power=(c,b)=>workers(c,b).reduce((a,p)=>a+skill(p,b.t),0);
export const has=(s,t)=>s.col.b.some(b=>b.t===t&&(!BUILDINGS[t].jobs||workers(s.col,b).length));
export const beds=c=>6+c.b.filter(b=>b.t==='maison').reduce((a,b)=>a+2+2*b.l,0);
export const cap=c=>20+c.b.filter(b=>b.t==='entrepot').reduce((a,b)=>a+Math.round(26*eff(c,b)*b.l),0);
export const watch=s=>{const b=s.col.b.filter(b=>b.t==='guet'&&workers(s.col,b).length).map(b=>eff(s.col,b)*(1+.3*(b.l-1)));return b.length?500+1500*Math.max(...b):0};
export const rate=(c,b)=>{const D=BUILDINGS[b.t];return D.make?D.rate*eff(c,b)*power(c,b)*(c.stock.vivres<=0&&b.t!=='pecherie'?.5:1):0}; // par minute
export const eat=c=>c.p.length*.11;
export const stage=c=>{const v=c.b.reduce((a,b)=>a+b.l,0)+c.p.length*.5;let i=0;while(i<STAGES.length-1&&v>=STAGES[i+1].at)i++;return i};
export function tick(s,dt,emit){const c=s.col,k=dt/60,m=cap(c),st=c.stock;
  for(const b of c.b){const D=BUILDINGS[b.t];if(D.jobs)for(const p of workers(c,b))p.xp+=dt;if(!D.make||st[D.make]>=m)continue;let q=rate(c,b)*k;if(D.from){q=Math.min(q,st[D.from]/D.need);st[D.from]-=q*D.need}st[D.make]=Math.min(m,st[D.make]+q)}
  st.vivres=Math.max(0,st.vivres-eat(c)*k);
  if(c.p.length<beds(c)&&st.vivres>5){const hs=c.b.filter(b=>b.t==='maison');c.grow+=dt*(hs.length?hs.reduce((a,b)=>a+eff(c,b),0)/hs.length:.6);if(c.grow>75){c.grow=0;emit('settler',settle(s))}}}
export function settle(s){const c=s.col;const used=new Set(c.p.map(p=>p.n)),n=NAMES.find(n=>!used.has(n))||'Voyageur '+c.p.length,T=Object.keys(TRADES),p={n,m:T[(c.p.length*5+c.n)%T.length],post:0,xp:0};c.p.push(p);if(c.auto)govern(c);return p}
// Le gouverneur : la pêche d'abord, puis un poste partout, puis les métiers à leur place
export function govern(c){for(const p of c.p)p.post=0;const J=c.b.filter(b=>BUILDINGS[b.t].jobs),pick=b=>{const f=c.p.filter(p=>!p.post);const p=f.find(p=>p.m===b.t)||f.find(p=>!J.some(j=>j.t===p.m&&!workers(c,j).length))||f[0];if(p)p.post=b.id};
  J.sort((a,b)=>(b.t==='pecherie')-(a.t==='pecherie'));for(let r=0;r<4;r++)for(const b of J)if(workers(c,b).length===r&&r<seats(b))pick(b)}
export function hire(c,b,d){c.auto=false;if(d>0){if(workers(c,b).length>=seats(b))return false;const p=c.p.find(p=>!p.post&&p.m===b.t)||c.p.find(p=>!p.post);if(!p)return false;p.post=b.id}else{const w=workers(c,b);if(!w.length)return false;w.sort((a,q)=>(a.m===b.t)-(q.m===b.t))[0].post=0}return true}
// Chantier : on puise au dépôt puis dans la cale
export const have=(s,g)=>(s.docked==='havre'?Math.floor(s.col.stock[g]||0):0)+(s.cargo[g]||0);
export const lack=(s,c)=>s.adm?.free?null:s.ecus<(c.ecus||0)?'écus insuffisants':Object.keys(c).find(g=>g!=='ecus'&&have(s,g)<c[g])?'matériaux insuffisants':null;
export function pay(s,c){if(s.adm?.free)return;s.ecus-=c.ecus||0;for(const g in c)if(g!=='ecus'){const a=s.docked==='havre'?Math.min(c[g],Math.floor(s.col.stock[g]||0)):0;if(a)s.col.stock[g]-=a;if(c[g]-a)s.cargo[g]-=c[g]-a}}
export const upCost=b=>{const c=BUILDINGS[b.t].cost,o={};for(const k in c)o[k]=Math.ceil(c[k]*1.5);o.toile=(o.toile||0)+1;return o};
export function build(s,t,x,z,a=0){if(!site(s.col,t,x,z).ok||lack(s,BUILDINGS[t].cost))return null;pay(s,BUILDINGS[t].cost);const b={id:s.col.n++,t,x,z,a,l:1};s.col.b.push(b);if(s.col.auto)govern(s.col);return b}
export function move(s,b,x,z,a){if(!site(s.col,b.t,x,z,b.id).ok)return false;Object.assign(b,{x,z,a});return true}
export function upgrade(s,b){if(b.l>1||lack(s,upCost(b)))return false;pay(s,upCost(b));b.l=2;if(s.col.auto)govern(s.col);return true}
export function raze(s,b){s.col.b=s.col.b.filter(q=>q!==b);for(const p of s.col.p)if(p.post===b.id)p.post=0;const c=BUILDINGS[b.t].cost;s.ecus+=Math.floor((c.ecus||0)/2);s.col.stock.bois=Math.min(cap(s.col),s.col.stock.bois+Math.floor((c.bois||0)/2));if(s.col.auto)govern(s.col)}
export function transfer(s,g,dir,hold){const used=Object.values(s.cargo).reduce((a,b)=>a+b,0);const n=dir>0?Math.min(Math.floor(s.col.stock[g]),hold-used):Math.min(s.cargo[g],Math.ceil(Math.max(0,cap(s.col)-s.col.stock[g])));if(n<=0)return 0;s.col.stock[g]-=dir*n;s.cargo[g]+=dir*n;return n}
