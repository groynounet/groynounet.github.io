// Effets : particules, flocons, traînées d'épée, zones de danger au sol, chiffres de dégâts.
import * as THREE from 'three';

const MAX = 1500;
// Mélange lisible sur la neige claire comme dans la pénombre
const MEL = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
export class Fx {
  constructor(scene) {
    this.s = scene; this.n = 0; this.p = new Float32Array(MAX * 3); this.v = new Float32Array(MAX * 3); this.c = new Float32Array(MAX * 3); this.t = new Float32Array(MAX * 2); this.vie = new Float32Array(MAX); this.dur = new Float32Array(MAX).fill(1); this.gr = new Float32Array(MAX); this.ta = new Float32Array(MAX); this.i = 0;
    const g = (this.geo = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('ta', new THREE.BufferAttribute(this.t, 2));
    this.u = { ech: { value: 600 } };
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, ...MEL, vertexShader: 'attribute vec2 ta;attribute vec3 color;varying vec3 c;varying float a;uniform float ech;void main(){c=color;a=ta.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=ta.x*ech/-p.z;}', fragmentShader: 'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),1.7);gl_FragColor=vec4(c*k*a,k*a*.75);}' }));
    this.pts.frustumCulled = false; scene.add(this.pts);
    // flocons / cendres
    const m = 420, q = new Float32Array(m * 3); for (let i = 0; i < m * 3; i++) q[i] = Math.random();
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(q, 3));
    this.un = { t: { value: 0 }, c: { value: new THREE.Vector3() }, k: { value: new THREE.Color(1, 1, 1) }, ech: this.u.ech, vent: { value: 0.6 } };
    this.flocons = new THREE.Points(h, new THREE.ShaderMaterial({ uniforms: this.un, transparent: true, depthWrite: false, vertexShader: 'uniform float t,ech,vent;uniform vec3 c;varying float a;void main(){vec3 b=vec3(24.,11.,28.);vec3 q=position*b;q.y-=t*(.8+position.x*1.1);q.x+=t*vent+sin(t*.9+position.z*30.)*.5;q=mod(q-c+b*.5,b)-b*.5+c;q.y=mod(position.y*11.-t*(.8+position.x*1.1),11.);vec4 p=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=(.05+.07*position.y)*ech/-p.z;a=.55+.4*position.z;}', fragmentShader: 'uniform vec3 k;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k,a*smoothstep(1.,.35,d));}' }));
    this.flocons.frustumCulled = false; scene.add(this.flocons);
    this.objs = []; this.textes = [];
    this.gArc = new THREE.PlaneGeometry(2, 2); this.gArc.rotateX(-Math.PI / 2);
  }
  part(x, y, z, o) {
    const n = o.n || 1, c = o._c || (o._c = new THREE.Color(o.c));
    for (let k = 0; k < n; k++) {
      const i = this.i; this.i = (i + 1) % MAX; const a = Math.random() * 6.283, v = (o.v || 1) * (0.4 + Math.random() * 0.8), r = o.r || 0;
      this.p[i * 3] = x + (Math.random() - 0.5) * 2 * r; this.p[i * 3 + 1] = y + (Math.random() - 0.5) * (o.ry ?? r); this.p[i * 3 + 2] = z + (Math.random() - 0.5) * 2 * r;
      this.v[i * 3] = Math.cos(a) * v + (o.dx || 0); this.v[i * 3 + 1] = (o.vy ?? 1.5) * (0.4 + Math.random()); this.v[i * 3 + 2] = Math.sin(a) * v + (o.dz || 0);
      const l = o.l || 1.6; this.c[i * 3] = c.r * l; this.c[i * 3 + 1] = c.g * l; this.c[i * 3 + 2] = c.b * l;
      this.vie[i] = this.dur[i] = (o.d || 0.5) * (0.6 + Math.random() * 0.7); this.gr[i] = o.g ?? 5; this.ta[i] = (o.t || 0.22) * (0.6 + Math.random() * 0.8);
    }
  }
  objet(m, d, f) { this.s.add(m); this.objs.push({ m, t: 0, d, f }); return m; }
  arc(x, z, ang, r, coul, sens = 1, large = 2.5, d = 0.2, y = 0.95) {
    const m = new THREE.Mesh(this.gArc, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...MEL, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(coul) }, s: { value: sens }, l: { value: large } }, vertexShader: 'varying vec2 p;void main(){p=vec2(position.x,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float k,s,l;uniform vec3 c;void main(){float r=length(p);float a=atan(p.x,p.y)*s;float h=-l*.5+l*min(1.,k*1.7);float q=(h-a)/l;float t=step(0.,q)*step(-l*.5,a)*pow(max(0.,1.-q*1.05),1.6);float e=smoothstep(.42+.3*clamp(q,0.,1.),.9,r)*smoothstep(1.,.93,r);float o=t*e*(1.-smoothstep(.55,1.,k));gl_FragColor=vec4(c*(1.2+1.6*smoothstep(.8,.95,r))*o,o*.8);}' }));
    m.position.set(x, y, z); m.rotation.y = ang; m.scale.setScalar(r); return this.objet(m, d, (k) => { m.material.uniforms.k.value = k; });
  }
  anneau(x, z, r, coul, d = 0.45, y = 0.15) {
    const m = new THREE.Mesh(this.gArc, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...MEL, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(coul) } }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float k;uniform vec3 c;void main(){float r=length(p),e=1.-pow(max(0.,1.-k),3.);float w=smoothstep(e-.2,e,r)*smoothstep(e+.02,e-.03,r);float o=w*(1.-k)*.9;gl_FragColor=vec4(c*1.4*o,o*.8);}' }));
    m.position.set(x, y, z); m.scale.setScalar(r); return this.objet(m, d, (k) => { m.material.uniforms.k.value = k; });
  }
  // Zone de danger : forme 0 cercle, 1 cône (large en radians), 2 bande (l x r). Se remplit pendant la préparation.
  danger(x, z, r, d, { forme = 0, ang = 0, large = 1.6, coul = '#f0160c' } = {}) {
    const g = this.gArc, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(coul) }, f: { value: forme }, l: { value: large }, r: { value: r } }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float k,f,l,r;uniform vec3 c;void main(){float d,b,q;if(f<1.5){d=length(p);if(d>1.)discard;b=smoothstep(1.-.12/r*2.,1.-.04/r,d);if(f>.5){float a=abs(atan(p.x,p.y));if(a>l*.5)discard;b=max(b,smoothstep(.09/r,.03/r,(l*.5-a)*d));}q=d;}else{if(p.y<0.)discard;q=p.y;b=max(smoothstep(.86,.97,abs(p.x)),smoothstep(.985,.995,p.y));}float w=step(q,k);gl_FragColor=vec4(c*(.8+b*.9+.5*smoothstep(k-.1,k,q)*w),.26+.36*w+b*.6);}' }));
    m.position.set(x, 0.06, z); m.rotation.y = ang; if (forme === 2) m.scale.set(large / 2, 1, r); else m.scale.setScalar(r); m.renderOrder = 2;
    return this.objet(m, d, (k) => { m.material.uniforms.k.value = k; });
  }
  retire(m) { const i = this.objs.findIndex((o) => o.m === m); if (i >= 0) { this.s.remove(m); m.material.dispose(); this.objs.splice(i, 1); } }
  eclair(a, b) {
    const L = [], n = 7; for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? 0.35 : 0; L.push(new THREE.Vector3(a.x + (b.x - a.x) * k + (Math.random() - 0.5) * j, 1 + (Math.random() - 0.5) * j, a.z + (b.z - a.z) * k + (Math.random() - 0.5) * j)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, false, 'catmullrom', 0.1), 14, 0.035, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.4, 4), transparent: true })); m.userData.geo = 1; this.objet(m, 0.16, (k) => { m.material.opacity = 1 - k; });
  }
  texte(x, y, z, s, o = {}) { this.textes.push({ x: x + (Math.random() - 0.5) * 0.6, y, z, s, t: 0, d: o.d || 0.8, c: o.c || '#fff', e: o.e || 1, vx: (Math.random() - 0.5) * 0.8 }); if (this.textes.length > 40) this.textes.shift(); }
  vide() { for (const o of this.objs) { this.s.remove(o.m); o.m.material.dispose(); } this.objs = []; this.textes = []; this.vie.fill(0); this.t.fill(0); this.geo.attributes.ta.needsUpdate = true; }
  update(dt, t, c) {
    this.un.t.value = t; this.un.c.value.set(c.x, 0, c.z);
    for (let i = 0; i < MAX; i++) { if (this.vie[i] <= 0) { this.t[i * 2 + 1] = 0; continue; } this.vie[i] -= dt; const k = Math.max(0, this.vie[i] / this.dur[i]), j = i * 3; this.v[j + 1] -= this.gr[i] * dt; const f = 1 - 1.6 * dt; this.v[j] *= f; this.v[j + 2] *= f; this.p[j] += this.v[j] * dt; this.p[j + 1] = Math.max(0.03, this.p[j + 1] + this.v[j + 1] * dt); this.p[j + 2] += this.v[j + 2] * dt; this.t[i * 2] = this.ta[i] * (0.35 + 0.65 * k); this.t[i * 2 + 1] = Math.min(1, k * 1.8); }
    for (const k of ['position', 'color', 'ta']) this.geo.attributes[k].needsUpdate = true;
    for (let i = this.objs.length - 1; i >= 0; i--) { const o = this.objs[i]; o.t += dt; const k = o.t / o.d; if (k >= 1) { this.s.remove(o.m); o.m.material.dispose(); if (o.m.userData.geo) o.m.geometry.dispose(); this.objs.splice(i, 1); } else o.f(k, o.m); }
    for (let i = this.textes.length - 1; i >= 0; i--) { const o = this.textes[i]; o.t += dt; if (o.t > o.d) this.textes.splice(i, 1); }
  }
}
