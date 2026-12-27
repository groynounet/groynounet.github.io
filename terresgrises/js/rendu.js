// Version 5.4 : étalonnage, herbe vivante, ombres de contact, fumée, matière des personnages
import * as T from '../lib/three.module.min.js';
export const V = { nu: { value: 1 }, pas: { value: [...Array(7)].map(() => new T.Vector3(0, -99, 0)) } };
// ---------- étalonnage des couleurs : ombres froides, lumières chaudes, verts retenus
const SC = T.ShaderChunk, ac = SC.tonemapping_pars_fragment, i0 = ac.indexOf('vec3 ACESFilmicToneMapping'), i1 = ac.indexOf('return saturate( color );', i0);
if (i0 > 0 && i1 > 0) SC.tonemapping_pars_fragment = ac.slice(0, i1) + `
  color=saturate(color); float gd=max(0.,color.g-max(color.r,color.b)); color.g-=gd*.26; color.r+=gd*.10; float rd=max(0.,color.r-max(color.g,color.b)*1.35); color.r-=rd*.20; color.g+=rd*.05;
  float l=dot(color,vec3(.2126,.7152,.0722)); color=mix(vec3(l),color,.96); color*=mix(vec3(.86,.97,1.16),vec3(1.045,1.01,.955),smoothstep(0.,.34,l));
  color=mix(color,color*color*(3.-2.*color),.16); return saturate(color);` + ac.slice(i1 + 'return saturate( color );'.length);
