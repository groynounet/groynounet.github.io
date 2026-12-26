// Génération du monde : relief, fonds, courants. Pur calcul, partagé par la physique, la carte et le rendu.
import { WORLD, ISLES, SHOALS, CURRENTS } from './data.js';
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export const wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);return (a<0?a+2*Math.PI:a)-Math.PI};
export function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(hash(X,Y,s),hash(X+1,Y,s),u),lerp(hash(X,Y+1,s),hash(X+1,Y+1,s),u),v)}
export function fbm(x,y,s=0,o=4){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*noise(x,y,s+i);n+=a;a*=.5;x=x*2.03+7.1;y=y*2.03+3.7}return t/n}

const dirv=a=>[Math.sin(a),-Math.cos(a)];
export function isleHeight(I,x,z){
  const dx=x-I.x,dz=z-I.z,d=Math.hypot(dx,dz),r=I.r; if(d>r*2.3)return -40;
  const n=fbm(x/90,z/90,I.seed,4);
  if(I.kind==='atoll'){
    const e=d/(r*(.86+.3*n)); let h=-2.35+.7*(n-.5);
    if(e>1)h-=(e-1)*r*.55;
    h+=6.4*Math.exp(-(((e-.8)/.12)**2))*smooth(.5,.66,noise(x/48,z/48,I.seed+9));
    return h;
  }
  let R=r*(.68+.62*n), s=1-d/R;
  if(I.dock!==undefined){const[ax,az]=dirv(I.dock),bx=dx-ax*r*1.02,bz=dz-az*r*1.02;s-=.42*Math.exp(-(bx*bx+bz*bz)/(r*r*.12))}
  if(s<0)return Math.max(s*R*.17,-40);
  const rid=1-Math.abs(2*fbm(x/62,z/62,I.seed+20,4)-1), det=fbm(x/16,z/16,I.seed+30,3)-.5;
  let h;
  if(I.kind==='volcan'){const c=1-d/(r*.9);h=2.2*smooth(0,.05,s)+I.h*Math.pow(clamp(s),1.55)*(.8+.45*rid);const cr=22+6*det;if(d<cr*1.9)h=Math.min(h,I.h*.62+Math.max(0,(d-cr)*1.4)-Math.max(0,(cr-d)*.9))}
  else if(I.kind==='ruines'){const m=smooth(.13,.24,s+det*.1)*.55+smooth(.36,.46,s+det*.12)*.45;h=2.4*smooth(0,.09,s)+I.h*m*(.72+.35*rid)}
  else h=2.6*smooth(0,.12,s)+I.h*Math.pow(smooth(.1,.95,s),1.05)*(.35+1.05*rid);
  h+=det*smooth(1.5,9,h)*7;
  if(I.dock!==undefined){const[ax,az]=dirv(I.dock),t=Math.hypot(dx-ax*r*.4,dz-az*r*.4);if(h>.6)h=lerp(h,3.2+det*1.2+Math.max(0,t-45)*.05,smooth(105,55,t))}
  return h;
}
export function heightAt(x,z){
  let h=-31+6*noise(x/170,z/170,5);
  for(const I of ISLES)h=Math.max(h,isleHeight(I,x,z));
  for(const S of SHOALS){const d=Math.hypot(x-S.x,z-S.z)/S.r;if(d<3)h=Math.max(h,S.top+1.1*(noise(x/14,z/14,8)-.5)-Math.pow(Math.max(0,d-.35),1.5)*11)}
  return h;
}
function segCurrent(C,x,z){let best=1e9,vx=0,vz=0;for(let i=0;i<C.pts.length-1;i++){const[a,b]=C.pts[i],[c,e]=C.pts[i+1],ux=c-a,uz=e-b,L=ux*ux+uz*uz,t=clamp(((x-a)*ux+(z-b)*uz)/L),d=Math.hypot(x-a-ux*t,z-b-uz*t);if(d<best){best=d;const l=Math.sqrt(L);vx=ux/l;vz=uz/l}}
  const f=C.force*smooth(C.width,C.width*.35,best);return[vx*f,vz*f]}
export function currentAt(x,z){
  let X=0,Z=0;for(const C of CURRENTS){const[a,b]=segCurrent(C,x,z);X+=a;Z+=b}
  Z+=34*smooth(WORLD.repelFrom,WORLD.fractureZ+60,z);
  return[X,Z];
}
export const GRID=1024;
let H=null;
export function buildGrid(){ if(H)return H; H=new Float32Array(GRID*GRID);const k=2*WORLD.half/GRID;
  for(let j=0;j<GRID;j++)for(let i=0;i<GRID;i++)H[j*GRID+i]=heightAt((i+.5)*k-WORLD.half,(j+.5)*k-WORLD.half);return H}
