// Navire modulaire : coque, gréement, quille, pont et proue sont des sous-ensembles interchangeables.
import { T, U, M, Bag, box, cyl, rod, lathe, canvasTex } from './gfx.js';
import { clamp, lerp, smooth, rng } from './world.js';
const L=24, Z=t=>-L/2+t*L;
const beam=t=>t<.46?3.3*(1-Math.pow(1-t/.46,2.3)):3.3*(1-.3*Math.pow((t-.46)/.54,2.2));
const sheer=t=>2.1+1.9*Math.pow(1-t,3)+1.5*Math.pow(t,3.2), keel=t=>-1.9+3.4*Math.pow(clamp(1-t/.2),2.1)+1.5*Math.pow(clamp((t-.82)/.18),1.8);
function pt(t,u){const e=lerp(1.35,3.1,smooth(0,.42,t)),y=lerp(keel(t),sheer(t),Math.pow(u,1.12)),x=beam(t)*(1-Math.pow(1-u,e))*(1-.13*smooth(.7,1,u));return[x,y,Z(t)-(1-t)*(1-t)*1.6*u*u]}
const hullTex=(c1,c2)=>canvasTex(1024,512,(g,w,h)=>{const r=rng(4),Y=u=>h*(1-u);const col=u=>u<.40?[62,74,66]:u<.44?[214,203,176]:u<.70?c1:u<.735?[196,150,74]:u<.9?c2:[52,38,30];
  for(let i=0;i<30;i++){const u=i/30,b=col(u+.012);let x=-r()*150;while(x<w){const l=120+r()*170,k=.84+r()*.28;g.fillStyle=`rgb(${b.map(v=>Math.min(255,v*k)|0)})`;g.fillRect(x,Y(u+1/30),l,h/30+1);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,Y(u+1/30),1.5,h/30);x+=l}g.fillStyle='rgba(0,0,0,.34)';g.fillRect(0,Y(u),w,1.6)}
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${r()>.6?'255,245,220':'20,14,10'},${r()*.1})`;g.fillRect(r()*w,r()*h,8+r()*60,1)}
  for(let i=0;i<240;i++){g.fillStyle=`rgba(70,95,70,${r()*.25})`;const x=r()*w;g.fillRect(x,Y(.44),2+r()*5,-(-r()*36))}
  for(let i=0;i<9;i++){const x=w*(.3+i*.063),y=Y(.86);g.fillStyle='#c4964a';g.fillRect(x-1,y-1,24,36);g.fillStyle='#1b1512';g.fillRect(x+2,y+2,18,30);g.fillStyle='rgba(255,196,110,.32)';g.fillRect(x+4,y+5,14,11)}},{repeat:false});
function loft(n=44,m=22){const p=[],uv=[],ix=[];for(const sd of[1,-1]){const o=p.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n,u=j/m,[x,y,z]=pt(t,u);p.push(x*sd,y,z);uv.push(t,u)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=o+i*(m+1)+j,b=a+m+1;sd>0?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function strip(bag,mat,u,w,h,c,t0=0,t1=1,dy=0){const n=40;for(const sd of[1,-1])for(let i=0;i<n;i++){const a=pt(lerp(t0,t1,i/n),u),b=pt(lerp(t0,t1,(i+1)/n),u),dx=b[0]-a[0],dyy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dyy,dz);bag.add(mat,box(w,h,l+.04),{p:[(a[0]+b[0])/2*sd,(a[1]+b[1])/2+dy,(a[2]+b[2])/2],r:[-Math.asin(dyy/l),Math.atan2(dx*sd,dz),0],c})}}
function deckGeo(t0,t1,yf,inset){const n=24,p=[],ix=[];for(let i=0;i<=n;i++){const t=lerp(t0,t1,i/n),b=pt(t,.8),x=Math.max(0,b[0]-inset),y=yf(t);p.push(-x,y,b[2],0,y+.12,b[2],x,y,b[2])}for(let i=0;i<n;i++){const a=i*3;ix.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const mainY=t=>sheer(t)-1.0, poopT=.71, poopY=t=>sheer(t)+.35;

const sailTex=mark=>canvasTex(512,512,(g,w,h)=>{const r=rng(12);g.fillStyle='#efe3c8';g.fillRect(0,0,w,h);for(let i=0;i<12;i++){const x=i*w/12;g.fillStyle=`rgba(${i%2?'150,120,80':'255,250,235'},.10)`;g.fillRect(x,0,w/12,h);g.fillStyle='rgba(110,82,50,.42)';g.fillRect(x,0,1.6,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+2,0,1.2,h)}
  for(const y of[.3,.5]){g.fillStyle='rgba(120,90,55,.35)';g.fillRect(0,h*y,w,3);for(let i=0;i<24;i++)g.fillRect(i*w/24+8,h*y-7,2,17)}
  for(let i=0;i<150;i++){g.fillStyle=`rgba(105,80,50,${r()*.05})`;g.beginPath();g.ellipse(r()*w,r()*h,20+r()*70,10+r()*50,r()*3,0,7);g.fill()}g.strokeStyle='rgba(110,80,45,.7)';g.lineWidth=9;g.strokeRect(3,3,w-6,h-6);
  if(mark){g.translate(w/2,h*.55);g.strokeStyle='#b8432c';g.lineCap='round';g.lineWidth=17;g.beginPath();g.arc(0,-30,92,Math.PI*1.02,Math.PI*1.98);g.stroke();for(let k=0;k<3;k++){g.beginPath();for(let x=-125+k*22;x<=125-k*22;x+=4){const y=k*34+Math.sin(x*.05+k*1.1)*11-10;x===-125+k*22?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}g.fillStyle='#b8432c';g.beginPath();g.arc(0,-62,17,0,7);g.fill()}},{repeat:false});
let ST;const sailMat=()=>ST??=[sailTex(true),sailTex(false)].map(map=>{const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.95,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.24});return m});
// Voile carrée : grille bombée ; le creux est pilotable (fill), la hauteur aussi (ris)
function squareSail(w,h,mark){const n=14,g=new T.PlaneGeometry(w,h,n,n);g.translate(0,-h/2,0);const m=new T.Mesh(g,sailMat()[mark?0:1]);m.castShadow=m.receiveShadow=true;const P=g.attributes.position,B=P.array.slice();let last='';
  m.userData.set=(fill,drop,t)=>{const fl=Math.round((fill+Math.sin(t*2.1+w)*.03)*60)/60,key=fl+'|'+drop.toFixed(2);if(key===last)return;last=key;for(let i=0;i<P.count;i++){const x=B[i*3],y=B[i*3+1],u=x/w+.5,v=-y/h;const c=Math.sin(Math.PI*u)*Math.pow(Math.sin(Math.PI*clamp(v*.86+.07)),.8);P.setXYZ(i,x*(.84+.16*v)*(1-.05*Math.abs(fl)*Math.sin(Math.PI*v)),y*drop+(v>.98?.07*h*Math.sin(Math.PI*u)*drop:0),-c*fl*w*.36*Math.min(1,drop+.15))}P.needsUpdate=true;g.computeVertexNormals()};m.userData.set(.6,1,0);return m}
// Voile triangulaire entre trois points ; creux latéral
function triSail(a,b,c,depth){const n=12,p=[],uv=[],ix=[],A=new T.Vector3(...a),B=new T.Vector3(...b),C=new T.Vector3(...c),v=new T.Vector3();const row=[];for(let i=0;i<=n;i++){row.push(p.length/3);for(let j=0;j<=i;j++){const s=i/n,q=i?j/i:0;v.copy(A).multiplyScalar(1-s).addScaledVector(B,s*(1-q)).addScaledVector(C,s*q);p.push(v.x,v.y,v.z);uv.push(.1+.8*q,1-s)}}
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){const x=row[i]+j,y=row[i+1]+j;ix.push(x,y,y+1);if(j<i)ix.push(x,y+1,x+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,sailMat()[1]);m.castShadow=m.receiveShadow=true;const P=g.attributes.position,O=P.array.slice();let last=9;m.userData.set=(f,drop,t)=>{f=Math.round((f+Math.sin(t*2.4)*.03)*60)/60;m.visible=drop>.2;if(f===last)return;last=f;let k=0;for(let i=0;i<=n;i++)for(let j=0;j<=i;j++,k++){const s=i/n,q=i?j/i:0;P.setX(k,O[k*3]+f*depth*Math.sin(Math.PI*Math.pow(s,.8))*Math.sin(Math.PI*clamp(q*.8+.1)))}P.needsUpdate=true;g.computeVertexNormals()};m.userData.set(.6,1,0);return m}

export function crew(bag,x,y,z,a,c,hat){const q={r:[0,a,0]};bag.add('plain',cyl(.13,.17,.62,7),{p:[x,y+.31,z],c:0x4a3b30,...q}).add('plain',lathe([[.02,0],[.24,.02],[.27,.3],[.22,.58],[.08,.68]],9),{p:[x,y+.58,z],c,...q}).add('plain',new T.SphereGeometry(.155,9,7),{p:[x,y+1.4,z],c:0xc58e6a}).add('plain',lathe([[.27,0],[.26,.04],[.16,.06],[.14,.2],[.02,.24]],10),{p:[x,y+1.47,z],c:hat});for(const s of[-1,1])rod(bag,'plain',[x+s*.24*Math.cos(a),y+1.14,z-s*.24*Math.sin(a)],[x+s*.3*Math.cos(a)-Math.sin(a)*.3,y+.78,z-s*.3*Math.sin(a)-Math.cos(a)*.3],.07,.06,{c})}

export function buildShip(parts,{cargo=0,wreck=false}={}){
  const root=new T.Group(),b=new Bag(),sails=[],spin=[];
  const hm=new T.MeshStandardMaterial({map:hullTex(wreck?[58,66,58]:[36,84,92],wreck?[70,62,48]:[120,82,52]),roughness:.7,side:T.DoubleSide}),hull=new T.Mesh(loft(),hm);hull.castShadow=hull.receiveShadow=true;root.add(hull);
  // tableau arrière
  {const s=new T.Shape(),n=16,q=[];for(let j=0;j<=n;j++){const[x,y]=pt(1,j/n);q.push([x,y])}s.moveTo(-q[0][0],q[0][1]);for(const[x,y]of q)s.lineTo(x,y);const top=sheer(1)+1.35;s.lineTo(q[n][0]*.92,top);s.quadraticCurveTo(0,top+.7,-q[n][0]*.92,top);for(const[x,y]of q.reverse())s.lineTo(-x,y);b.add('plaster',new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),{p:[0,0,Z(1)-.05],c:wreck?0x4a5a50:0x2f7d88});
    b.add('bronze',box(4.5,.12,.12),{p:[0,2.15,Z(1)+.16],c:0xc79a4e}).add('bronze',box(4.5,.12,.12),{p:[0,3.75,Z(1)+.16],c:0xc79a4e});for(let i=0;i<4;i++){const x=(i-1.5)*1.02;b.add('dark',box(.82,1.2,.1),{p:[x,2.95,Z(1)+.15],c:0xd8b070}).add('glow',box(.64,1.0,.06),{p:[x,2.95,Z(1)+.2],c:wreck?0x0d2a2a:0xffb75e}).add('dark',box(.05,1,.1),{p:[x,2.95,Z(1)+.22],c:0xffffff}).add('dark',box(.64,.05,.1),{p:[x,3,Z(1)+.22],c:0xffffff})}
    for(const x of[-1.7,0,1.7]){rod(b,'iron',[x,4.6,Z(1)+.1],[x,5.25,Z(1)+.42],.04,.04,{c:0x3a332c});b.add('glow',cyl(.13,.17,.36,6),{p:[x,5.35,Z(1)+.5],c:wreck?0x102020:0xffc873}).add('bronze',new T.ConeGeometry(.23,.22,6),{p:[x,5.63,Z(1)+.5],c:0xb98a44})}}
  strip(b,'dark',1,.34,.13,0xf0d2a4,0,1,.05);strip(b,'dark',.72,.13,.2,0xd9a75c,.03,.995);strip(b,'dark',.9,.1,.12,0xffffff,.03,.995);
  // étrave, gouvernail, quille
  for(let i=0;i<10;i++){const a=pt(0,i/10),c=pt(0,(i+1)/10);rod(b,'dark',[0,a[1],a[2]-.02],[0,c[1]+.05,c[2]-.02],.2,.17,{c:0xd0a070,n:8})}
  b.add('dark',box(.16,3.1,1.1),{p:[0,.1,Z(1)+.55],c:0xb08050});
  // ponts
  b.add('deck',deckGeo(.03,poopT+.01,mainY,.12),{uv:.22}).add('deck',deckGeo(poopT,1,poopY,.1),{uv:.22});
  {const t=poopT,z=pt(t,.8)[2],w=pt(t,.85)[0]*2,y0=mainY(t),y1=poopY(t),h=y1-y0;b.add('wood',box(w,h,.14),{p:[0,(y0+y1)/2,z],c:0xe8c8a0});b.add('dark',box(.95,h*.86,.1),{p:[0,y0+h*.43,z-.1],c:0xc08858});for(const x of[-1.55,1.55])b.add('dark',box(.74,.7,.08),{p:[x,y0+h*.6,z-.09],c:0xffffff}).add('glow',box(.58,.54,.06),{p:[x,y0+h*.6,z-.13],c:wreck?0x0d2020:0xffb75e});
    for(let i=0;i<4;i++)b.add('deck',box(.9,.1,.32),{p:[-1.95,y0+.22+i*h/4.4,z-1.25+i*.33],c:0xe0c090});rod(b,'dark',[-w/2+.1,y1+.95,z],[w/2-.1,y1+.95,z],.07,.07,{c:0xe8b878});for(let i=0;i<=10;i++){const x=lerp(-w/2+.15,w/2-.15,i/10);b.add('wood',lathe([[.05,0],[.08,.15],[.04,.5],[.06,.9]],6),{p:[x,y1,z],c:0xf0d0a0})}}
  for(const sd of[1,-1])for(let i=0;i<=9;i++){const t=lerp(poopT,.99,i/9),q=pt(t,1);b.add('wood',lathe([[.05,0],[.08,.2],[.04,.6],[.06,1.1]],6),{p:[q[0]*sd,q[1],q[2]],c:0xf0d0a0});if(i<9){const c=pt(lerp(poopT,.99,(i+1)/9),1);rod(b,'dark',[q[0]*sd,q[1]+1.12,q[2]],[c[0]*sd,c[1]+1.12,c[2]],.08,.08,{c:0xe8b878})}}
  // barre, cabillots, écoutille, tonneaux
  {const y=poopY(.86),z=Z(.855);b.add('dark',box(.3,1,.5),{p:[0,y+.5,z],c:0xffffff}).add('bronze',new T.TorusGeometry(.56,.05,6,18),{p:[0,y+1.15,z-.32],c:0xc79a4e});for(let i=0;i<4;i++)b.add('wood',box(.055,1.5,.055),{p:[0,y+1.15,z-.32],r:[0,0,i*Math.PI/4],c:0xffffff})}
  const hy=mainY(.56);if(parts.pont!=='cloche'){b.add('dark',box(2.3,.34,3),{p:[0,hy+.28,Z(.6)],c:0xe8c090});for(let i=-4;i<5;i++)b.add('wood',box(.09,.08,2.7),{p:[i*.24,hy+.48,Z(.6)],c:0xd0a878});rod(b,'dark',[0,hy+6.2,Z(.51)],[0,hy+4.4,Z(.69)],.12,.09,{c:0xffffff});rod(b,'iron',[0,hy+4.4,Z(.69)],[0,hy+2,Z(.69)],.025,.025,{c:0x2c2620})}
  const barrel=(x,y,z,k=1)=>{b.add('wood',lathe([[.001,0],[.27,0],[.35,.4],[.27,.85],[.001,.85]],10),{p:[x,y,z],s:k,c:0xd8a870});for(const h of[.16,.66])b.add('iron',cyl(.325,.325,.06,10),{p:[x,y+h*k,z],s:k,c:0x3c3632})};
  const nC=Math.min(cargo,12);for(let i=0;i<nC;i++){const t=.2+(i%6>>1)*.075+(i>5?.3:0),sd=i%2?1:-1,w=beam(t)*.62;b.add('wood',box(.95,.85,1.1),{p:[sd*w,mainY(t)+.5,Z(t)],r:[0,i*.17,0],c:i%3?0xf0c890:0xd0a070});b.add('iron',box(.98,.07,1.13),{p:[sd*w,mainY(t)+.72,Z(t)],r:[0,i*.17,0],c:0x4a4038})}
  if(!wreck){barrel(-1.6,mainY(.66),Z(.665));barrel(-1.0,mainY(.66),Z(.67),.9);barrel(1.9,mainY(.5),Z(.5));crew(b,0,poopY(.88),Z(.892),0,0x2d5a66,0x1d2a30);crew(b,1.3,mainY(.4),Z(.41),.8,0xa8492f,0x6a4a30);crew(b,-1.2,mainY(.16),Z(.17),.2,0xd9cba8,0x8a3a28)}
  // mâture
  const lat=parts.greement==='latin',masts=[{z:Z(.27),h:14.2,w:6.6},{z:Z(.51),h:18,w:8.2}];
  const by=sheer(0)+.2,bz=Z(0)-1.3,tip=[0,by+2.6,bz-6];rod(b,'wood',[0,by-.5,bz+2.4],tip,.24,.1,{c:0xe0b080,n:8});
  const rig=[];const line=(a,c)=>rig.push(...a,...c);const sailsUp=!wreck;
  masts.forEach((m,k)=>{const y0=mainY((m.z+L/2)/L),H=y0+m.h;if(wreck){rod(b,'wood',[0,y0,m.z],[k?1.6:-.5,y0+(k?5:3.2),m.z+1],.27,.2,{c:0x8a9080,n:9});return}
    rod(b,'wood',[0,y0-.3,m.z],[0,H,m.z],.29,.11,{c:0xe8bc88,n:10});for(let i=1;i<5;i++)b.add('iron',cyl(.29-i*.028,.29-i*.028,.12,10),{p:[0,y0+i*2.6,m.z],c:0x3a322b});
    b.add('wood',cyl(.85,.6,.28,12),{p:[0,y0+m.h*.62,m.z],c:0xc89060});b.add('bronze',new T.SphereGeometry(.17,8,6),{p:[0,H,m.z],c:0xd0a050});
    const t=clamp((m.z+L/2)/L);for(const sd of[1,-1]){const q=pt(t,1),top=[0,y0+m.h*.63,m.z];for(let i=0;i<4;i++)line([q[0]*sd*1.03,q[1]+.05,m.z+.2+i*.62],top);for(let i=1;i<13;i++){const u=i/14,x=lerp(q[0]*sd*1.03,0,u),y=lerp(q[1],top[1],u);line([x,y,lerp(m.z+.2,m.z,u)],[x,y,lerp(m.z+2.06,m.z,u)])}b.add('dark',box(.3,.12,2.5),{p:[q[0]*sd*1.03,q[1]-.12,m.z+1.1],c:0xffffff})}
    line([0,H-.3,m.z],k?[0,y0+9,masts[0].z]:tip);line([0,H-.5,m.z],[0,mainY(.5)+.5,m.z+9]);
    if(sailsUp){const G=new T.Group();G.position.set(0,0,m.z);const y=new Bag();
      if(!lat){const lo=y0+m.h*.575,hi=y0+m.h*.93;for(const[yy,w]of[[lo,m.w],[hi,m.w*.7]]){y.add('wood',cyl(.075,.13,w/2+.25,7),{p:[w/4,yy,-.36],r:[0,0,-Math.PI/2],c:0xd8a870}).add('wood',cyl(.075,.13,w/2+.25,7),{p:[-w/4,yy,-.36],r:[0,0,Math.PI/2],c:0xd8a870})}
        const s1=squareSail(m.w,m.h*.43,k===1);s1.position.set(0,lo-.08,-.5);const s2=squareSail(m.w*.72,m.h*.31,false);s2.position.set(0,hi-.08,-.5);s2.userData.top=true;G.add(s1,s2);sails.push(s1,s2)}
      else{const s=m.h/18,A=[0,y0+2.3*s,-6.6*s],B=[0,y0+m.h*1.08,6.0*s];rod(y,'wood',A,B,.15,.07,{c:0xd8a870,n:7});const q=triSail(B,[0,y0+2.5*s,-6.1*s],[0,y0+1.9,7.4*s],2.3*s);q.position.x=.18;G.add(q);sails.push(q)}
      G.add(y.build());root.add(G);spin.push(G)}});
  if(!wreck){const f=masts[0],q=triSail([0,mainY(.27)+f.h*.74,f.z-.7],[tip[0],tip[1]+.1,tip[2]+1.5],[0,sheer(.1)+1.9,f.z-2.6],1.5);root.add(q);q.userData.jib=true;sails.push(q)}
  if(rig.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(rig,3));root.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x2a2018,transparent:true,opacity:.75})))}
  // quille / dérives
  if(parts.quille==='plate'){const p=new T.Shape();p.moveTo(-.55,0);p.quadraticCurveTo(-1.5,-2.8,-.6,-4);p.quadraticCurveTo(.3,-4.5,1.1,-3.7);p.quadraticCurveTo(1.35,-1.6,.55,0);for(const sd of[1,-1]){const q=pt(.52,.86);b.add('dark',new T.ExtrudeGeometry(p,{depth:.17,bevelEnabled:false}),{p:[sd*(q[0]+.2)-.08,q[1]+.25,q[2]],r:[0,Math.PI/2,0],c:0xf0b878});b.add('bronze',cyl(.26,.26,.42,10),{p:[sd*(q[0]+.24),q[1],q[2]],r:[0,0,Math.PI/2],c:0xc79a4e});for(const h of[-1.3,-2.6])b.add('iron',box(.26,.12,2.05),{p:[sd*(q[0]+.24),q[1]+h,q[2]-.15],c:0x37302a})}}
  else b.add('dark',box(.36,1.5,16.5),{p:[0,-2.4,1.6],c:0x6a7a6a}).add('dark',box(.36,1.1,2.4),{p:[0,-2.25,-7],r:[-.42,0,0],c:0x6a7a6a});
  // cloche de plongée et bossoir
  if(parts.pont==='cloche'){const z=Z(.62),y=hy+.15;b.add('dark',cyl(1.35,1.45,.34,14),{p:[.1,y+.15,z],c:0xe0b080});b.add('bronze',bellGeo(),{p:[.1,y+.45,z],c:0xb98444,c2:0xe2b468});for(const yy of[.7,1.55])b.add('bronze',new T.TorusGeometry(yy<1?1.03:.95,.06,6,20),{p:[.1,y+yy,z],r:[Math.PI/2,0,0],c:0x8a5c2a});for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;b.add('bronze',new T.TorusGeometry(.24,.06,6,14),{p:[.1+Math.sin(a)*.98,y+1.5,z+Math.cos(a)*.98],r:[0,a,0],c:0xe8c07a}).add('glow',new T.CircleGeometry(.2,12),{p:[.1+Math.sin(a)*1,y+1.5,z+Math.cos(a)*1],r:[0,a,0],c:0x9fe6e0})}
    const top=[1.2,y+5.4,z-.2];rod(b,'dark',[2.35,hy-.2,z-1.4],top,.17,.12,{c:0xf0c088,n:8});rod(b,'dark',[2.35,hy-.2,z+1.4],top,.17,.12,{c:0xf0c088,n:8});rod(b,'dark',top,[-.3,y+5.1,z-.1],.14,.1,{c:0xf0c088,n:8});rod(b,'iron',[.1,y+5.1,z],[.1,y+2.5,z],.04,.04,{c:0x2a241f});b.add('wood',cyl(.36,.36,1.1,12),{p:[2,hy+.75,z],r:[Math.PI/2,0,0],c:0xb88850}).add('iron',cyl(.5,.5,.09,12),{p:[2,hy+.75,z-.58],r:[Math.PI/2,0,0],c:0x4a4038}).add('iron',cyl(.5,.5,.09,12),{p:[2,hy+.75,z+.58],r:[Math.PI/2,0,0],c:0x4a4038})}
  const out=b.build();root.add(out);
  let crystal=null;if(parts.proue==='aiguille'){const g=new T.Group(),c=new T.Mesh(new T.OctahedronGeometry(.62,0),M.crystal);c.scale.set(.6,2,.6);g.add(c);const r=new Bag();r.add('bronze',new T.TorusGeometry(.75,.07,8,24),{c:0xc79a4e}).add('bronze',new T.TorusGeometry(.95,.05,8,24),{r:[Math.PI/2,0,0],c:0xc79a4e});g.add(r.build());g.position.set(0,by+3.1,bz-3.6);const l=new T.PointLight(0x4fd8ff,14,22,1.6);g.add(l);root.add(g);crystal=g}
  // pavillon
  let flag=null;if(!wreck){const g=new T.PlaneGeometry(2.6,1.15,14,4);g.translate(1.3,0,0);const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9,map:canvasTex(128,64,(c,w,h)=>{c.fillStyle='#b8432c';c.fillRect(0,0,w,h);c.strokeStyle='#f3e6c8';c.lineWidth=5;for(let k=0;k<2;k++){c.beginPath();for(let x=18;x<112;x+=3)c.lineTo(x,30+k*13+Math.sin(x*.12+k)*5);c.stroke()}},{repeat:false})});flag=new T.Mesh(g,m);flag.position.set(0,mainY(.51)+18.7,masts[1].z);flag.userData.b=g.attributes.position.array.slice();rod(b,'wood',[0,0,0],[0,0,0.01],.01);root.add(flag)}
  let trim=0,drop=0,fill=0;
  root.userData={L,update(dt,t,{sail=0,rel=Math.PI,force=10,h=0,to=0}={}){
    // rel : 0 vent debout ; signe = bord. On oriente la voilure comme le ferait l'équipage.
    const a=Math.abs(rel),sg=Math.sign(rel)||1,want=lat?-sg*lerp(.12,1.25,smooth(.6,2.9,a)):sg*lerp(.95,0,smooth(1.0,3.0,a));trim+=(want-trim)*Math.min(1,dt*1.6);drop+=([.12,.62,1][sail]-drop)*Math.min(1,dt*1.8);
    const luff=smooth(.95,.45,a),f=lerp(clamp(.35+force*.05,0,1.1),-.12+Math.sin(t*9)*.12,luff);fill+=(f-fill)*Math.min(1,dt*4);for(const g of spin)g.rotation.y=trim;
    for(const s of sails){const jb=s.userData.jib;const side=lat||jb?sg:1;s.userData.set(fill*side,s.userData.top&&sail===1?Math.min(drop,.3):jb||lat?(drop>.3?1:0):drop,t+(s.id%5))}
    if(flag){flag.rotation.y=Math.PI/2-(to-h);const P=flag.geometry.attributes.position,B=flag.userData.b;for(let i=0;i<P.count;i++){const x=B[i*3];P.setZ(i,Math.sin(x*3.2-t*7)*.13*x);P.setY(i,B[i*3+1]+Math.sin(x*2-t*5)*.05*x)}P.needsUpdate=true}
    if(crystal){crystal.children[0].rotation.y=t*.7;crystal.children[1].rotation.set(t*.4,t*.6,0)}}};
  return root}
export const bellGeo=()=>lathe([[1.08,0],[1.14,.06],[1.04,.2],[1.0,1.0],[.86,1.6],[.5,1.95],[.18,2.05],[.12,2.3],[.001,2.32]],20);