export const NUAGE = 'float nuage(sampler2D t,vec2 p,float s){ float c=texture2D(t,(p+vec2(.62,.4)*s)*.0105).r*.6+texture2D(t,(p+vec2(.5,.34)*s)*.023+.3).r*.4; return mix(.74,1.04,smoothstep(.40,.58,c)); }\n';
// ---------- personnages : tissu, coutures, ombres du corps, liseré de lumière
export function habille(m, corps) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vB0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB0=position;');
    s.fragmentShader = `varying vec3 vB0; float hB(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float nB(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hB(i),hB(i+vec3(1,0,0)),f.x),mix(hB(i+vec3(0,1,0)),hB(i+vec3(1,1,0)),f.x),f.y),mix(mix(hB(i+vec3(0,0,1)),hB(i+vec3(1,0,1)),f.x),mix(hB(i+vec3(0,1,1)),hB(i+vec3(1,1,1)),f.x),f.y),f.z); }\n` + s.fragmentShader
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        ${corps ? `{ float pl=nB(vec3(vB0.x*9.,vB0.y*22.+sin(vB0.x*14.)*2.,vB0.z*9.)); float tis=step(vB0.y,1.44); vec3 dp=vec3(dFdx(pl),dFdy(pl),0.); normal=normalize(normal-clamp(dp*5.,-.45,.45)*tis*.8); }` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${corps ? `{ float y=vB0.y, ax=abs(vB0.x); float g=nB(vB0*vec3(70.,70.,70.)), t=nB(vB0*vec3(11.,7.,11.)); float tis=step(y,1.44);
          diffuseColor.rgb*=mix(1.,.84+.3*g,tis)*mix(1.,.76+.46*t,tis);
          float ent=smoothstep(.10,.0,ax)*smoothstep(.86,.70,y); diffuseColor.rgb*=1.-ent*.5;
          float cein=smoothstep(.022,.014,abs(y-.985))*step(ax,.24); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.022,.014),cein*.85); float bou=cein*smoothstep(.034,.026,ax)*step(0.,vB0.z); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.22),bou);
          float poc=smoothstep(.012,.0,abs(abs(ax-.115)-.052))*step(abs(y-.80),.07)+smoothstep(.010,.0,abs(y-.87))*step(abs(ax-.115),.052); diffuseColor.rgb*=1.-clamp(poc,0.,1.)*.42;
          diffuseColor.rgb*=mix(.62,1.,smoothstep(.02,.42,y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.075,.05),(1.-smoothstep(.04,.34,y+t*.16))*.55);
          diffuseColor.rgb*=1.-.35*smoothstep(1.40,1.47,y)*smoothstep(1.53,1.47,y); }` : `{ float g=nB(vB0*46.); diffuseColor.rgb*=.86+.26*g; }`}`)
      .replace('#include <opaque_fragment>', `{ vec3 vd=normalize(vViewPosition); float fr=pow(1.-saturate(dot(normal,vd)),3.); vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float hau=.45+.55*saturate(dot(normal,up)+.3);
          outgoingLight+=(diffuseColor.rgb*.9+.05)*fr*hau*ambientLightColor*${corps ? '.75' : '.45'};
          #if NUM_DIR_LIGHTS > 0
          vec3 hh=normalize(directionalLights[0].direction+vd); float mx=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b), mn=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b); float gris=1.-smoothstep(.08,.45,(mx-mn)/(mx+.02)); outgoingLight+=directionalLights[0].color*pow(saturate(dot(normal,hh)),${corps ? '24.' : '38.'})*gris*(${corps ? '.035+mx*.10' : '.07+mx*.34'});
          #endif
        }
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'hab' + (corps ? 1 : 0); return m;
}
// ---------- eau : vaguelettes et reflets
export function vagues(m, k = 1) { const o = m.onBeforeCompile, c = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { o?.call(m, s, r); s.uniforms.uTe = m.userData.t; s.vertexShader = 'varying vec2 vEa;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vEa=(modelMatrix*vec4(transformed,1.)).xz;'); s.fragmentShader = 'varying vec2 vEa; uniform float uTe;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
  { vec2 q=vEa; float t=uTe; vec2 d=vec2(cos(q.x*1.7+q.y*.6+t*1.3)*.5+cos(q.x*3.9-q.y*2.7+t*2.1)*.34+cos(q.x*8.3+q.y*5.1-t*2.7)*.2, cos(q.y*1.9-q.x*.8-t*1.1)*.5+cos(q.y*4.3+q.x*2.3+t*1.9)*.34+cos(q.y*7.7-q.x*6.3+t*3.1)*.2)*${(.13 * k).toFixed(3)}; normal=normalize((viewMatrix*vec4(-d.x,1.,-d.y,0.)).xyz); }`); }; m.customProgramCacheKey = () => 'eau' + k + c; return m; }
// ---------- carte d'occupation : où l'herbe ne pousse pas, où le sol est à l'ombre des choses
export function occupation(S2, L) {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), k = n / S2, X = (v) => (v + S2 / 2) * k; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter';
  const rond = (x, z, r, a, ao) => { const q = g.createRadialGradient(X(x), X(z), 0, X(x), X(z), r * k); const v = (e) => `rgba(${a},${ao},0,${e})`; q.addColorStop(0, v(1)); q.addColorStop(.45, v(.75)); q.addColorStop(1, v(0)); g.fillStyle = q; g.fillRect(X(x) - r * k, X(z) - r * k, 2 * r * k, 2 * r * k); };
  const boite = (q, m, a, ao) => { g.fillStyle = `rgb(${a},${ao},0)`; g.fillRect(X(q.x0 - m), X(q.z0 - m), (q.x1 - q.x0 + 2 * m) * k, (q.z1 - q.z0 + 2 * m) * k); };
  for (const q of L.boites) { boite(q, .15, 255, 0); for (const [m, v] of [[.2, 60], [.5, 42], [.9, 30], [1.4, 18]]) boite(q, m, 0, v); }
  for (const [x, z, r, a, ao] of L.ronds) rond(x, z, r, a, ao);
  const fond = g.getImageData(0, 0, n, n), t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
  return { t, sols(cs) { g.globalCompositeOperation = 'source-over'; g.putImageData(fond, 0, 0); g.globalCompositeOperation = 'lighter'; for (const [x, z] of cs) boite({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1 }, .12, 255, 0); for (const [x, z] of cs) boite({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1 }, .4, 0, 26); t.needsUpdate = true; } };
}
// ---------- herbe : un tapis de brins qui suit le joueur
let GEO; const NB = 8200, COTE = 32;
function touffes() {
  if (GEO) return GEO; const g = new T.InstancedBufferGeometry(), P = [], K = [], ix = [], r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let b = 0; b < 4; b++) { const a = b * 1.7 + r(), dx = Math.cos(a), dz = Math.sin(a), ox = (r() - .5) * .3, oz = (r() - .5) * .3, h = .62 + r() * .5, w = .021 + r() * .012, le = .1 + r() * .2, n = P.length / 3; for (const [y, e, l] of [[0, 1, 0], [.5, .78, .32], [1, 0, 1]]) for (const s of e ? [-1, 1] : [0]) { P.push(ox + -dz * w * e * s + dx * le * l, y * h * (1 - le * l * .5), oz + dx * w * e * s + dz * le * l); K.push(y); } ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setIndex(ix);
  const O = new Float32Array(NB * 4); for (let i = 0; i < NB; i++) { O[i * 4] = r() * COTE; O[i * 4 + 1] = r() * COTE; O[i * 4 + 2] = r(); O[i * 4 + 3] = r() * 6.283; } g.setAttribute('aO', new T.InstancedBufferAttribute(O, 4)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.instanceCount = NB; return GEO = g;
}
export function prairie(o) { // o : tS (couleur et terre), n, S2, occ, tB, uT, centre, neige, dense, sec, max
  const u = { tS: { value: o.tS }, tO: { value: o.occ }, tB: { value: o.tB }, uT: o.uT, uC: { value: new T.Vector2() }, uS: { value: new T.Vector3(o.S2, o.n, COTE) }, uD: { value: new T.Vector4(o.dense, o.neige, o.sec, o.lim) }, uPas: V.pas, uNu: V.nu }, m = new T.MeshLambertMaterial({ side: T.DoubleSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = `attribute vec4 aO; attribute float aK; uniform sampler2D tS,tO,tB; uniform float uT; uniform vec2 uC; uniform vec3 uS; uniform vec4 uD; uniform vec3 uPas[7]; varying vec3 vHe; varying vec2 vPw;\n` + s.vertexShader.replace('#include <begin_vertex>', `
      vec2 w=aO.xy+uS.z*floor((uC-aO.xy)/uS.z+.5); vec2 uv0=w/uS.x+.5; vec4 so=texture2D(tS,(uv0*uS.y+.5)/(uS.y+1.)); vec4 oc=texture2D(tO,uv0);
      float b=texture2D(tB,w*.13).r*.7+texture2D(tB,w*.37).r*.3; float herbe=1.-smoothstep(.36,.46,so.a*1.5+(b-.5)*.95); float mac=texture2D(tB,w*.019).r, mic=texture2D(tB,w*.07+.4).r;
      float d0=length(w-uC); float viv=herbe*(1.-smoothstep(.1,.45,oc.r))*step(aO.z,uD.x*(.55+.9*mic))*(1.-smoothstep(uS.z*.40,uS.z*.49,max(abs(w.x-uC.x),abs(w.y-uC.y))))*step(max(abs(w.x),abs(w.y)),uD.w);
      float hh=(.13+.27*aO.z*aO.z+.16*smoothstep(.42,.62,mac))*(.6+.55*mic)*viv; float ca=cos(aO.w), sa=sin(aO.w); vec3 q=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca);
      float ven=sin(uT*1.5+w.x*.45+w.y*.3)*.5+sin(uT*3.3+w.x*1.1-w.y*.7)*.22+smoothstep(.45,.7,texture2D(tB,(w-vec2(uT*2.2,uT*1.3))*.02).r)*.9; vec2 pl=vec2(.8,.5)*ven*.16*aK*aK;
      float ec=0.; for(int i=0;i<7;i++){ vec2 dv=w-uPas[i].xz; float l=length(dv); float f=1.-smoothstep(.12,uPas[i].y,l); if(uPas[i].y>0.){ pl+=dv/(l+.05)*f*.42*aK; ec=max(ec,f); } }
      vec3 transformed=vec3(w.x+(q.x*1.1)*step(.001,viv)+pl.x*step(.001,viv),q.y*hh*2.*(1.-ec*.62),w.y+(q.z*1.1)*step(.001,viv)+pl.y*step(.001,viv));
      vec3 bas=so.rgb*so.rgb; vec3 sec=vec3(.42,.33,.13); bas=mix(bas,sec,clamp(uD.z+smoothstep(.5,.72,mac)*.42,0.,1.)*.7); vHe=bas*mix(vec3(.55),vec3(1.42,1.36,1.1)+aO.z*.35,aK); if(uD.y>0.) vHe=mix(vHe*.8,vec3(.44,.48,.54),.25+.5*aK); vPw=w;`);
    s.fragmentShader = 'varying vec3 vHe; varying vec2 vPw; uniform sampler2D tB; uniform float uT,uNu;\n' + NUAGE + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vHe*mix(1.,nuage(tB,vPw,uT),uNu);').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'prairie';
  const me = new T.Mesh(touffes(), m); me.frustumCulled = false; me.receiveShadow = true; me.userData.suit = (x, z) => u.uC.value.set(x, z); return me;
}
export const compte = (k) => { touffes().instanceCount = Math.round(NB * k); };
// ---------- ombres de contact et fumée
const flou = (a) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.forEach(([p, v]) => q.addColorStop(p, `rgba(255,255,255,${v})`)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
export function ambiance(sc) {
  const N = 60, D = new T.Object3D(), om = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: flou([[0, .9], [.35, .6], [1, 0]]), color: 0x0c0a0a, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.5 }), N); om.frustumCulled = false; om.renderOrder = 1; sc.add(om);
  const M = 64, tx = flou([[0, .8], [.4, .45], [.75, .12], [1, 0]]), fu = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, vertexColors: false }), M), al = new T.InstancedBufferAttribute(new Float32Array(M), 1); fu.geometry.setAttribute('aA', al); fu.material.onBeforeCompile = (s) => { s.vertexShader = 'attribute float aA; varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA=aA;'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a*=vA;'); }; fu.frustumCulled = false; fu.renderOrder = 3; sc.add(fu);
  const L = [...Array(M)].map(() => ({ l: 0 })), C = new T.Color(); let k = 0, actif = 1; for (let i = 0; i < M; i++) { fu.setColorAt(i, C.set(0xffffff)); D.scale.setScalar(0); D.updateMatrix(); fu.setMatrixAt(i, D.matrix); }
  return {
    ombres(l) { let i = 0; for (const [x, z, r] of l) { if (i >= N) break; D.position.set(x, .032, z); D.quaternion.identity(); D.scale.set(r, 1, r); D.updateMatrix(); om.setMatrixAt(i++, D.matrix); } om.count = i; om.instanceMatrix.needsUpdate = true; },
    fumee(x, y, z, c = 0xb8a890, n = 3, s = .6, f = .8, v = .5) { for (let i = 0; i < n; i++) { const p = L[k]; const a = Math.random() * 6.28, q = Math.random(); Object.assign(p, { x: x + Math.cos(a) * q * s * .4, y, z: z + Math.sin(a) * q * s * .4, vx: Math.cos(a) * q * f, vy: .25 + Math.random() * f * .7, vz: Math.sin(a) * q * f, l: 1, d: .7 + Math.random() * .7, s: s * (.7 + Math.random() * .6), a: v, r: a }); fu.setColorAt(k, C.set(c)); k = (k + 1) % M; } fu.instanceColor.needsUpdate = true; actif = 1; },
    tick(dt, cam) { if (!actif) return; actif = 0; for (let i = 0; i < M; i++) { const p = L[i]; if (p.l > 0) { p.l -= dt / p.d; actif = 1; const h = Math.exp(-dt * 2.2); p.vx *= h; p.vz *= h; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; D.position.set(p.x, p.y, p.z); D.quaternion.copy(cam.quaternion); D.rotateZ(p.r + p.l); D.scale.setScalar(p.l <= 0 ? 0 : p.s * (1.9 - p.l)); al.array[i] = Math.max(0, p.l) * p.a; } else D.scale.setScalar(0); D.updateMatrix(); fu.setMatrixAt(i, D.matrix); } al.needsUpdate = fu.instanceMatrix.needsUpdate = true; },
  };
}
