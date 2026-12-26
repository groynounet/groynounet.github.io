// Outils graphiques : textures peintes par le code, matériaux partagés, assemblage de géométries.
import * as T from '../lib/three.module.min.js';
import { rng, noise, lerp } from './world.js';
export { T };
export const U = { time:{value:0}, sea:{value:1}, sun:{value:new T.Vector3(.4,.5,-.6)}, sunC:{value:new T.Color()}, zen:{value:new T.Color()}, hor:{value:new T.Color()},
  deep:{value:new T.Color()}, shal:{value:new T.Color()}, night:{value:0}, wind:{value:new T.Vector2(1,0)}, storm:{value:0}, fog:{value:.00052} };

export function canvasTex(w,h,draw,{repeat=true,srgb=true}={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Bruit raccordable : R = fbm, G = fbm fin, BA = pente
export const noiseTex=(()=>{const N=256,per=(x,y,p,s)=>{const f=(a,b)=>noise(((a%p)+p)%p,((b%p)+p)%p,s);const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(f(X,Y),f(X+1,Y),u),lerp(f(X,Y+1),f(X+1,Y+1),u),v)};
  const A=new Float32Array(N*N),B=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0,b=0,k=.5;for(let o=0,p=4;o<5;o++,p*=2,k*=.5){a+=k*per(i/N*p,j/N*p,p,o);b+=k*per(i/N*p*2,j/N*p*2,p*2,o+9)}A[j*N+i]=a;B[j*N+i]=b}
  const d=new Uint8Array(N*N*4),q=v=>Math.max(0,Math.min(255,v));for(let j=0;j<N;j++)for(let i=0;i<N;i++){const p=j*N+i,r=j*N+(i+1)%N,u=((j+1)%N)*N+i;d[p*4]=q(A[p]*255);d[p*4+1]=q(B[p]*255);d[p*4+2]=q(128+(B[r]-B[p])*900);d[p*4+3]=q(128+(B[u]-B[p])*900)}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();

const grain=(g,w,h,n,a,r)=>{for(let i=0;i<n;i++){g.fillStyle=r()>.5?`rgba(255,240,210,${a*r()})`:`rgba(20,10,0,${a*r()})`;g.fillRect(r()*w,r()*h,1+r()*w*.18,1)}};
const planks=(base,rows)=>canvasTex(512,512,(g,w,h)=>{const r=rng(7);const H=h/rows;for(let i=0;i<rows;i++){let x=-r()*200;while(x<w){const L=170+r()*190,k=.82+r()*.32;g.fillStyle=`rgb(${base.map(v=>v*k|0)})`;g.fillRect(x,i*H,L,H);g.fillStyle='rgba(15,8,3,.55)';g.fillRect(x,i*H,1.5,H);g.fillStyle='rgba(20,12,6,.8)';g.fillRect(x+5,i*H+H*.3,2,2);g.fillRect(x+5,i*H+H*.7,2,2);x+=L}g.fillStyle='rgba(18,10,4,.6)';g.fillRect(0,i*H,w,2);g.fillStyle='rgba(255,235,200,.10)';g.fillRect(0,i*H+2,w,1.5)}grain(g,w,h,2600,.13,r)});
const std=(o)=>new T.MeshStandardMaterial({roughness:.85,metalness:0,vertexColors:true,...o});
export const M={
  wood:std({map:planks([150,108,70],8)}), deck:std({map:planks([196,160,112],14),roughness:.75}), dark:std({map:planks([84,58,40],8)}),
  plaster:std({map:canvasTex(256,256,(g,w,h)=>{const r=rng(3);g.fillStyle='#efe7d8';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${r()>.5?'120,95,70':'255,255,250'},${r()*.09})`;g.beginPath();g.ellipse(r()*w,r()*h,4+r()*26,3+r()*14,r()*3,0,7);g.fill()}})}),
  roof:std({map:canvasTex(256,256,(g,w,h)=>{const r=rng(5);g.fillStyle='#6b3a2a';g.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=-1;i<13;i++){const k=.75+r()*.45,x=i*21+(j%2)*10.5,y=j*21.4;g.fillStyle=`rgb(${196*k|0},${98*k|0},${66*k|0})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+20,y);g.lineTo(x+20,y+14);g.quadraticCurveTo(x+10,y+25,x,y+14);g.fill();g.fillStyle='rgba(30,10,5,.35)';g.fillRect(x,y,20,3)}})}),
  stone:std({map:canvasTex(256,256,(g,w,h)=>{const r=rng(8);g.fillStyle='#6f6a62';g.fillRect(0,0,w,h);for(let j=0;j<8;j++){let x=-r()*30;while(x<w){const L=28+r()*40,k=.8+r()*.4;g.fillStyle=`rgb(${168*k|0},${160*k|0},${146*k|0})`;g.fillRect(x+1.5,j*32+1.5,L-3,29);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1.5,j*32+1.5,L-3,2);x+=L}}grain(g,w,h,900,.16,r)})}),
  rock:std({map:canvasTex(256,256,(g,w,h)=>{const r=rng(9);g.fillStyle='#b9b2a6';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${r()>.45?'40,36,34':'255,250,240'},${r()*.14})`;g.beginPath();g.ellipse(r()*w,r()*h,2+r()*30,1+r()*7,.4+r()*.5,0,7);g.fill()}}),roughness:.95}),
  bronze:std({roughness:.34,metalness:.75,color:0xffffff}), iron:std({roughness:.6,metalness:.4}), plain:std({}),
  glow:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}), crystal:new T.MeshStandardMaterial({color:0x7be8ff,emissive:0x2cc6ff,emissiveIntensity:1.6,roughness:.15,metalness:.1,flatShading:true}),
  leaf:std({side:T.DoubleSide,roughness:.8})
};
M.leaf.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.uniforms.uW=U.wind;s.vertexShader='uniform float uT;uniform vec2 uW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17;float hh=max(position.y,0.);transformed.x+=(sin(uT*1.7+ph)+.6)*.012*hh*hh*.35;transformed.z+=cos(uT*1.3+ph)*.006*hh*hh*.35;\n#endif')};

// Assemble des géométries par matériau, avec couleur par sommet et plaquage de texture automatique
export class Bag{constructor(){this.b={}}
  add(mat,geo,{p=[0,0,0],r=[0,0,0],s=1,c=0xffffff,c2=null,uv=.25,keep=false}={}){geo=geo.index?geo.toNonIndexed():geo;if(!geo.attributes.normal)geo.computeVertexNormals();
    const P=geo.attributes.position,N=geo.attributes.normal,n=P.count,uvs=keep&&geo.attributes.uv?Float32Array.from(geo.attributes.uv.array):new Float32Array(n*2);
    if(!keep||!geo.attributes.uv)for(let i=0;i<n;i+=3){const k=[0,0,0];for(let j=0;j<3;j++){k[0]+=Math.abs(N.getX(i+j));k[1]+=Math.abs(N.getY(i+j));k[2]+=Math.abs(N.getZ(i+j))}const m=k.indexOf(Math.max(...k));
      for(let j=0;j<3;j++){const x=P.getX(i+j),y=P.getY(i+j),z=P.getZ(i+j);uvs[(i+j)*2]=(m===0?z:x)*uv;uvs[(i+j)*2+1]=(m===1?z:y)*uv}}
    const C=new T.Color(c),D=c2!==null?new T.Color(c2):null,col=geo.userData.col||new Float32Array(n*3);let lo=1e9,hi=-1e9;if(D)for(let i=0;i<n;i++){lo=Math.min(lo,P.getY(i));hi=Math.max(hi,P.getY(i))}
    if(!geo.userData.col)for(let i=0;i<n;i++){const t=D?(P.getY(i)-lo)/(hi-lo||1):0;col[i*3]=D?lerp(C.r,D.r,t):C.r;col[i*3+1]=D?lerp(C.g,D.g,t):C.g;col[i*3+2]=D?lerp(C.b,D.b,t):C.b}
    const m=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),typeof s==='number'?new T.Vector3(s,s,s):new T.Vector3(...s)),nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),po=new Float32Array(n*3),no=new Float32Array(n*3);
    for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(m).toArray(po,i*3);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize().toArray(no,i*3)}
    (this.b[mat]??=[]).push([po,no,uvs,col]);return this}
  geo(mat){const L=this.b[mat],g=new T.BufferGeometry();['position','normal','uv','color'].forEach((k,i)=>{const n=L.reduce((a,l)=>a+l[i].length,0),A=new Float32Array(n);let o=0;for(const l of L){A.set(l[i],o);o+=l[i].length}g.setAttribute(k,new T.BufferAttribute(A,i===2?2:3))});return g}
  build(shadow=true){const G=new T.Group();for(const k in this.b){const m=new T.Mesh(this.geo(k),M[k]);m.castShadow=shadow&&k!=='glow';m.receiveShadow=shadow;G.add(m)}return G}}
export const box=(w,h,d)=>new T.BoxGeometry(w,h,d), cyl=(a,b,h,n=10,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open);
export function rod(bag,mat,a,b,r1,r2=r1,o={}){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=cyl(r2,r1,d.length(),o.n||6);const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const m=A.add(B).multiplyScalar(.5);bag.add(mat,g,{p:m.toArray(),r:[e.x,e.y,e.z],...o})}
export function lathe(pts,n=16){return new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n)}
export function lumpy(seed,amp=.35,det=2){const g=new T.IcosahedronGeometry(1,det),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+amp*2*(noise(x*1.7+9+y*1.3,z*1.7+y*1.9+9,seed)-.5)+amp*.7*(noise(x*4+y*3+20,z*4-y*2+20,seed+3)-.5);P.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();const N=g.attributes.normal,v=new T.Vector3(),q=new T.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();q.fromBufferAttribute(N,i).multiplyScalar(.28).addScaledVector(v,.72).normalize();N.setXYZ(i,q.x,q.y,q.z)}return g}
export const SKY=`uniform vec3 uSun,uSunC,uZen,uHor;
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.62,y),.62));float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,6.)*.10+pow(s,48.)*.22);}
`;
export const skyU=()=>({uSun:U.sun,uSunC:U.sunC,uZen:U.zen,uHor:U.hor});
