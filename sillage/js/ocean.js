// Océan, ciel, Fracture et particules de vent.
import { T, U, noiseTex, SKY, skyU } from './gfx.js';
import { WORLD } from './data.js';
import { WAVES, GRID, buildGrid, currentAt, waveY, ground } from './world.js';
const f=n=>n.toFixed(5);
export function buildOcean(scene){
  const H=buildGrid(),N=GRID,d=new Uint16Array(N*N*4),hf=T.DataUtils.toHalfFloat,C=128,cx=new Float32Array(C*C*2);
  for(let j=0;j<C;j++)for(let i=0;i<C;i++){const c=currentAt((i+.5)/C*2*WORLD.half-WORLD.half,(j+.5)/C*2*WORLD.half-WORLD.half);cx[(j*C+i)*2]=c[0];cx[(j*C+i)*2+1]=c[1]}
  const r=N/C;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const p=(j*N+i)*4,q=((j/r|0)*C+(i/r|0))*2;d[p]=hf(H[j*N+i]);d[p+1]=hf(cx[q]);d[p+2]=hf(cx[q+1]);d[p+3]=0}
  const map=new T.DataTexture(d,N,N,T.RGBAFormat,T.HalfFloatType);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const WC=256,wc=document.createElement('canvas');wc.width=wc.height=WC;const wake=new T.CanvasTexture(wc);wake.generateMipmaps=false;wake.minFilter=T.LinearFilter;wake.flipY=false;
  const uni={...skyU(),uT:U.time,uSea:U.sea,uDeep:U.deep,uShal:U.shal,uNight:U.night,uStorm:U.storm,uFog:U.fog,uMap:{value:map},uNoise:{value:noiseTex},uWake:{value:wake},uWakeC:{value:new T.Vector2()},uInv:{value:0},uShip:{value:new T.Vector2()}};
  // disque : anneaux serrés près du navire, larges au loin
  const R=190,S=176,pos=new Float32Array((R*S+1)*3),idx=[];for(let i=0;i<R;i++){const t=i/(R-1),rad=1+t*70+Math.pow(t,5.5)*5200;for(let j=0;j<S;j++){const a=(j+(i%2)*.5)/S*Math.PI*2,p=(i*S+j+1)*3;pos[p]=Math.cos(a)*rad;pos[p+2]=Math.sin(a)*rad}}
  for(let j=0;j<S;j++)idx.push(0,1+(j+1)%S,1+j);for(let i=0;i<R-1;i++)for(let j=0;j<S;j++){const a=1+i*S+j,b=1+i*S+(j+1)%S,c=a+S,e=b+S;idx.push(a,b,c,b,e,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);
  const m=new T.ShaderMaterial({uniforms:uni,vertexShader:`uniform float uT,uSea;uniform sampler2D uMap;varying vec3 vW;varying vec3 vN;varying float vA;
void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float dist=length(position.xz);float h=texture2D(uMap,p.xz/${f(2*WORLD.half)}+.5).r;float am=uSea*clamp(-h/7.,.12,1.)*(1.-smoothstep(500.,1500.,dist));
float y=0.;vec2 g=vec2(0.);float ph;
${WAVES.map(w=>`ph=dot(p.xz,vec2(${f(w.dx)},${f(w.dz)}))*${f(w.k)}-uT*${f(w.w)};y+=${f(w.a)}*sin(ph);g+=vec2(${f(w.dx)},${f(w.dz)})*${f(w.a*w.k)}*cos(ph);`).join('\n')}
p.y+=y*am;vA=y*am;vN=normalize(vec3(-g.x*am,1.,-g.y*am));vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:SKY+`uniform float uT,uSea,uNight,uStorm,uFog,uInv;uniform vec3 uDeep,uShal;uniform sampler2D uMap,uNoise,uWake;uniform vec2 uWakeC,uShip;varying vec3 vW;varying vec3 vN;varying float vA;
void main(){vec3 V=cameraPosition-vW;float D=length(V);V/=D;vec2 p=vW.xz;vec4 M=texture2D(uMap,p/${f(2*WORLD.half)}+.5);float dep=max(-M.r+vA,0.);if(abs(p.x)>1490.||abs(p.y)>1490.)dep=30.;
vec4 a=texture2D(uNoise,p*.021+vec2(uT*.012,uT*.008)),b=texture2D(uNoise,p*.063-vec2(uT*.021,-uT*.013)),c=texture2D(uNoise,p*.006+vec2(uT*.003,0.));
float near=1./(1.+D*.0045);vec2 dn=((a.ba-.5)*1.0+(b.ba-.5)*.7)*(.16+.55*near)*(.6+.5*uSea);vec3 N=normalize(vN+vec3(dn.x,0.,dn.y));
float ndv=max(dot(N,V),0.);float F=.025+.86*pow(1.-ndv,5.);vec3 Rf=reflect(-V,N);Rf.y=abs(Rf.y)+.02;vec3 sky=skyCol(normalize(Rf));
float k=exp(-dep*.17);vec3 body=mix(uDeep,uShal,k);float cau=pow(1.-abs(2.*texture2D(uNoise,p*.045+vec2(uT*.02,-uT*.016)).r-1.),6.)+pow(1.-abs(2.*texture2D(uNoise,p*.052-vec2(uT*.018,uT*.02)).g-1.),6.);
vec3 sand=vec3(.80,.70,.50)*(uShal*1.6+.12);float sk=exp(-dep*.55);body=mix(body,sand,sk*.75);float reef=smoothstep(.47,.58,texture2D(uNoise,p*.017).g*.7+texture2D(uNoise,p*.06).r*.3)*exp(-dep*.24);body=mix(body,uShal*vec3(.30,.40,.34),reef*.72);body+=uShal*cau*.22*exp(-dep*.25)*(1.-uNight);
body+=uShal*max(vA,0.)*.32*pow(max(dot(-V,uSun)*.5+.5,0.),2.)*(1.-.7*uNight);body*=.72+.4*max(dot(N,uSun),0.);
vec3 col=mix(body,sky,F);float sp=pow(max(dot(N,normalize(V+uSun)),0.),420.);col+=uSunC*sp*3.2*(1.-uStorm);col+=uSunC*pow(max(dot(N,normalize(V+uSun)),0.),40.)*.10*(1.-uStorm);
float n1=texture2D(uNoise,p*.05+vN.xz*.4).g,n2=texture2D(uNoise,p*.17-vec2(uT*.01)).r;
float shore=0.;if(dep<3.2){float w=sin(dep*3.4+uT*1.1+a.r*5.)*.5+.5;shore=smoothstep(1.7,0.,dep)*.55+smoothstep(.55,1.,w)*smoothstep(3.2,.4,dep)*.7;shore*=smoothstep(.32,.62,n2+.12);}
float crest=smoothstep(.62,1.35,vA/(.62+.18*uSea)*.8+n1*.7-.12)*smoothstep(.42,.7,n2)*(.35+.6*uStorm)*near*1.5;
vec2 cur=M.gb;float cl=length(cur);float cf=0.;if(cl>.6){vec2 cd=cur/cl*(1.-2.*uInv*step(distance(p,uShip),150.));vec2 q=vec2(dot(p,vec2(-cd.y,cd.x))*.085,dot(p,cd)*.011-uT*min(cl,12.)*.011);float s1=texture2D(uNoise,q).r;cf=smoothstep(.53,.68,s1)*smoothstep(.6,5.,cl)*(.22+.26*n2)*exp(-D*.0022);col=mix(col,col*1.18+uShal*.10,smoothstep(.6,5.,cl)*.45);}
vec2 wq=(p-uWakeC)/220.+.5;float wk=0.;if(wq.x>0.&&wq.x<1.&&wq.y>0.&&wq.y<1.){wk=texture2D(uWake,wq).r;float wn=n2*.6+texture2D(uNoise,p*.31+vec2(uT*.02)).g*.4;wk=wk*smoothstep(.66-wk*.62,.80-wk*.45,wn)+wk*wk*.35;}
float foam=clamp(shore+crest+cf+wk,0.,1.);vec3 fc=(uHor*.55+uSunC*.42*max(uSun.y+.25,0.)+.06);col=mix(col,fc,foam*.9);
if(uInv>0.){float dd=distance(p,uShip);col+=vec3(.05,.55,.75)*uInv*(smoothstep(6.,0.,abs(dd-mod(uT*38.,150.)))*.5+smoothstep(150.,20.,dd)*.12*n1);}
float fg=1.-exp(-pow(D*uFog*1.25,1.6));vec3 hd=normalize(vec3(-V.x,.015,-V.z));col=mix(col,skyCol(hd),fg);gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh);
  const trail=[],cxw=wc.getContext('2d',{willReadFrequently:false});let acc=0;
  return{mesh,uni,trail,update(s,dt,cam){mesh.position.set(s.x,0,s.z);uni.uShip.value.set(s.x,s.z);uni.uInv.value+=((s.invert>0?1:0)-uni.uInv.value)*Math.min(1,dt*2);
    acc+=dt;if(acc>.12&&!s.docked){acc=0;trail.push({x:s.x,z:s.z,h:s.h,v:Math.min(1,s.speed/15),a:0});if(trail.length>90)trail.shift()}for(const p of trail)p.a+=dt;while(trail.length&&trail[0].a>9)trail.shift();
    uni.uWakeC.value.set(s.x,s.z);const g=cxw,k=WC/220,W=(x,z)=>[(x-s.x)*k+WC/2,(z-s.z)*k+WC/2];g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,WC,WC);g.globalCompositeOperation='lighter';g.lineCap='round';
    const L=[...trail,{x:s.x,z:s.z,h:s.h,v:Math.min(1,s.speed/15),a:0}];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(Math.hypot(a.x-b.x,a.z-b.z)>30)continue;const f=1-b.a/9;if(f<=0)continue;const sx=Math.cos(b.h),sz=Math.sin(b.h),ax=Math.sin(b.h)*8,az=-Math.cos(b.h)*8;
      const seg=(o1,o2,w,al)=>{const c=Math.min(255,al*b.v*f*255)|0;g.strokeStyle=`rgb(${c},${c},${c})`;g.lineWidth=w*k;g.beginPath();g.moveTo(...W(a.x+Math.cos(a.h)*o1+ax,a.z+Math.sin(a.h)*o1+az));g.lineTo(...W(b.x+sx*o2+ax,b.z+sz*o2+az));g.stroke()};
      const wa=1.6+a.a*2.3,wb=1.6+b.a*2.3;seg(wa,wb,1.3+b.a*.45,.75*f);seg(-wa,-wb,1.3+b.a*.45,.75*f);seg(0,0,3.4+b.a*.7,.5*f)}
    if(s.speed>1){const c=Math.min(1,s.speed/16);g.fillStyle=`rgba(255,255,255,${.5*c})`;g.beginPath();const w=W(s.x,s.z);g.save();g.translate(...w);g.rotate(s.h);g.ellipse(0,0,4.2*k,12*k,0,0,7);g.fill();g.restore()}
    wake.needsUpdate=true}};
}
export function buildSky(scene){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...skyU(),uT:U.time,uNoise:{value:noiseTex},uNight:U.night,uStorm:U.storm},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:SKY+`uniform float uT,uNight,uStorm;uniform sampler2D uNoise;varying vec3 vD;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float s=max(dot(d,uSun),0.);
if(d.y>0.){vec2 q=d.xz/(d.y+.16);if(uNight>.05){vec2 g=d.xz/(d.y+.5)*95.;vec2 id=floor(g);float r=h(id);c+=vec3(.8,.9,1.)*step(.965,r)*smoothstep(.2,.0,length(fract(g)-.5))*1.5*uNight*smoothstep(0.,.25,d.y)*(.6+.4*sin(uT*2.+r*90.));}
c+=uSunC*smoothstep(mix(.99955,.9997,uNight),mix(.99985,.9999,uNight),dot(d,uSun))*mix(9.,1.6,uNight);
vec2 w=vec2(uT*.0016,uT*.001);float a=texture2D(uNoise,q*.055+w).r,b=texture2D(uNoise,q*.17+w*2.).g,e=texture2D(uNoise,q*.5+w*3.).r;float n=a*.62+b*.28+e*.12;float cov=mix(.505,.30,uStorm);float k=smoothstep(cov,cov+.13,n)*smoothstep(.01,.14,d.y);
float n2=texture2D(uNoise,(q-uSun.xz*.28)*.055+w).r*.62+b*.28+e*.12;float lit=clamp(.62+(n-n2)*7.,0.,1.);vec3 cc=mix(uZen*.35+uHor*.55,uHor*.55+uSunC*(.55+.5*max(uSun.y,0.)),lit);cc+=uSunC*pow(s,14.)*.55*(1.-k*.6);cc=mix(cc,uHor*.42,uStorm*.75);c=mix(c,cc,k*.9);
float ci=smoothstep(.5,.8,texture2D(uNoise,q*vec2(.02,.09)+w*.5).g)*.22*smoothstep(.05,.4,d.y)*(1.-uStorm);c=mix(c,uHor*.8+uSunC*.35,ci);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new T.Mesh(new T.SphereGeometry(10,48,24),m);o.frustumCulled=false;o.renderOrder=-10;scene.add(o);return o}
// La Fracture : muraille d'embruns et de lumière au nord
export function buildFracture(scene){
  const mk=(z,h,op)=>{const g=new T.PlaneGeometry(7000,h,60,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i);P.setZ(i,Math.sin(x*.002)*60+Math.abs(x)*Math.abs(x)*.00004)}
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...skyU(),uT:U.time,uNoise:{value:noiseTex},uNight:U.night,uOp:{value:op}},vertexShader:'varying vec2 vU;varying float vD;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vD=distance(w.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:SKY+`uniform float uT,uNight,uOp;uniform sampler2D uNoise;varying vec2 vU;varying float vD;
void main(){vec2 p=vec2(vU.x*22.,vU.y*1.4);float w=texture2D(uNoise,p*vec2(.22,.3)+vec2(uT*.002,-uT*.006)).r;float n=texture2D(uNoise,p*vec2(.33,.16)+vec2(w*.35,uT*.022)).r*.6+texture2D(uNoise,p*vec2(1.1,.34)+vec2(w*.3,uT*.05)).g*.4;
float top=smoothstep(1.,.25,vU.y+(n-.5)*1.1);float dens=smoothstep(.18,.62,n+(1.-vU.y)*.35)*top;vec3 c=mix(uZen*.55+vec3(.02,.05,.09),uHor*.9+vec3(.03,.06,.08),n*.9);
float v=1.-abs(2.*texture2D(uNoise,p*vec2(.5,.10)+vec2(w*.55,uT*.012)).r-1.);float glow=pow(v,16.)*(.5+.5*sin(uT*.7+vU.x*60.))*top;c+=vec3(.12,.75,.95)*glow*(.9+1.3*uNight)+vec3(.4,.2,.75)*pow(1.-abs(2.*n-1.),9.)*.10;
c=mix(c,uHor,smoothstep(500.,3600.,vD)*.62);float side=smoothstep(0.,.14,vU.x)*smoothstep(1.,.86,vU.x);gl_FragColor=vec4(c,clamp(dens*uOp,0.,1.)*side);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new T.Mesh(g,m);o.position.set(0,h/2-14,z);o.renderOrder=3;scene.add(o);return o};
  mk(-1560,620,.95);mk(-1400,430,.8);mk(-1300,210,.65)}