export function ground(x,z){ buildGrid();const k=GRID/(2*WORLD.half);let u=clamp((x+WORLD.half)*k-.5,0,GRID-1.001),v=clamp((z+WORLD.half)*k-.5,0,GRID-1.001);
  const i=u|0,j=v|0,p=j*GRID+i;u-=i;v-=j;return lerp(lerp(H[p],H[p+1],u),lerp(H[p+GRID],H[p+GRID+1],u),v)}
// Route : A* sur une grille grossière, qui tient compte du tirant d'eau et d'une zone à éviter
const RN=100,RK=RN/(2*WORLD.half);let RD=null;
export function route(x,z,tx,tz,need,avoid){
  if(!RD){RD=new Float32Array(RN*RN);for(let j=0;j<RN;j++)for(let i=0;i<RN;i++){let m=99;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)m=Math.min(m,-ground((i+.5+a*.5)/RK-WORLD.half,(j+.5+b*.5)/RK-WORLD.half));RD[j*RN+i]=m}}
  const cell=(x,z)=>clamp((z+WORLD.half)*RK|0,0,RN-1)*RN+clamp((x+WORLD.half)*RK|0,0,RN-1),A=cell(x,z),B=cell(tx,tz),bi=B%RN,bj=B/RN|0;
  const G=new Float32Array(RN*RN).fill(1e9),F=new Int32Array(RN*RN).fill(-1),done=new Uint8Array(RN*RN),buckets=[];G[A]=0;
  const push=(n,f)=>{f=f*2|0;(buckets[f]??=[]).push(n)};push(A,0);
  for(let b=0;b<buckets.length;b++)while(buckets[b]?.length){const n=buckets[b].pop();if(done[n])continue;done[n]=1;if(n===B){b=1e9;break}const i=n%RN,j=n/RN|0;
    for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){if(!p&&!q)continue;const u=i+p,v=j+q;if(u<2||v<2||u>RN-3||v>RN-3)continue;const m=v*RN+u,d=RD[m];
      let c=Math.hypot(p,q)*(d<need&&m!==B?40:d<need+4?1.8:1);if(avoid&&Math.hypot((u+.5)/RK-WORLD.half-avoid.x,(v+.5)/RK-WORLD.half-avoid.z)<avoid.r)c*=2.5;
      const g=G[n]+c;if(g<G[m]){G[m]=g;F[m]=n;push(m,Math.max(b/2,g+Math.hypot(u-bi,v-bj)))}}}
  const path=[[tx,tz]];for(let n=F[B];n>=0&&n!==A;n=F[n])path.push([(n%RN+.5)/RK-WORLD.half,((n/RN|0)+.5)/RK-WORLD.half]);return path.reverse()}
// Quai d'un port : début et bout du ponton, poste d'amarrage
export function berth(I){ if(I._b)return I._b;const[ax,az]=dirv(I.dock);let a=I.r*.4,b;while(heightAt(I.x+ax*a,I.z+az*a)>1.1&&a<I.r*2)a+=1;b=a;while(heightAt(I.x+ax*b,I.z+az*b)>-6&&b<I.r*2.2)b+=1;
  const rx=-az,rz=ax,off=7.5;return I._b={ax,az,ang:I.dock,sx:I.x+ax*(a-5),sz:I.z+az*(a-5),ex:I.x+ax*(b+6),ez:I.z+az*(b+6),x:I.x+ax*(b-1)+rx*off,z:I.z+az*(b-1)+rz*off,len:b-a+11}}

export const WAVES=[[.3,64,.6],[1.1,39,.36],[-.5,24,.21],[2,14,.1],[.8,8.5,.055]].map(([a,L,A])=>({dx:Math.sin(a),dz:-Math.cos(a),k:2*Math.PI/L,w:Math.sqrt(9.81*2*Math.PI/L)*.8,a:A}));
export function waveY(x,z,t,sea){const d=clamp(-ground(x,z)/7,.12,1);let y=0;for(const w of WAVES)y+=w.a*Math.sin((x*w.dx+z*w.dz)*w.k-t*w.w);return y*sea*d}
