// Modèles 3D : tout est construit en code (aucune image). Un seul matériau maison : couleur par sommet, lueur, liseré, neige.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { grain } from './sprites.js';

/* ---------- Outils ---------- */
const V = THREE.Vector3, tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
const cache = new Map();
const G = (cle, f) => { if (!cache.has(cle)) cache.set(cle, f()); return cache.get(cle); };
export const boule = (d = 14) => G('b' + d, () => new THREE.SphereGeometry(1, d + 6, Math.round(d * 0.75) + 4));
export const boite = () => G('box', () => new THREE.BoxGeometry(1, 1, 1));
export const cyl = (h = 1, b = 1, n = 12) => G(`c${h}|${b}|${n}`, () => new THREE.CylinderGeometry(h, b, 1, n));
export const cone = (n = 8) => G('k' + n, () => new THREE.ConeGeometry(1, 1, n));
export const caps = (l = 1) => G('p' + l, () => new THREE.CapsuleGeometry(1, l, 7, 16));
export const roc = (d = 0) => G('r' + d, () => new THREE.DodecahedronGeometry(1, d));
export const cris = () => G('cr', () => new THREE.OctahedronGeometry(1, 0));
export const tore = (r = 0.15, a = Math.PI * 2) => G(`t${r}|${a}`, () => new THREE.TorusGeometry(1, r, 7, 22, a));
export const tour = (pts, n = 14) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n);

// Une pièce : géométrie, couleur, position, rotation, échelle, lueur (0 = mate)
export const P = (g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, lueur = 0) => ({ g, c, p, r, s, lueur });
const col = new THREE.Color();
// Couleurs traitées comme du métal poli (reflets de l'environnement)
const METAL = new Set(['#8b8f98', '#9aa7bd', '#b9b3a0', '#6c6770', '#e6dbe8', '#a58a5c', '#c79a4a', '#a5743a', '#a5803c', '#5a4c4c', '#b98d42', '#33343d', '#2f3440']);
export function fusion(liste) {
  const gs = liste.map(({ g, c, p, r, s, lueur }) => {
    const q = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    const e = Array.isArray(s) ? s : [s, s, s];
    tmpM.compose(new V(...p), tmpQ.setFromEuler(tmpE.set(...r)), new V(...e));
    q.applyMatrix4(tmpM);
    const n = q.attributes.position.count, ca = new Float32Array(n * 3), la = new Float32Array(n).fill(lueur || (METAL.has(c) ? -1 : 0));
    col.set(c);
    for (let i = 0; i < n; i++) { ca[i * 3] = col.r; ca[i * 3 + 1] = col.g; ca[i * 3 + 2] = col.b; }
    q.setAttribute('color', new THREE.BufferAttribute(ca, 3));
    q.setAttribute('lueur', new THREE.BufferAttribute(la, 1));
    return q;
  });
  const m = mergeGeometries(gs, false);
  gs.forEach((x) => x.dispose());
  return m;
}

export function matiere({ rim = 0x31508a, rimF = 0.5, neige = 0, rug = 0.78, plat = false, gr = 0.55, ech = 1.5 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, metalness: 0.05, flatShading: plat });
  m.userData.u = { uRim: { value: new THREE.Color(rim).multiplyScalar(rimF) }, uFlash: { value: new THREE.Color(0, 0, 0) }, uNeige: { value: neige }, uGrain: { value: grain() }, uGr: { value: new THREE.Vector2(gr, ech) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lueur; varying float vLueur; varying float vHaut; varying vec3 vObj; varying vec3 vObjN;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        vLueur = lueur; vObj = position; vObjN = abs(objectNormal); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wn = mat3(instanceMatrix) * wn;
        #endif
        vHaut = normalize(mat3(modelMatrix) * wn).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLueur; varying float vHaut; varying vec3 vObj; varying vec3 vObjN; uniform sampler2D uGrain; uniform vec2 uGr; uniform vec3 uRim; uniform vec3 uFlash; uniform float uNeige;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 po = vObj * uGr.y, tn = vObjN * vObjN; tn /= tn.x + tn.y + tn.z + 1e-4; float gra = texture2D(uGrain, po.zy).r * tn.x + texture2D(uGrain, po.xz).r * tn.y + texture2D(uGrain, po.xy).r * tn.z;
        diffuseColor.rgb *= mix(1.0, gra * 1.45, uGr.x * step(vLueur, 0.01));
        float nei = uNeige * smoothstep(0.3, 0.62, vHaut) * step(vLueur, 0.01);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.9, 1.0), nei);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vLueur < -0.5 ? 0.3 + (1.0 - gra) * 0.35 : roughness;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vLueur < -0.5 ? 0.85 : metalness;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float bord = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
        totalEmissiveRadiance += vColor.rgb * max(0.0, vLueur) + uRim * bord + uFlash;`);
  };
  m.customProgramCacheKey = () => 'portes' + (plat ? 1 : 0);
  return m;
}
export const maille = (liste, mat, ombre = true) => {
  const m = new THREE.Mesh(fusion(liste), mat); m.castShadow = ombre; m.receiveShadow = true; return m;
};