// Filets de vent : rubans effilés qui suivent la direction réelle du vent
export function buildWind(scene){const N=26,g=new T.BufferGeometry(),K=14,pos=new Float32Array(N*K*2*3),al=new Float32Array(N*K*2),idx=[];
  for(let n=0;n<N;n++)for(let i=0;i<K-1;i++){const a=(n*K+i)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('al',new T.BufferAttribute(al,1));g.setIndex(idx);
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(1.,1.,1.,a);}'}));m.frustumCulled=false;m.renderOrder=5;scene.add(m);
  const P=[...Array(N)].map(()=>({l:Math.random()*5,x:0,y:0,z:0,s:0}));
  return(s,w,dt,on)=>{m.visible=on;if(!on)return;const dx=Math.sin(w.to),dz=-Math.cos(w.to);P.forEach((p,n)=>{p.l-=dt;if(p.l<0){p.l=2.5+Math.random()*2.5;p.L=p.l;const a=Math.random()*6.28,r=15+Math.random()*85;p.x=s.x+Math.cos(a)*r-dx*30;p.z=s.z+Math.sin(a)*r-dz*30;p.y=3+Math.random()*16;p.s=Math.random()*9}
    p.x+=dx*w.force*2.1*dt;p.z+=dz*w.force*2.1*dt;const f=Math.sin(Math.PI*p.l/p.L);for(let i=0;i<K;i++){const u=i/(K-1),b=-u*w.force*1.5,o=Math.sin(u*5+p.s+p.l*2)*.9,q=(n*K+i)*2,x=p.x+dx*b-dz*o,z=p.z+dz*b+dx*o,y=p.y+Math.sin(u*4+p.s+p.l)*.7,h=.055*Math.sin(Math.PI*u);pos.set([x,y-h,z,x,y+h,z],q*3);al[q]=al[q+1]=f*Math.sin(Math.PI*u)*.38}});g.attributes.position.needsUpdate=g.attributes.al.needsUpdate=true}}
export function buildRain(scene){const N=700,p=new Float32Array(N*6),g=new T.BufferGeometry();const R=[...Array(N)].map(()=>[Math.random()*110-55,Math.random()*45,Math.random()*110-55]);g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:0xcfe0ea,transparent:true,opacity:.3}));m.frustumCulled=false;scene.add(m);
  return(s,w,dt)=>{m.visible=w.storm>.08;if(!m.visible)return;m.material.opacity=.34*w.storm;const dx=Math.sin(w.to)*w.force,dz=-Math.cos(w.to)*w.force;R.forEach((r,i)=>{r[1]-=42*dt;r[0]+=dx*dt;r[2]+=dz*dt;if(r[1]<0){r[0]=Math.random()*110-55;r[1]=45;r[2]=Math.random()*110-55}const x=s.x+r[0],z=s.z+r[2];p.set([x,r[1],z,x-dx*.035,r[1]+1.5,z-dz*.035],i*6)});g.attributes.position.needsUpdate=true}}
