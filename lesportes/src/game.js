// Les Portes, version d'essai : boucle de jeu, combats, ennemis, boss.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as L from './loot.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { creeHeros, creeButin } from './heros.js';
import { creeBete, animeBete } from './betes.js';
import { creePnj } from './pnj.js';
import { hall, foret, route, uHeros, hasard, portail } from './world.js';
import { bourg, marais, citadelle, entredeux, envers, creeObjetQuete, tourMonde, gothique, terres } from './mondes.js';
import { creeCompagnons, bonusCo, lien, dispo } from './compagnons.js';
import { creeRunes, bonusGemmes, rends, passe, gemmes, gemmeAuHasard, runeAuHasard, estRune, nomG, coulG, GEO, GEMMES, RITES, APPELS } from './gemmes.js';
import { suitContrats, prets } from './contrats.js';
import { desert, biblioInfinie } from './mondes2.js';
import { CHAPITRES, PORTES, NOMS, QUETES } from './histoire.js';
import { SK, CLASSES, place, rang as rangTal, peutPrendre, pointsLibres, apprises, arbreComplet } from './classes.js';
import * as Fo from './formes.js';
import { creeSpec, TYPES_SPEC, BOSS_SECRETS, SECRETS } from './specialistes.js';
import { aile, majAile, man, PLANTES, reprendTrophees, nivAbime, DUREE, chanceAbime } from './manoir.js';
import { creeObjectifs, objectifDe, OBJECTIFS } from './objectifs.js';
import { Fx } from './fx.js';
import * as A from './audio.js';
import { UI } from './ui.js';

const $ = (s) => document.querySelector(s), { sin, cos, atan2, hypot, min, max, PI, random, round, abs } = Math;
const ecartA = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
const CLE = 'portes_essai_v1';

/* ---------- Données ---------- */
const TYPES = {
  loup: { nom: 'Loup de givre', pv: 26, deg: 7, vit: 4.4, portee: 2.5, prep: 0.7, cd: 1.9, xp: 8 },
  ecorce: { nom: 'Écorcé', pv: 54, deg: 11, vit: 2.5, portee: 2.0, prep: 0.95, cd: 1.9, xp: 14 },
  sylphe: { nom: 'Sylphe', pv: 30, deg: 7, vit: 2.7, portee: 8.5, prep: 0.95, cd: 2.5, xp: 13 },
  golem: { nom: 'Golem de neige', pv: 150, deg: 17, vit: 1.8, portee: 2.7, prep: 1.3, cd: 2.3, xp: 36 },
  garde: { nom: 'Armure vide', pv: 74, deg: 12, vit: 2.7, portee: 2.7, prep: 0.95, cd: 2.0, xp: 18 },
  epouvantail: { nom: 'Épouvantail', pv: 50, deg: 11, vit: 3.0, portee: 2.0, prep: 0.8, cd: 1.7, xp: 15 },
  corbeau: { nom: 'Corbeau de la Veuve', pv: 24, deg: 7, vit: 4.5, portee: 3.4, prep: 0.7, cd: 2.0, xp: 9 },
  crapaud: { nom: 'Crapaud des vases', pv: 42, deg: 10, vit: 2.6, portee: 5, prep: 0.95, cd: 2.3, xp: 13 },
  voleur: { nom: 'Chapardeur', pv: 95, deg: 0, vit: 5.7, xp: 45 },
  renard: { nom: 'Renard-lanterne', pv: 60, deg: 0, vit: 5.4, xp: 40 },
  cerf: { nom: 'Le Cerf-Roi', pv: 1800, deg: 13, vit: 3.1, xp: 260, boss: true },
  peager: { nom: 'Le Péager', pv: 1500, deg: 13, vit: 2.5, xp: 300, boss: true },
  veuve: { nom: 'La Veuve aux Corbeaux', pv: 2000, deg: 13, vit: 3.0, xp: 330, boss: true },
  vase: { nom: 'La Mère des Vases', pv: 2400, deg: 14, vit: 2.2, xp: 360, boss: true },
  squelette: { nom: 'Squelette', pv: 34, deg: 8, vit: 3.1, portee: 2.1, prep: 0.8, cd: 1.8, xp: 12 },
  spectre: { nom: 'Sans-Visage', pv: 48, deg: 10, vit: 3.6, portee: 2.3, prep: 0.85, cd: 1.9, xp: 17 },
  reflet: { nom: 'Ton Reflet', pv: 2500, deg: 13, vit: 4.2, xp: 460, boss: true },
  sansseuil: { nom: 'Le Sans-Seuil', pv: 3000, deg: 14, vit: 2.4, xp: 600, boss: true },
  batisseur: { nom: 'Le Bâtisseur', pv: 2600, deg: 14, vit: 2.4, xp: 420, boss: true },
};
const NOMS_BIOME = { verre: { garde: 'Sentinelle vitrifiée', golem: 'Bloc fulguré', corbeau: 'Vautour', sylphe: 'Souffleuse perdue', loup: 'Chacal des dunes' }, encre: { garde: 'Gardien de salle', golem: 'Tas de volumes', crapaud: 'Tache vivante', corbeau: 'Page volante', spectre: 'Lecteur oublié', loup: 'Chien d’encre' }, neant: { loup: 'Loup du vide', garde: 'Sentinelle vide', golem: 'Îlot éveillé', sylphe: 'Égarée' }, envers: { garde: 'Garde de salon', golem: 'Cheminée vivante', sylphe: 'Dame du lustre', squelette: 'Ancien héritier' }, cendre: { loup: 'Chien de cendre', ecorce: 'Calciné', sylphe: 'Braisière', golem: 'Golem de scories' }, bourg: { loup: 'Chien errant', sylphe: 'Pleureuse' }, marais: { ecorce: 'Noueux', garde: 'Chevalier noyé', golem: 'Golem de tourbe' }, citadelle: { sylphe: 'Vestale', golem: 'Atlante', corbeau: 'Gargouille' } };
// Boss : gestes, couleurs, attaques par phase
const BOSS = {
  cerf: { col: '#8fdcff', dit: 'Le premier hiver marche encore', ph: ['La meute répond', 'Le blizzard se referme'], g: { cone: 'bois', cercle: 'cabre', charge: 'vise', pluie: 'brame', spirale: 'brame', appel: 'brame' }, a: [['cone', 'cercle', 'charge', 'pluie'], ['cone', 'cercle', 'charge', 'pluie', 'appel'], ['cone', 'cercle', 'charge', 'pluie', 'spirale', 'spirale']], appel: 'loup', cercle: true },
  peager: { col: '#ff8a4a', dit: '« Personne ne passe sans payer. »', ph: ['Le péage augmente', 'La dette est échue'], g: { cone: 'balaye', cercle: 'frappe', charge: 'vise', pluie: 'frappe', spirale: 'balaye', croix: 'frappe' }, a: [['cone', 'cercle', 'charge', 'pluie'], ['cone', 'cercle', 'charge', 'pluie', 'spirale'], ['cone', 'cercle', 'charge', 'croix', 'spirale']] },
  veuve: { col: '#c06aff', dit: '« Sept heures. Il sera toujours sept heures. »', ph: ['La nuée s’abat', 'Le glas sonne'], g: { cone: 'balaye', cercle: 'sort', nuee: 'sort', ombre: 'brame', pluie: 'sort', spirale: 'brame', appel: 'brame' }, a: [['cone', 'nuee', 'ombre', 'cercle'], ['cone', 'nuee', 'ombre', 'pluie', 'appel'], ['cone', 'nuee', 'ombre', 'ombre', 'spirale', 'pluie']], appel: 'corbeau' },
  vase: { col: '#b6ff5a', dit: 'Le marais se soulève', ph: ['La vase déborde', 'Elle a faim'], g: { cercle: 'frappe', saut: 'saut', langue: 'vise', flaques: 'brame', pluie: 'brame', appel: 'brame' }, a: [['saut', 'langue', 'flaques'], ['saut', 'saut', 'langue', 'flaques', 'appel'], ['saut', 'saut', 'langue', 'pluie', 'flaques']], appel: 'crapaud' },
  batisseur: { col: '#7fe0ff', dit: '« Aucune porte ne s’ouvre sans moi. »', ph: ['Les portes s’éveillent', 'La voûte se fissure'], g: { cone: 'balaye', cercle: 'frappe', croix: 'frappe', portes: 'brame', pluie: 'brame', spirale: 'balaye' }, a: [['cone', 'cercle', 'croix'], ['cone', 'cercle', 'croix', 'portes', 'portes'], ['cone', 'croix', 'portes', 'pluie', 'spirale']] },
};
Object.assign(BOSS, {
  reflet: { col: '#b06aff', dit: '« Je suis toi, si tu avais dit oui. »', ph: ['Il connaît tes coups', 'Il ne veut pas disparaître'], g: { cone: 'coup', charge: 'coup', ombre: 'coup', cercle: 'sort', nuee: 'sort', spirale: 'sort', croix: 'sort' }, a: [['cone', 'charge', 'ombre', 'cercle'], ['cone', 'ombre', 'ombre', 'nuee', 'charge'], ['cone', 'ombre', 'charge', 'nuee', 'spirale', 'croix']] },
  sansseuil: { col: '#ff5a5a', dit: '« Reste. Ici, personne ne part. »', ph: ['Les seuils s’effacent', 'Il n’y a plus de dehors'], g: { cone: 'balaye', cercle: 'frappe', portes: 'brame', croix: 'frappe', nuee: 'sort', ombre: 'brame', pluie: 'sort', spirale: 'brame', appel: 'brame' }, a: [['cone', 'cercle', 'portes', 'nuee'], ['cone', 'ombre', 'portes', 'croix', 'pluie', 'appel'], ['cone', 'ombre', 'portes', 'croix', 'spirale', 'nuee', 'pluie']], appel: 'spectre', cercle: true },
});
let elix = [], planifieU = [];
Object.assign(TYPES, TYPES_SPEC); Object.assign(BOSS, BOSS_SECRETS);
const TRAITS = { veloce: 'Véloce', ardent: 'Ardent', givrant: 'Givrant', vampire: 'Vampire' };
export const FLEAUX = {
  nuit: { nom: 'Nuit noire', txt: 'La brume se referme, tu vois moins loin.' }, meute: { nom: 'La Meute', txt: 'Deux fois plus de loups.' }, gel: { nom: 'Gel profond', txt: 'Deux potions au lieu de cinq.' },
  eclats: { nom: 'Cœurs instables', txt: 'Les ennemis explosent peu après leur mort.' }, soif: { nom: 'Soif', txt: 'Les soins sont réduits de moitié.' }, colere: { nom: 'Colère', txt: 'Davantage d’ennemis d’élite.' },
};
export const niveauRang = (r) => 2 * r - 1;
export const fleauxDe = (rang, essai) => { const n = rang < 2 ? 0 : rang < 5 ? 1 : rang < 8 ? 2 : 3, r = hasard(rang * 97 + essai * 13), k = Object.keys(FLEAUX), l = []; while (l.length < n) l.push(k.splice(Math.floor(r() * k.length), 1)[0]); return l; };
export const conseil = (n) => round(21 * Math.pow(1.155, n)) * 5;
export const chanceRang = (r) => (r - 1) * 12;

const neuf = () => ({ niv: 1, xp: 0, equip: {}, sac: [], eclats: 0, cles: 0, rang: 1, rangMax: 1, chap: 1, etape: 0, faits: [], compte: 0, portes: {}, serie: 0, nbBoss: 0, essais: 0, decouv: {}, autoRec: -1, muet: false, intro: false, classe: null, fille: 0, tal: {}, comp: [null, null, null], bonusTal: 0, quetes: {}, defi: {}, echos: {} });
export const PLACES = 4; const lisB = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
let actif = min(PLACES - 1, +(lisB('portes_actif') || 0) || 0); const cleDe = (i) => (i ? CLE + '_' + i : CLE);
// Mode admin : mêmes gestes que les autres jeux (7 appuis sur la ligne de version)
export const ADM = (() => { try { return JSON.parse(localStorage.getItem('portes_admin')) || {}; } catch { return {}; } })();
const ecrisAdm = () => { try { localStorage.setItem('portes_admin', JSON.stringify(ADM)); } catch { /* rien */ } };
const H = Object.assign(neuf(), lis());
function lis(i = actif) { try { const d = JSON.parse(localStorage.getItem(cleDe(i))); return d && d.niv ? d : {}; } catch { return {}; } }
const reprise = () => {
// Sauvegardes des versions précédentes
if ('quete' in H) { const q = H.quete; delete H.quete; if (q >= 3) H.portes.foret = 1; if (q >= 5) { H.chap = 2; H.etape = 0; } else if (q >= 1) H.etape = 1; }
if (typeof H.autoRec === 'boolean') H.autoRec = H.autoRec ? 0 : -1;
if (!('bonusTal' in H) || (!H.classe && !H.bonusTal)) H.bonusTal = max(0, H.chap - 1) * 2;
L.setClasse(H.classe); L.setCompteur(1 + max(0, ...H.sac.map((o) => o.id), ...Object.values(H.equip).map((o) => (o ? o.id : 0)))); };
reprise(); reprendTrophees(H, CHAPITRES); man(H);
let sauveT = 0; const sauve = () => { sauveT = 0.4; };
const ecris = () => { try { localStorage.setItem(cleDe(actif), JSON.stringify(H)); } catch { /* navigation privée */ } };

/* ---------- Rendu ---------- */
const canvas = $('#vue'), calque = $('#calque'), c2 = calque.getContext('2d');
const rendu = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); { const g = new THREE.PMREMGenerator(rendu); scene.environment = g.fromScene(new RoomEnvironment(), 0.04).texture; g.dispose(); }
const cam = new THREE.PerspectiveCamera(46, 1, 1, 140);
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1), soleil = new THREE.DirectionalLight(0xffffff, 2), lampe = new THREE.PointLight(0xffb066, 24, 11, 1.7), pts = [0, 1, 2].map(() => new THREE.PointLight(0xffffff, 0, 10, 1.7));
soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); Object.assign(soleil.shadow.camera, { left: -17, right: 17, top: 20, bottom: -16, near: 1, far: 52 }); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.035; soleil.shadow.intensity = 0.8;
scene.add(hemi, soleil, soleil.target, lampe, ...pts); scene.fog = new THREE.Fog(0, 10, 50);
const comp = new EffectComposer(rendu, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
comp.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.5, 1.25); comp.addPass(bloom);
// Un pixel invalide ne doit jamais noircir toute l'image par le halo
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace(/vec4 texel = texture2D\( ?tDiffuse, vUv ?\);/, 'vec4 texel = texture2D(tDiffuse, vUv); texel = vec4(texel.r >= 0.0 ? min(texel.r, 40.0) : 0.0, texel.g >= 0.0 ? min(texel.g, 40.0) : 0.0, texel.b >= 0.0 ? min(texel.b, 40.0) : 0.0, 1.0);');
comp.addPass(new OutputPass());
// Étalonnage : couleurs éteintes, ombres froides, lumières chaudes, bords fermés
comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D tDiffuse;void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.3,.58,.12)),m=max(c.r,max(c.g,c.b)),s=m-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,.6+.3*smoothstep(.45,.9,s));c=mix(c,c*c*(3.-2.*c),.55);c*=mix(vec3(.84,.92,1.1),vec3(1.09,1.0,.88),smoothstep(.12,.6,l));vec2 q=v-.5;c*=1.-smoothstep(.3,.82,length(q*vec2(1.,.92)))*.72;gl_FragColor=vec4(c,1.);}' }));
let W = 1, Hh = 1, dpr = min(2, devicePixelRatio || 1), D2 = 1, dist = 16;
let haut = 0; // hauteur réellement visible quand la page est rognée par la fenêtre qui la contient
function taille() {
  W = innerWidth; Hh = min(innerHeight, haut || innerHeight); document.body.style.height = Hh + 'px'; document.body.style.bottom = 'auto'; document.body.classList.toggle('bas-p', W > Hh && Hh <= 350); D2 = min(2, devicePixelRatio || 1); rendu.setPixelRatio(dpr); rendu.setSize(W, Hh, false); comp.setPixelRatio(dpr); comp.setSize(W, Hh); bloom.resolution.set(W / 2, Hh / 2);
  calque.width = W * D2; calque.height = Hh * D2; cam.aspect = W / Hh; dist = cam.aspect < 0.75 ? 18.4 : cam.aspect < 1.2 ? 18 : 15.6; cam.updateProjectionMatrix();
}
addEventListener('resize', taille);
if ('IntersectionObserver' in window) { const t = document.createElement('i'); t.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:100vh;pointer-events:none;opacity:0'; document.documentElement.append(t); const mesure = (L) => { const e = L[L.length - 1], v = Math.round(e.intersectionRect.height), n = e.intersectionRect.top < 2 && v > innerHeight * 0.55 && v < innerHeight - 1 ? v : 0; if (e.isIntersecting && n !== haut) { haut = n; taille(); } }; let ob; const suit = () => { if (ob) ob.disconnect(); ob = new IntersectionObserver(mesure, { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }); ob.observe(t); }; suit(); addEventListener('resize', () => setTimeout(suit, 350)); }

const fx = new Fx(scene), HM = creeHeros(); scene.add(HM.g); const habilleH = () => { const C = H.classe ? CLASSES[H.classe] : null; HM.habille(C, H.fille); spectre.habille(C, H.fille); };
const spectre = creeHeros(); spectre.g.visible = false; scene.add(spectre.g); habilleH(); HM.equipe(H.equip);
const lucioles = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8) })); m.visible = false; scene.add(m); return m; });

/* ---------- État de la partie ---------- */
const h = { x: 0, z: 0, ang: PI, pv: 1, inv: 0, att: 0, attD: 1, frappe: false, combo: 0, comboT: 0, esq: 0, ex: 0, ez: 0, charges: 1, cdE: 0, cd: [0, 0, 0], pot: 4, tourne: 0, tickT: 0, elan: false, mort: 0, touche: 0, incante: 0, vit: 0, nbAtt: 0, sursis: 0, obole: 0, chasse: 0, bouclier: 0, calme: 9, voil: 0, dome: 0, domeCd: 0, soleilT: 0, crapT: 3, tempsBottes: 0, harde: 0, aube: 0, double: 0, dx: 0, dz: 0, feuT: 0, lien: 0, mx: 0, mz: 0, buffs: {}, bond: null, rage: 0, rageT: 0, cresc: 0, crescT: 0, nbComp: 0, eventail: 0, abri: 0, fort: 0, veilleT: 0, tainT: 6, ensT: 0, orageN: 0, ruee2: 0 };
let invocs = [], pieges = [], corpsL = [], ours = null, chrono = 0;
const pnjs = [], objs = []; let lieu = { nom: 'hall' }, foyer = null, tornades = [];
L.setBonusC((a, b) => { bonusCo(a, b); bonusGemmes(a, b); }); let S = L.stats(H), zone = null, ennemis = [], projs = [], butins = [], orbes = [], zonesFeu = [], temps = 0, pause = true, gel = 0, lent = 0, secousse = 0, fleaux = [], bossActif = null, nivZone = 1, transition = false, demarre = false, camZoom = 0, camZ = 0, enCombat = 0, bossSpawn = false;
const touches = {}, joy = { x: 0, y: 0, id: null }, cmd = { att: false };
const jeu = { H, neuf, get S() { return S; }, get zone() { return zone; }, get rendu() { return rendu; }, h, sauve, equipe, desequipe, ameliore, recycle, entre, maj, pauseJeu, etape, chapitre, get lieu() { return lieu; }, focus(p) { foyer = p; }, avanceEtape, cibles, ADM, ecrisAdm, choisitClasse, prendTalent, prendMaitrise, resetTalents, placeComp, heros, prendHeros, effaceHeros, get actif() { return actif; }, queteDe, accepteQuete, rendQuete, defiSemaine, get chrono() { return chrono; }, apercu, admin, son: A.son, audio: A, get ennemis() { return ennemis; }, get bossActif() { return bossActif; }, get fleaux() { return fleaux; }, get OB() { return OB; }, get CO() { return CO; }, get RU() { return RU; }, evt, donne(o) { prend(o); return o.nom; }, gemme: (s, k) => gemme(s, k), changeCo(sp) { maj(); if (sp) return CO.refait(); CO.vide(); CO.entre(); }, cadeauCo(i) { const o = L.creeObjet(H.niv, [2, 3, 3][i]); prend(o); if (i === 2) H.coeurs = (H.coeurs || 0) + 5; H.eclats += 100 * (i + 1); ui.prise(`+${100 * (i + 1)} éclats${i === 2 ? ', +5 cœurs d’Abîme' : ''}`, '#9fd8ff'); A.son.equipe(); sauve(); }, get SP() { return SP; }, nivForce: () => nivForce(), majAile: () => { if (zone.nom === 'hall') majAile(zone, H); }, ouvreAbime() { if (!H.abMax) { H.abMax = max(1, Math.floor((nivForce() - 18) / 2) - 1); H.clesA = (H.clesA || 0) + 2; sauve(); } return H.abMax; }, get jauge() { return h.jauge; }, coutTrempe, extractible, extrait, gravables, grave, trempe, achete(a) { if (a.vendu || H.eclats < a.prix || H.sac.length >= SAC) return false; H.eclats -= a.prix; a.vendu = 1; prend(a.o); A.son.equipe(); return true; } };
const ui = new UI(jeu);
const SP = creeSpec({ h, fx, son: A.son, subit: (...a) => subit(...a), acte: (...a) => acte(...a), eclatTir: (...a) => eclatTir(...a), planifie: (d, f) => planifie(d, f), ajouteE: (a) => ajouteE(a), blesse: (...a) => blesse(...a), annule: (e) => annule(e), meurt: (e) => meurt(e), annonce: (...a) => ui.annonce(...a), secoue: (k) => { secousse = max(secousse, k); }, get ennemis() { return ennemis; }, get zone() { return zone; }, get temps() { return temps; }, get corps() { return corpsL; }, get boss() { return bossActif; } });
const CO = creeCompagnons({ H, h, fx, son: A.son, ui, scene, get S() { return S; }, get zone() { return zone; }, get temps() { return temps; }, get enCombat() { return enCombat; }, maj: () => maj(), planifie: (d, f) => planifie(d, f), proche: (...a) => proche(...a), vivants: () => vivants(), zoneDeg: (...a) => zoneDeg(...a), explose: (...a) => explose(...a), blesse: (...a) => blesse(...a), soigne: (n) => soigne(n), allie: (...a) => allie(...a), secoue: (k) => { secousse = max(secousse, k); } });
const RU = creeRunes({ H, h, fx, son: A.son, get S() { return S; }, get temps() { return temps; }, get enCombat() { return enCombat; }, planifie: (d, f) => planifie(d, f), proche: (...a) => proche(...a), vivants: () => vivants(), zoneDeg: (...a) => zoneDeg(...a), soigne: (n) => soigne(n), foudre: (e, m) => foudre(e, m), meteore: (...a) => meteore(...a), invoque: (...a) => invoque(...a) });
const OB = creeObjectifs({ H, h, fx, son: A.son, ui, ajouteE: (a) => ajouteE(a), retireE: (e) => retireE(e), planifie: (d, f) => planifie(d, f), lache: (s, o) => lache(s, o), gagneXp: (n) => gagneXp(n), maj: () => maj(), entre: (l) => entre(l), evt: (a, d) => evt(a, d), zoneDeg: (...a) => zoneDeg(...a), apparaitBoss: () => apparaitBoss(), sansAutel: () => sansAutel(), chanceRang: () => (lieu.nom === 'terres' ? 40 + MONDES[H.monde || 0][2] : chanceRang(H.rang)), nomBoss: (b) => TYPES[b].nom, get S() { return S; }, get zone() { return zone; }, get ennemis() { return ennemis; }, get temps() { return temps; }, get niv() { return nivZone; }, horde: (e, n) => horde(e, n), finCycle: () => { bossSpawn = false; zone.sortie = false; zone.inter = zone.inter.filter((o) => !(o.id === 'retour' && hypot(o.x - zone.arene.x, o.z - zone.arene.z) < 14)); }, get eclats() { return orbes.filter((o) => o.k === 'cle'); }, escorteS: (e) => SP.escorte(e, nivZone), get lieu() { return lieu; }, get bossSpawn() { return bossSpawn; } });

function pauseJeu(p, zoom = false) { pause = p; camZoom = zoom ? 1 : 0; $('#hud').classList.toggle('zoom', zoom); if (p) { cmd.att = false; } }
function maj() { const r = h.pv / S.vieMax; S = boit(OB.applique(L.stats(H))); L.setMajeur(L.tauxMajeur(S.chance, lieu.nom === 'terres' ? H.monde || 0 : 0)); h.pv = min(S.vieMax, max(1, round(S.vieMax * (isFinite(r) && r > 0 ? r : 1)))); L.setClasse(H.classe); HM.equipe(H.equip); lucioles.forEach((l) => { l.visible = S.pouvoirs.has('lucioles'); }); if (h.charges > chMax()) h.charges = chMax(); ui.hud(true); sauve(); }
const chMax = () => (S.pouvoirs.has('manteau') ? 3 : 2), recE = () => 1.15 * (1 - S.rech / 100) * (1 - S.esq / 100), potMax = () => (fleaux.includes('gel') ? 2 : 5);
export const SAC = 60;
function equipe(o) { const i = H.sac.indexOf(o); if (i < 0) return; const v = H.equip[o.slot]; passe(H, v, o); H.sac.splice(i, 1); if (v) H.sac.splice(i, 0, v); H.equip[o.slot] = o; delete o.neuf; A.son.equipe(); maj(); }
function desequipe(o) { if (H.sac.length >= SAC) return; H.equip[o.slot] = null; H.sac.unshift(o); A.son.equipe(); maj(); }
function ameliore(o) { const c = L.coutAm(o); if (H.eclats < c || o.am >= 5) return; H.eclats -= c; o.am++; evt('ameliore'); A.son.niveau(); maj(); }
const slotsDe = (k) => (L.POUVOIRS_BOSS[k] ? [L.POUVOIRS_BOSS[k].slot] : (L.POUVOIRS[k] || L.POUVOIRS_CLASSE[k] || { sur: [] }).sur);
function extractible(o) { return o.rar === 3 && !o.ens && !!o.pouvoir && !o.ver; }
function extrait(o) { const i = H.sac.indexOf(o), c = 15 + o.niv * 3; if (i < 0 || !extractible(o) || H.eclats < c) return false; H.eclats -= c; rends(H, o); H.sac.splice(i, 1); H.asp = H.asp || {}; H.asp[o.pouvoir] = (H.asp[o.pouvoir] || 0) + 1; A.son.nova(); maj(); return true; }
function gravables(o) { return (o.rar < 2 || o.rar > 3 || o.ens ? [] : Object.keys(H.asp || {}).filter((k) => H.asp[k] > 0 && k !== o.pouvoir && slotsDe(k).includes(o.slot) && !(L.POUVOIRS_CLASSE[k] && L.POUVOIRS_CLASSE[k].cl !== H.classe))); }
function grave(o, k) { const c = 30 + o.niv * 5; if (!gravables(o).includes(k) || H.eclats < c) return false; H.eclats -= c; H.asp[k]--; o.pouvoir = k; o.rar = 3; o.boss = false; const b = L.BASES[o.slot].find((q) => q.id === o.base); o.nom = `${b.nom} ${L.nomPouvoir(k).nom}`.replace(/ (L[ea’]|Les) /, ' · $1 '); H.decouv[k] = H.decouv[k] || 1; A.son.niveau(); maj(); return true; }
function coutTrempe(o) { return round((12 + o.niv * 2.5) * (1 + (o.tr || 0) * 0.35)); }
function trempe(o, i) { const c = coutTrempe(o); if (H.eclats < c || !o.caracs[i]) return; H.eclats -= c; o.tr = (o.tr || 0) + 1; o.caracs[i] = L.retire(o, i); A.son.equipe(); maj(); }
function recycle(l) { let g = 0; for (const o of l) { if (o.ver) continue; const i = H.sac.indexOf(o); if (i >= 0) { rends(H, o); H.sac.splice(i, 1); g += L.recyclage(o); evt('recycle'); } } H.eclats += g; A.son.equipe(); sauve(); return g; }


const RESS = { guerrier: ['Rage', '#d8442a', 3], paladin: ['Foi', '#e8b84a', 5], mage: ['Mana', '#4a7aff', 9], necro: ['Essence', '#6fd8a0', 6], druide: ['Esprit', '#7fc05a', 5], archer: ['Concentration', '#d8c05a', 6], elfe: ['Sève', '#5ad8b0', 6], assassin: ['Énergie', '#b07aff', 9] }, COUT = { A: 22, T: 30, R: 45 };
export const ressource = () => RESS[H.classe] || RESS.guerrier;
export const coutComp = (i) => { const k = H.comp[i]; return k ? round(COUT[SK[k].fam] * (1 - S.rech / 200)) : 0; };
// Difficulté des Terres mortes : calée sur la puissance du héros
export const MONDES = [['Aventure', -1, 0], ['Cauchemar', 2, 60], ['Enfer', 5, 140], ['Tourment', 8, 260]];
// Niveau que le héros peut affronter : la plus faible de son attaque et de sa défense
export const nivForce = () => { const s = L.stats(H), a = 1 + Math.log(max(26, s.dps) / 25) / Math.log(1.22), d = 2 + Math.log(max(61, s.vieMax / (1 - s.resi / 100)) / 60) / Math.log(1.155); return max(1, Math.floor(min(a, d))); };
export const nivTerres = (m = H.monde || 0) => max(1, nivForce() + MONDES[m][1]);
// Assombrit la palette d'un lieu
const terni = (c, k, s) => { const q = new THREE.Color(c), o = {}; q.getHSL(o); return q.setHSL(o.h, o.s * s, o.l * k).getHex(); };
function sombre(z) { const m = z.nom === 'hall'; z.fond = terni(z.fond, m ? 0.6 : 0.3, 0.55); z.ciel = [terni(z.ciel[0], 0.85, 0.6), terni(z.ciel[1], 0.7, 0.6), z.ciel[2] * (m ? 0.62 : 0.5)]; z.soleil = [terni(z.soleil[0], 0.92, 0.55), z.soleil[1] * (m ? 0.5 : 0.52), z.soleil[2]]; z.brume = [z.brume[0] - 3, z.brume[1] * 0.78]; z.lampe = z.biome === 'neige' ? 0.5 : z.biome === 'citadelle' ? 0.75 : 1.15; z.lumieres = z.lumieres.map((l) => ({ ...l, i: l.i * 1.3 })); }
// Taches de sang
const SANG = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const a = i * 2.4, d = i < 9 ? 14 * random() : 14 + 44 * random(), r = i < 9 ? 12 + 10 * random() : 1.5 + 6 * random() * (1 - d / 70); x.beginPath(); x.ellipse(64 + cos(a) * d, 64 + sin(a) * d, r * 1.3, r, a, 0, 7); x.fill(); } const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-PI / 2); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0x3a0406, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 90); m.frustumCulled = false; m.count = 0; m.userData.n = 0; scene.add(m); return m; })();
const mSang = new THREE.Object3D(); function tache(x, z, r) { const i = SANG.userData.n++ % 90; mSang.position.set(x, 0.035 + (i % 9) * 0.002, z); mSang.rotation.y = random() * 6; mSang.scale.setScalar(r * 2.4); mSang.updateMatrix(); SANG.setMatrixAt(i, mSang.matrix); SANG.count = min(90, SANG.userData.n); SANG.instanceMatrix.needsUpdate = true; }

function boit(s) { for (const k of elix) if (PLANTES[k].f) PLANTES[k].f(s); return s; }
/* ---------- Classe, talents, héros sauvegardés ---------- */
function choisitClasse(c, fille) {
  H.classe = c; H.fille = fille ? 1 : 0; H.tal = { '0s1': 1 }; H.comp = [CLASSES[c].br[0].s1, null, null]; L.setClasse(c); if (H.equip.arme) L.adapte(H.equip.arme); for (const o of H.sac) L.adapte(o); rangeInvocs(); habilleH(); ui.vig.clear(); maj(); ecris();
}
// Montre une classe sans rien enregistrer (écran de choix)
let apercuC = null;
function apercu(c, fille) { apercuC = c; if (!c) { habilleH(); HM.equipe(H.equip); return; } const C = CLASSES[c]; HM.habille(C, fille); HM.equipe({ arme: { base: C.armes[0], rar: 1 } }); fx.part(h.x, 1, h.z, { n: 26, c: C.br[0].c, v: 2.2, vy: 2, r: 0.5, d: 0.7 }); }
function prendTalent(b, n) {
  if (!peutPrendre(H, b, n)) return false; H.tal[b + n] = (H.tal[b + n] || 0) + 1; if (n[0] === 's' && H.tal[b + n] === 1) { const k = CLASSES[H.classe].br[b][n], i = H.comp.indexOf(null); if (i >= 0) H.comp[i] = k; } A.son.niveau(); maj(); return true;
}
function prendMaitrise(k, n = 1) { if (!arbreComplet(H)) return; n = min(n, pointsLibres(H)); if (n < 1) return; H.tal['m_' + k] = (H.tal['m_' + k] || 0) + n; A.son.niveau(); maj(); }
function resetTalents() { H.tal = { '0s1': 1 }; H.comp = [CLASSES[H.classe].br[0].s1, null, null]; A.son.equipe(); maj(); }
function placeComp(k, i) { const j = H.comp.indexOf(k); if (j >= 0) H.comp[j] = H.comp[i]; H.comp[i] = k; h.cd[i] = max(h.cd[i], 0); A.son.equipe(); maj(); }
function heros() { return [...Array(PLACES)].map((_, i) => { const d = i === actif ? H : lis(i); return d && d.niv && (d.classe || d.intro) ? { i, classe: d.classe, fille: d.fille, niv: d.niv, chap: d.chap, actif: i === actif } : { i, vide: true, actif: i === actif }; }); }
function prendHeros(i) { ecris(); actif = i; elix = []; try { localStorage.setItem('portes_actif', i); } catch { /* rien */ } for (const k of Object.keys(H)) delete H[k]; Object.assign(H, neuf(), lis(i)); reprise(); reprendTrophees(H, CHAPITRES); habilleH(); ui.vig.clear(); S = L.stats(H); h.pv = S.vieMax; maj(); A.muter(H.muet); charge({ nom: 'hall' }); }
function effaceHeros(i) { try { localStorage.removeItem(cleDe(i)); } catch { /* rien */ } if (i === actif) { for (const k of Object.keys(H)) delete H[k]; Object.assign(H, neuf()); reprise(); habilleH(); maj(); charge({ nom: 'hall' }); } }

/* ---------- Quêtes des habitants ---------- */
function evt(ev, d = {}) { CO.evt(ev); suitContrats(H, ev, { ...d, lieu: lieu.nom, biome: zone && zone.biome, sec: !lieu.bu }, (t) => { ui.prise('Contrat rempli : ' + t, '#ffb45a'); A.son.lanterne(); sauve(); }); if (ev === 'comp' || ev === 'fusion') return;
  { const T = H.tro || (H.tro = {}), k = ev === 'boss' ? d.type : ev === 'elite' || ev === 'coffre' ? ev : ev === 'tuer' && d.type === 'voleur' ? 'voleur' : ev === 'tour' || ev === 'abime' ? ev : null; if (k) T[k] = (T[k] || 0) + 1; if (ev === 'boss') for (const p of man(H).plots) if (p && p.n < PLANTES[p.k].n) { p.n++; if (p.n === PLANTES[p.k].n) planifie(4, () => ui.prise(`${PLANTES[p.k].nom} est mûre au jardin`, PLANTES[p.k].c)); } }
  for (const q of QUETES) { const e = H.quetes[q.id]; if (!e || e.fini || q.ev !== ev || (q.type && q.type !== d.type) || (q.rang && !(d.rang >= q.rang)) || e.n >= q.n) continue; e.n++; if (e.n >= q.n) { ui.prise(`Quête prête : ${q.titre}`, '#ffe36a'); A.son.lanterne(); } sauve(); }
}
// Quête proposée, en cours ou terminée chez un habitant
function queteDe(k) { let att = null; for (const q of QUETES) if (q.pnj === k && H.chap >= q.chap) { const e = H.quetes[q.id]; if (!e) return { q, etat: 'offre' }; if (!e.fini) { const r = { q, etat: e.n >= q.n ? 'pret' : 'cours', n: e.n }; if (r.etat === 'pret') return r; att = att || r; } } return att; }
function accepteQuete(q) { H.quetes[q.id] = { n: 0 }; A.son.lanterne(); sauve(); ui.hud(true); }
function rendQuete(q) {
  const g = q.gain, n = max(1, H.niv); H.quetes[q.id].fini = 1; if (g.tal) { H.bonusTal += g.tal; ui.prise('+1 point de talent', '#ffe36a'); } if (g.eclats) { H.eclats += g.eclats; ui.prise(`+${g.eclats} éclats`, '#9fd8ff'); }
  if (g.rar !== undefined) prend(L.creeObjet(n + 1, g.rar)); if (g.ens) prend(L.creeObjet(n + 1, 3, { ens: g.ens })); if (g.boss) prend(L.creeObjet(n + 1, 3, { boss: g.boss })); gagneXp(round(L.xpPour(H.niv) * 0.35)); A.son.niveau(); maj(); ecris();
}

/* ---------- Le grand miroir : défi de la semaine ---------- */
const semaine = () => { const d = new Date(), j = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); j.setUTCDate(j.getUTCDate() + 4 - (j.getUTCDay() || 7)); return j.getUTCFullYear() * 100 + Math.ceil(((j - Date.UTC(j.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
function defiSemaine() { const n = semaine(), r = hasard(n * 31 + 7), P = Object.keys(PORTES), E = Object.keys(L.ENSEMBLES), k = Object.keys(FLEAUX), f = []; const porte = P[Math.floor(r() * P.length)], ens = E[n % E.length]; while (f.length < 3) f.push(k.splice(Math.floor(r() * k.length), 1)[0]); if (H.defi.n !== n) H.defi = { n, temps: 0, faits: 0 }; const j = new Date(), reste = (8 - (j.getDay() || 7)) % 7 || 7; return { n, porte, ens, fleaux: f, niv: max(6, niveauRang(H.rangMax) + 1), tues: 18, reste }; }

/* ---------- Mode admin ---------- */
function admin(a, v) {
  if (a === 'niv') { H.niv = max(1, min(99, H.niv + v)); H.xp = 0; } if (a === 'tal') H.bonusTal += v; if (a === 'eclats') H.eclats += v; if (a === 'clesA') { jeu.ouvreAbime(); H.clesA = (H.clesA || 0) + v; } if (a === 'coeurs') H.coeurs = (H.coeurs || 0) + v; if (a === 'abime') { jeu.ouvreAbime(); H.abMax += v; } if (a === 'murir') for (const p of man(H).plots) if (p) p.n = 9; if (a === 'secrets') H.sec = { cierge: 3 }; if (a === 'cles') H.cles += v; if (a === 'rang') { H.rangMax = max(1, H.rangMax + v); H.rang = min(H.rang, H.rangMax); }
  if (a === 'portes') for (const k of Object.keys(PORTES)) H.portes[k] = 1;
  if (a === 'chap') { H.chap = max(1, min(CHAPITRES.length + 1, v)); H.etape = 0; H.faits = []; H.compte = 0; for (const c of CHAPITRES) if (c.n < H.chap && c.gain) H.portes[c.gain] = 1; charge({ nom: 'hall' }); }
  if (a === 'etape') { const e = etape(); if (e) { if (e.t === 'boss' && bossActif) return; avanceEtape(); } }
  if (a === 'objet') { const o = L.creeObjet(v.niv || H.niv + 1, v.rar, v.opt || {}); o.neuf = 1; if (H.sac.length < SAC + 40) H.sac.unshift(o); if (o.pouvoir) H.decouv[o.pouvoir] = 1; }
  if (a === 'sceaux') { H.ct = H.ct || { j: 0, l: [], s: 0, fait: {}, w: null }; H.ct.s += v; }
  if (a === 'gemmes') { const g = gemmes(H); for (const t in GEMMES) g[t + v] = (g[t + v] || 0) + 3; } if (a === 'runes') { const g = gemmes(H); H.runeVu = 1; for (const k in { ...RITES, ...APPELS }) g['r_' + k] = (g['r_' + k] || 0) + 1; }
  if (a === 'quetes') for (const q of QUETES) { const e = H.quetes[q.id]; if (e && !e.fini) e.n = q.n; }
  if (a === 'soin') { h.pv = S.vieMax; h.pot = potMax(); h.cd = [0, 0, 0]; h.charges = chMax(); } if (a === 'tuer') for (const e of vivants()) blesse(e, 1, { adm: 1, muet: 1 }); if (a === 'codex') for (const k of [...Object.keys(L.POUVOIRS), ...Object.keys(L.POUVOIRS_BOSS), ...Object.keys(L.POUVOIRS_CLASSE), ...Object.keys(L.MYTHIQUES)]) H.decouv[k] = 1;
  if (a === 'defi') H.defi = {}; maj(); ecris();
}

/* ---------- Changement de lieu ---------- */
function rangeInvocs() { for (const v of invocs) finInvoc(v, true); invocs = []; for (const p of pieges) scene.remove(p.m); pieges = []; corpsL = []; if (ours) ours.g.visible = false; HM.g.visible = true; HM.g.scale.setScalar(1); }
function videZone() { rangeInvocs(); CO.vide(); RU.zero(); for (const f of zonesFeu) if (f.m) scene.remove(f.m);  for (const e of ennemis) retireE(e); ennemis = []; for (const p of projs) scene.remove(p.m); projs = []; for (const b of butins) enleveB(b); butins = []; for (const o of orbes) scene.remove(o.m); orbes = []; zonesFeu = []; fx.vide(); bossActif = null; bossSpawn = false; if (zone) { scene.remove(zone.g); zone.libere(); } }
const LIEUX = { route, bourg, marais, citadelle, entredeux, envers, desert, biblio: biblioInfinie };
export const ECHOS = { cerf: ['foret', 3], peager: ['route', 6], veuve: ['bourg', 11], vase: ['marais', 16], batisseur: ['citadelle', 21], reflet: ['entredeux', 26], sansseuil: ['envers', 31], souveraine: ['desert', 36], relieur: ['biblio', 41] };
export const nivEcho = (b, t) => ECHOS[b][1] + 5 * t;
const sansAutel = () => { if (zone.autel) { zone.autel.m.visible = false; zone.obst = zone.obst.filter((o) => o !== zone.autel.obs); zone.inter = zone.inter.filter((o) => o.id !== 'autel'); zone.autel = null; } };
export function chapitre() { return CHAPITRES[H.chap - 1] || null; }
export function etape() { const c = chapitre(); return c ? c.etapes[H.etape] : null; }
// l = { nom: 'hall' } | { nom: 'histoire', chap } | { nom: 'porte', porte, rang }
function charge(l) {
  if (typeof l === 'string') l = l === 'hall' ? { nom: 'hall' } : PORTES[l] ? { nom: 'porte', porte: l, rang: H.rang } : { nom: 'histoire', chap: 1 };
  for (const o of orbes) if (o.q) { const g = gemmes(H); g[o.q] = (g[o.q] || 0) + 1; }
  for (const b of butins) if (b.o.rar >= 2 && H.sac.length < SAC) prend(b.o, true); // rien ne se perd
  videZone(); fleaux = []; lieu = l; foyer = null; tornades = []; pnjs.length = objs.length = 0;
  const suite = l.nom === 'porte' && l.etage > 1; if (l.nom === 'hall') elix = []; else { const M = man(H), b = M.prep.filter((k) => M.cave[k] > 0); if (!elix.length && b.length) { elix = b; for (const k of b) M.cave[k]--; M.prep = M.prep.filter((k) => M.cave[k] > 0); planifieU = b; } } OB.reset(suite); S = boit(OB.applique(L.stats(H))); h.jauge = 0;
  if (l.nom === 'porte') { if (!suite) H.essais++; l.obj = l.obj || objectifDe(H, H.essais); if (l.obj === 'tour') l.etage = l.etage || 1; fleaux = fleauxDe(l.rang, H.essais); nivZone = l.niv || niveauRang(l.rang); const g = H.essais * 7919 + l.rang; zone = l.obj === 'tour' ? tourMonde({ graine: g, porte: l.porte, etage: l.etage, haut: l.etage >= 5 }) : l.porte === 'foret' ? foret(g) : LIEUX[l.porte]({ graine: g, porte: true }); }
  else if (l.nom === 'abime') { H.essais++; const P = Object.keys(PORTES), q = P[Math.floor(random() * P.length)], g = H.essais * 131 + l.p; fleaux = fleauxDe(l.p < 4 ? 2 : l.p < 9 ? 5 : 8, H.essais); nivZone = nivAbime(l.p); zone = q === 'foret' ? foret(g) : LIEUX[q]({ graine: g, porte: true }); sansAutel(); zone.pnj = []; zone.titre = 'L’Abîme'; chrono = 0; l.deb = 0; }
  else if (l.nom === 'secret') { nivZone = max(15, nivForce() + 1); zone = tourMonde({ graine: l.boss.length * 7, porte: { cierges: 'bourg', sonneur: 'citadelle', dessous: 'marais' }[l.boss], etage: 9, haut: true }); zone.boss = l.boss; zone.titre = TYPES[l.boss].nom; zone.depart = { x: 0, z: -13 }; }
  else if (l.nom === 'terres') { H.essais++; l.obj = 'terres'; nivZone = nivTerres(); zone = terres({ graine: H.essais * 131 }); } else if (l.nom === 'histoire') { const c = CHAPITRES[l.chap - 1]; nivZone = c.niv; zone = LIEUX[c.lieu]({}); }
  else if (l.nom === 'defi') { const d = defiSemaine(); H.essais++; fleaux = d.fleaux; nivZone = d.niv; const g = d.n * 13; zone = d.porte === 'foret' ? foret(g) : LIEUX[d.porte]({ graine: g, porte: true }); sansAutel(); chrono = 0; h.tuesD = 0; }
  else if (l.nom === 'echo') { const b = ECHOS[l.boss][0]; nivZone = nivEcho(l.boss, l.n); zone = b === 'foret' ? foret(4242) : LIEUX[b]({}); sansAutel(); zone.apparitions = []; zone.pnj = []; zone.inter = zone.inter.filter((o) => o.id === 'retour'); zone.depart = { x: zone.arene.x, z: zone.arene.z + zone.arene.r - 3 }; } else { zone = hall(H.portes, H.chap); aile(zone, H, portail); }
  if (zone.nom !== 'hall' && zone.nom !== 'tour' && !zone.sobre) gothique(zone, hasard(H.essais * 7 + 3), zone.nom === 'terres' ? 1.9 : 1); sombre(zone); SANG.count = SANG.userData.n = 0;
  L.setMajeur(L.tauxMajeur(S.chance, l.nom === 'terres' ? H.monde || 0 : 0)); scene.add(zone.g);
  for (const p of zone.pnj) { const q = creePnj(p.k); q.g.position.set(p.x, 0, p.z); q.g.rotation.y = q.g.userData.r0 = p.r; zone.g.add(q.g); pnjs.push(q); zone.bloque(p.x, p.z, 0.45); zone.inter.push({ x: p.x, z: p.z, r: 2.2, id: 'pnj', k: p.k, nom: 'Parler à ' + NOMS[p.k].split(',')[0].replace('Un colporteur', 'lui') }); }
  if (l.nom === 'histoire') poseObjets();
  scene.background = new THREE.Color(zone.fond); scene.fog.color.set(zone.fond); hemi.color.set(zone.ciel[0]); hemi.groundColor.set(zone.ciel[1]); hemi.intensity = zone.ciel[2]; scene.environmentIntensity = zone.nom === 'hall' ? 0.22 : 0.18; soleil.color.set(zone.soleil[0]); soleil.intensity = zone.soleil[1];
  pts.forEach((p, i) => { const q = zone.lumieres[i]; p.intensity = 0; if (q) { p.color.set(q.c); p.distance = q.d; p.position.set(...q.p); p.userData = q; } else p.userData = {}; });
  fx.flocons.visible = !!zone.neige; const N = { 1: [0.95, 1, 1.15, 0.6], 2: [1.6, 0.6, 0.25, 1.3], 3: [1.0, 0.5, 0.16, 1.1], 4: [0.8, 1.3, 0.5, 0.25], 5: [1.4, 1.1, 0.6, 0.3], 6: [1.0, 0.7, 1.7, -0.5], 7: [1.7, 0.5, 0.35, -0.7] }[zone.neige]; if (N) { fx.un.k.value.set(N[0], N[1], N[2]); fx.un.vent.value = N[3]; }
  Object.assign(h, { rappel: 0, res: 100, x: zone.depart.x, z: zone.depart.z, ang: PI, inv: 1, att: 0, esq: 0, mort: 0, tourne: 0, incante: 0, cdE: 0, cd: [0, 0, 0], double: 0, harde: 3, obole: 0, dome: 0, voil: 0, calme: 9, buffs: {}, bond: null, rage: 0, cresc: 0, eventail: 0, abri: 0, fort: 0, cd: [0, 0, 0] }); h.pot = potMax(); h.charges = chMax(); h.pv = S.vieMax;
  for (const a of zone.apparitions) { ajouteE(a); if (a.t === 'loup' && fleaux.includes('meute') && !a.elite) ajouteE({ ...a, x: a.x + 0.8, z: a.z + 0.6 }); }
  if (fleaux.includes('colere')) ennemis.filter((e) => !e.elite && e.t !== 'renard' && e.t !== 'voleur').filter((_, i) => i % 6 === 0).forEach((e) => { const k = ennemis.indexOf(e); retireE(e); ennemis.splice(k, 1); ajouteE({ t: e.t, x: e.x, z: e.z, elite: true }); });
  if (l.nom === 'echo' || l.nom === 'secret') { bossSpawn = true; planifie(1.1, apparaitBoss); }
  if (l.nom !== 'echo') for (const e of [...ennemis]) if (!e.elite && !e.petit && !['renard', 'voleur', 'golem', 'mirage'].includes(e.t)) horde(e, 2);
  if (l.nom === 'abime') OB.peuple(13); if (l.nom === 'porte' || l.nom === 'terres') OB.prepare(l); if (planifieU.length) { const b = planifieU; planifieU = []; planifie(2.6, () => ui.prise('Tu bois : ' + b.map((k) => PLANTES[k].nom).join(', '), PLANTES[b[0]].c)); } repeuple(); { const C = lien(H), q = dispo(H); if (!C.vu && q.length && l.nom === 'hall') { C.vu = 1; C.a = q[0]; C.b = q.length > 1 ? q[q.length - 1] : null; S = boit(OB.applique(L.stats(H))); planifie(1.5, () => ui.annonce('Tes compagnons', 'Ils partent avec toi : Menu, puis Compagnons', 4)); } } CO.entre(); if (l.nom === 'hall') { const n = prets(H); if (n) planifie(1.2, () => ui.prise(n > 1 ? `${n} contrats à toucher` : 'Un contrat à toucher', '#ffb45a')); } A.ambiance(zone.ambiance); camPos(true); ui.nouvelleZone(); ui.hud(true); ecris();
}
function entre(l) {
  if (transition) return; transition = true; if (l.nom === 'porte') H.rang = l.rang; $('#voile').classList.add('on'); A.son.lance();
  setTimeout(() => { charge(l); pauseJeu(false); $('#voile').classList.remove('on'); transition = false; ui.annonce((l.nom === 'porte' && !(l.etage > 1)) ? OBJECTIFS[l.obj].nom : zone.titre, l.nom === 'porte' ? (l.etage > 1 ? (l.etage >= 5 ? 'Le boss t’attend' : '') : OBJECTIFS[l.obj].txt) : l.nom === 'terres' ? `${MONDES[H.monde || 0][0]} · ennemis de niveau ${nivZone}` : l.nom === 'histoire' ? `Chapitre ${l.chap}` : l.nom === 'defi' ? `Défi de la semaine · ${fleaux.map((f) => FLEAUX[f].nom).join(', ')}` : l.nom === 'echo' ? `Boss renforcé · palier ${l.n}` : l.nom === 'abime' ? `Palier ${l.p} · ennemis de niveau ${nivZone}` : l.nom === 'secret' ? 'Boss secret' : '', l.nom === 'porte' ? 4.2 : 2.4); }, 380);
}

/* ---------- Histoire ---------- */
const enCours = () => lieu.nom === 'histoire' && lieu.chap === H.chap;
const PRIS = ['page', 'engrenage', 'clef', 'lentille', 'livre'];
function poseObjets() {
  const c = CHAPITRES[lieu.chap - 1]; c.etapes.forEach((e, k) => {
    if (e.t !== 'objet') return; const passe = lieu.chap < H.chap || k < H.etape, act = enCours() && k === H.etape; if (!passe && !act && PRIS.includes(e.id)) return;
    zone.objets[e.id].forEach((p, i) => { const g = creeObjetQuete(e.id), fait = passe || (act && H.faits.includes(i)), o = { g, x: p.x, z: p.z, r: 2.2, id: 'quete', k, i, nom: e.nom, fait, t: 0 }; if (fait && PRIS.includes(e.id)) return; g.position.set(p.x, 0, p.z); g.rotation.y = e.id === 'sceau' || e.id === 'cage' ? 0 : i * 1.3; zone.g.add(g); if (!PRIS.includes(e.id)) { o.obs = zone.bloque(p.x, p.z, e.id === 'cage' ? 1.15 : 0.7); if (e.id === 'cage') o.r = 2.6; } if (g.userData.pnj && !fait) { const q = creePnj(g.userData.pnj); g.add(q.g); q.g.userData.r0 = 0; pnjs.push({ ...q, prison: o }); o.pnj = q; } if (fait) { g.userData.anim(1); } objs.push(o); zone.inter.push(o); });
  });
}
function avanceEtape() {
  const c = chapitre(), e = etape(); if (!c) return; H.etape++; H.faits = []; H.compte = 0; if (e.cadeau !== undefined) { const o = L.creeObjet(c.niv + 1, e.cadeau); prend(o); }
  if (H.chap === 1 && H.etape === 5 && !H.portes.foret) { H.portes.foret = 1; planifie(1.2, () => ui.annonce('Une porte s’ouvre au manoir', PORTES.foret.nom, 3.4)); }
  if (H.etape >= c.etapes.length) { H.chap++; H.etape = 0; const g = c.gain; if (g && !H.portes[g]) H.portes[g] = 1; H.bonusTal += 2; H.rangMax = max(H.rangMax, 1 + 2 * c.n); ui.finChapitre(c, CHAPITRES[H.chap - 1]); }
  // les objets de l'étape suivante apparaissent
  if (enCours() && etape() && etape().t === 'objet' && !objs.some((o) => o.k === H.etape)) { for (const o of objs) { zone.g.remove(o.g); if (o.obs) zone.obst = zone.obst.filter((q) => q !== o.obs); } zone.inter = zone.inter.filter((q) => q.id !== 'quete'); for (let i = pnjs.length - 1; i >= 0; i--) if (pnjs[i].prison) pnjs.splice(i, 1); objs.length = 0; poseObjets(); }
  repeuple(); A.son.niveau(); ui.hud(true); ecris();
}
// Étape de combat dans un lieu déjà nettoyé : les ennemis reviennent, loin du héros
function repeuple() {
  const e = etape(); if (!enCours() || !e || e.t !== 'tuer') return; const reste = ennemis.filter((q) => !q.mort && !q.d.boss && (!e.elite || q.elite)).length, m = e.n - H.compte - reste; if (m <= 0) return;
  const l = zone.apparitions.filter((a) => a.t !== 'renard' && hypot(a.x - h.x, a.z - h.z) > 13 && !ennemis.some((q) => !q.mort && hypot(q.x - a.x, q.z - a.z) < 3)).sort((a, b) => (b.elite ? 1 : 0) - (a.elite ? 1 : 0)); if (!l.length) return;
  for (let i = 0; i < m + (e.elite ? 0 : 2); i++) { const a = l[i % l.length]; ajouteE({ ...a, x: a.x + (i >= l.length ? 1.6 : 0), elite: e.elite || a.elite }); }
}
function faitObjet(o) {
  const e = etape(); if (!enCours() || !e || e.t !== 'objet' || o.k !== H.etape || o.fait) return; o.fait = true; H.faits.push(o.i); A.son.lanterne(); fx.anneau(o.x, o.z, 3, '#ffd890', 0.7); fx.part(o.x, 1.2, o.z, { n: 40, c: e.id === 'brasier' ? '#8a8a90' : e.id === 'sceau' ? '#7fe0ff' : '#ffd890', v: 2.5, vy: 3, r: 0.5, d: 1.1 });
  let k = 0; zone.anims.push((t, dt) => { if (k < 1) { k = min(1, k + dt * 1.2); o.g.userData.anim(k); } }); if (o.pnj) planifie(2.4, () => { fx.part(o.x, 1, o.z, { n: 26, c: '#ffd890', v: 1.5, r: 0.4 }); o.g.remove(o.pnj.g); }); gagneXp(20 * nivZone); H.eclats += 6 + nivZone;
  if (H.faits.length >= e.n) { ui.annonce(e.q.split(' : ')[0], e.bonus || '', 3.6); avanceEtape(); } else ui.annonce(`${H.faits.length} sur ${e.n}`, e.q, 1.6); sauve();
}
// Où aller maintenant ? Sert à la flèche et à la carte
function cibles() {
  if (lieu.nom === 'defi') return bossActif ? [] : h.tuesD >= 18 ? [zone.arene] : ennemis.filter((q) => !q.mort); if (lieu.nom === 'echo') return zone.sortie ? zone.inter.filter((q) => q.id === 'retour') : [];
  const e = etape(); if (lieu.nom === 'porte') return zone.sortie ? [] : OB.cibles(); if (lieu.nom === 'secret') return SP.cibles(); if (lieu.nom === 'abime') return bossSpawn ? zone.inter.filter((q) => q.id === 'retour') : h.jauge >= 100 ? [zone.arene] : ennemis.filter((q) => !q.mort && (q.elite || vivants().length < 12)); if (lieu.nom === 'terres') return bossActif ? [] : OB.cibles(); if (!e) return [];
  if (zone.nom === 'hall') return e.t === 'manoir' ? zone.inter.filter((q) => q.k === 'maud') : zone.inter.filter((q) => q.id === 'route');
  if (!enCours() || e.t === 'manoir') return zone.inter.filter((q) => q.id === 'retour'); if (e.t === 'parler') return zone.inter.filter((q) => q.k === e.pnj); if (e.t === 'objet') return objs.filter((q) => q.k === H.etape && !q.fait); if (e.t === 'boss') return bossActif ? [] : [zone.arene]; return ennemis.filter((q) => !q.mort && (!e.elite || q.elite));
}

/* ---------- Ennemis ---------- */
// Une horde : des ennemis plus frêles autour d'un meneur
function horde(e, n) { for (let i = 0; i < n; i++) { const a = random() * 6.28, r = 1.4 + random() * 1.8, q = ajouteE({ t: e.t, x: e.x + sin(a) * r, z: e.z + cos(a) * r, petit: 1 }); q.suit = e.suit; q.etat = e.etat; q.vise = e.vise; q.biome = e.biome; } SP.escorte(e, nivZone); }
function ajouteE(a) {
  const d = TYPES[a.t], R = a.t === 'reflet' ? creeReflet() : creeBete(a.t, a.biome || zone.biome, !!a.elite, !!a.petit), n = d.boss && lieu.nom === 'histoire' ? CHAPITRES[lieu.chap - 1].nivBoss : nivZone + (d.boss && lieu.nom !== 'echo' ? 1 : 0);
  let m = Math.pow(1.22, n - 1); if (a.elite) m *= 3.1; if (a.petit) m *= 0.36; if (d.boss && lieu.nom === 'echo') m *= 1.35; const pv = round(d.pv * m);
  const e = { t: a.t, d, R, x: a.x, z: a.z, ang: random() * 6, pv, pvM: pv, pvA: pv, niv: n, elite: !!a.elite, deg: d.deg * Math.pow(1.155, n - 1) * (a.elite ? 1.25 : a.petit ? 0.5 : 1), petit: !!a.petit, vit: d.vit * (a.petit ? 0.9 + random() * 0.25 : 1), etat: 'dort', tE: 0, cd: 0.6 + random(), acte: null, stun: 0, lent: 0, feu: 0, gelN: 0, flash: 0, kx: 0, kz: 0, mort: 0, dx: 0, dz: 0, ry: R.rayon * (a.elite ? 1.28 : 1), v: 0, trait: null, phase: 1, ph: random() * 9, invoque: a.invoque };
  if (d.boss && lieu.nom === 'echo') { e.vit *= 1.12; e.echo = lieu.n; }
  e.nom = (NOMS_BIOME[a.biome || zone.biome] || {})[a.t] || d.nom;
  if (e.elite) { const k = Object.keys(TRAITS); e.trait = k[Math.floor(random() * k.length)]; if (e.trait === 'veloce') e.vit *= 1.45; e.nom += ' · ' + TRAITS[e.trait]; }
  if (d.ech) { R.g.scale.multiplyScalar(d.ech); e.ry *= d.ech; R.h *= d.ech; } if (a.petit) { R.g.scale.setScalar(0.84 + random() * 0.12); e.ry *= 0.85; } zone.corrige(e, e.ry); R.g.position.set(e.x, 0, e.z); scene.add(R.g); ennemis.push(e); return e;
}
// Le Reflet : le héros lui-même, vidé de ses couleurs
function creeReflet() {
  const M = creeHeros(); M.habille(H.classe ? CLASSES[H.classe] : null, H.fille); M.equipe(H.equip); M.g.scale.setScalar(1.45); M.g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); M.mat.color.setRGB(0.42, 0.3, 0.72);
  return { type: 'reflet', heros: M, g: M.g, mat: M.mat, h: 2.7, rayon: 0.7 };
}
function animeE(R, t, v, a, mort, dt) {
  if (!R.heros) return animeBete(R, t, v, a, mort); const M = R.heros, E = M.etat; if (a && a.nom !== R.an) { R.an = a.nom; E.coup = (E.coup + 1) % 3; } if (!a) R.an = null;
  if (a && a.nom === 'coup') { E.dureeAtt = 1; E.attaque = a.p < 0.75 ? 0.8 : max(0.01, 1 - (0.24 + (a.p - 0.75) * 3)); } M.anime(t, a && a.nom === 'coup' ? 0 : dt, { vit: v, mort, incante: a && a.nom !== 'coup' ? 1 : 0 }); M.mat.userData.u.uFlash.value.r += 0.015; M.mat.userData.u.uFlash.value.b += 0.045;
}
const retireE = (e) => { scene.remove(e.R.g); e.R.g.traverse((o) => { if (o.geometry && !o.geometry.userData.garde) o.geometry.dispose(); }); e.R.mat.dispose(); };
const coulDeg = { n: '#fff4dc', c: '#ffd23f', f: '#ff9a4a', g: '#9fe4ff', e: '#b9c9ff', v: '#b8f05a' };
// Multiplicateur de dégâts selon la cible et les pouvoirs portés
function force(e) { const p = S.pouvoirs; let k = 1; if (e.elite) k *= 1 + S.elite / 100; const v = e.pv / e.pvM; if (p.has('bourreau') && v < 0.3) k *= 1.8; if (p.has('geant') && v > 0.8) k *= 1.6; if (p.has('rage')) k *= 1 + 0.8 * (1 - h.pv / S.vieMax); if (h.obole) k *= 1 + h.obole * 0.02; if (p.has('collection')) k *= 1 + 0.06 * p.size;
  const c = S.cles, b = h.buffs; if (b.cri > 0) k *= 1.35; if (b.avatar > 0) k *= 1.5; if (b.ours > 0) k *= 1.4; if (h.rage) k *= 1 + 0.08 * h.rage; if (h.ensT > 0) k *= 1.7; if (h.fort > 0) k *= 1.25; if (e.maudit > 0) k *= 1.25; if (e.fele > 0) k *= 1.25;
  if (c.size) { const st = e.stun > 0 || e.lent > 0; if (st && c.has('m_givre')) k *= 1.4; if (st && c.has('a_piege')) k *= 1.45; if (c.has('a_oeil') && hypot(e.x - h.x, e.z - h.z) > 6) k *= 1.5; if (c.has('p_lumiere') && h.pv >= S.vieMax) k *= 1.2; if (c.has('d_bete')) k *= 1 + 0.06 * invocs.length + (b.ours > 0 ? 0.15 : 0); }
  return k; }
function blesse(e, m, o = {}) {
  const tue = ADM.on && (o.adm || (ADM.tue && !o.petit)); if (e.mort || (e.inv > 0 && !tue)) return 0;
  if (e.etat === 'dort') reveilleE(e);
  let k = m * (0.92 + random() * 0.16) * force(e); if (e.faille > temps) k *= 1.25; if (h.ireT > temps) k *= 1.3; const froid = o.direct && S.pouvoirs.has('sangfroid') && h.calme > 4; const neuf = !e.vuH; e.vuH = 1; const sang = neuf && S.cles.has('s_ombre') && !o.petit, crit = !o.pasCrit && (froid || o.sur || sang || h.voil > 0 || h.buffs.fumee > 0 || random() * 100 < S.crit); if (crit) k *= (1 + S.dcrit / 100) * (froid || sang ? 2 : 1); if (neuf && S.pouvoirs.has('sansnom') && !o.petit) k *= 3; if (froid) h.calme = 0;
  if (e.t === 'garde' && !e.stun && !e.acte && o.direct && abs(ecartA(atan2(h.x - e.x, h.z - e.z), e.ang)) < 1) { k *= 0.45; if (random() < 0.4) fx.texte(e.x, 2.4, e.z, 'Paré', { c: '#c9d2e2', e: 0.8 }); }
  if (e.d.spec) k *= SP.recu(e, o); if (e.d.boss) k *= 1 + S.boss / 100; k = max(1, round(k)); if (tue) k = Math.ceil(e.pv) + 1; e.pv -= k; e.flash = 1;
  fx.texte(e.x, e.R.h * (e.elite ? 1.2 : 1) * 0.85, e.z, L.court(k), { c: coulDeg[crit ? 'c' : o.el || 'n'], e: crit ? 1.55 : o.petit ? 0.8 : 1 });
  const c = { cendre: '#ff8a4a', bourg: '#d9b457', marais: '#a8d06a', citadelle: '#e8dcc0', verre: '#a8f0e8', encre: '#5a6aa8' }[zone.biome] || (e.t === 'ecorce' ? '#c99a6a' : '#bfe6ff'); fx.part(e.x, e.R.h * 0.5, e.z, { n: crit ? 12 : 6, c, v: 3.4, vy: 2.6, r: 0.25, d: 0.45, t: 0.2 });
  if (!o.muet) { A.son[crit ? 'crit' : 'touche'](); if (crit) { gel = max(gel, 0.05); secousse = max(secousse, 0.18); } }
  if (o.recul && !e.d.boss) { const f = o.recul * (e.elite || e.t === 'golem' ? 0.35 : 1), a = atan2(e.x - h.x, e.z - h.z); e.kx += sin(a) * f; e.kz += cos(a) * f; if (e.acte && !e.elite && e.t !== 'golem' && random() < 0.35) annule(e); }
  if (crit && S.pouvoirs.has('plume') && !o.petit && (e.encre = (e.encre || 0) + 1) >= 5) { e.encre = 0; planifie(0.1, () => explose(e.x, e.z, 3, '#5affa0', S.att * 5, { petit: 1, pasCrit: 1 })); }
  if (crit && !o.petit) RU.don('tak');
  if (crit) { if (S.pouvoirs.has('fissure')) e.fele = 4; if (S.cles.has('s_lames')) for (let i = 0; i < 3; i++) h.cd[i] = max(0, h.cd[i] - 0.4); if (S.cles.has('d_tempete') && !o.chaine && o.el !== 'e' && random() < 0.34) { const q = e; planifie(0.05, () => { if (!q.mort) foudre(q, S.att * 1.1); }); } }
  if (o.lent) e.lent = max(e.lent, o.lent); if (o.saigne) { e.saigne = 4; e.saigneD = max(e.saigneD || 0, o.saigne); } if (o.brule) { e.feu = max(e.feu, o.brule); }
  if (o.direct) {
    if (S.vol) soigne(S.vol, true); if (S.feu) e.feu = 2; if (S.givre) e.lent = max(e.lent, 1.8);
    if (S.pouvoirs.has('serre') && ++e.gelN >= 5) { e.gelN = 0; e.stun = max(e.stun, e.d.boss ? 0.7 : 2); annule(e); A.son.givre(); fx.part(e.x, 1, e.z, { n: 22, c: '#9fe4ff', v: 2.5, r: 0.5, d: 0.8 }); }
    if (crit && S.pouvoirs.has('saignee')) { e.saigne = 4; e.saigneD = max(e.saigneD || 0, S.att * 0.3); }
    if (crit && S.pouvoirs.has('orage') && !o.chaine) { let a = e; const vus = new Set([e]); A.son.orage(); for (let i = 0; i < 3; i++) { const b = proche(a.x, a.z, 5.5, vus); if (!b) break; vus.add(b); fx.eclair(a, b); blesse(b, S.att * 0.6, { el: 'e', petit: 1, muet: 1, pasCrit: 1 }); a = b; } }
  }
  if (e.pv <= 0) meurt(e); return k;
}
const annule = (e) => { if (e.acte) { for (const m of e.acte.mk || []) fx.retire(m); e.acte = null; e.cd = max(e.cd, 0.5); } };
const vivants = () => ennemis.filter((e) => !e.mort);
function proche(x, z, r, sauf) { let b = null, m = r; for (const e of ennemis) { if (e.mort || (sauf && sauf.has(e)) || e.repos) continue; const d = hypot(e.x - x, e.z - z) - e.ry; if (d < m) { m = d; b = e; } } return b; }
function zoneDeg(x, z, r, m, o = {}) { let n = 0; if (zone.murGlace && !o.petit) briseMur(x, z, r); for (const e of vivants()) if (hypot(e.x - x, e.z - z) < r + e.ry) { blesse(e, m, o); if (o.stun) { e.stun = max(e.stun, e.d.boss ? 0.35 : o.stun); annule(e); } n++; } return n; }
function reveilleE(e) { e.etat = 'chasse'; if (e.d.boss) { lanceBoss(e); return; } for (const o of ennemis) if (o.etat === 'dort' && !o.d.boss && hypot(o.x - e.x, o.z - e.z) < 4.5) o.etat = 'chasse'; }

function meurt(e) {
  e.mort = 0.001; annule(e); if (!e.d.boss) { const g = atan2(e.x - h.x, e.z - h.z), f = (e.petit ? 11 : 7) * (0.7 + random() * 0.6); e.kx = sin(g) * f; e.kz = cos(g) * f; e.vol = e.t === 'golem' ? 0 : 0.5 + random() * 0.7; } tache(e.x, e.z, e.ry * (e.d.boss ? 2.2 : 1.1) + 0.2); fx.part(e.x, 0.9, e.z, { n: e.petit ? 10 : 22, c: '#8a0c10', v: 3.4, vy: 3.4, r: 0.3, d: 0.6, t: 0.28 }); const po = S.pouvoirs, cl = S.cles; if (!e.d.boss) { corpsL.push({ x: e.x, z: e.z, t: 7 }); if (corpsL.length > 9) corpsL.shift(); }
  if (e.d.spec) SP.mort(e); if (lieu.nom === 'abime' && !e.d.boss && !e.invoque && !bossSpawn) h.jauge = min(100, h.jauge + (e.elite ? 4.5 : e.d.spec ? 2 : e.petit ? 0.6 : 1.3)); if (po.has('glas') && !e.d.boss && (h.glas = (h.glas || 0) + 1) >= 10) { h.glas = 0; fx.anneau(h.x, h.z, 9, '#ffd86a', 0.7); A.son.brame(); for (const o of vivants()) if (hypot(o.x - h.x, o.z - h.z) < 9) blesse(o, o.d.boss ? S.att * 6 : o.pvM * 0.3, { petit: 1, muet: 1, pasCrit: 1 }); }
  if (!e.invoque) RU.don('mor'); evt('tuer', { type: e.t, spec: !!e.d.spec }); if (e.elite) evt('elite'); if (lieu.nom === 'defi' && !e.d.boss && !e.invoque && !bossSpawn) { h.tuesD++; if (h.tuesD === 18) ui.annonce('Le boss t’attend', 'Suis la flèche jusqu’à l’arène', 2.4); }
  if (cl.has('m_brasier') && !e.d.boss) planifie(0.1, () => explose(e.x, e.z, 2.9, '#ff8a3a', S.att * 1.2, { el: 'f', petit: 1, muet: 1, brule: 2 })); if (cl.has('n_os')) for (let i = 0; i < 3; i++) allie('#e8dfc8', e.x, e.z, i * 2.1 + random(), S.att * 0.6, 12, 1.6); if (cl.has('n_morts') && !e.d.boss && random() < 0.25) invoque('squelette', 1, 12, 0.5, { x: e.x, z: e.z }); if (po.has('obole')) h.obole = min(20, h.obole + 1); if (po.has('chasse')) h.chasse = 4; if (po.has('moisson')) for (let i = 0; i < 3; i++) h.cd[i] = max(0, h.cd[i] - 1);
  if (po.has('marque')) { const m = min(e.pvM * 0.15, S.att * 6); fx.anneau(e.x, e.z, 3, '#ffb04a', 0.35); planifie(0.08, () => zoneDeg(e.x, e.z, 2.9, m, { petit: 1, muet: 1, pasCrit: 1, el: 'f' })); } if (po.has('follet')) { const c = proche(e.x, e.z, 14, new Set([e])); if (c) allie('#9fffd0', e.x, e.z, atan2(c.x - e.x, c.z - e.z), S.att * 1.2, 11, 2.2); }
  { const q = etape(); if (enCours() && q && q.t === 'tuer' && !e.d.boss && !e.invoque && (!q.elite || e.elite)) { H.compte++; if (H.compte >= q.n) { ui.annonce('Objectif atteint', '', 2); avanceEtape(); } } } const b = e.d.boss; A.son.mort(); fx.part(e.x, 0.8, e.z, { n: b ? 90 : 20, c: { cendre: '#ff7a3a', bourg: '#d9b457', marais: '#9fce5a', citadelle: '#ffe2a0', verre: '#a8f0e8', encre: '#5affa0' }[zone.biome] || '#cfeaff', v: b ? 7 : 3, vy: 4, r: e.ry, d: b ? 1.6 : 0.7, t: 0.3 });
  gagneXp(round(e.d.xp * Math.pow(1.24, e.niv - 1) * (e.elite ? 3 : e.petit ? 0.4 : 1)));
  if (S.pouvoirs.has('eclats')) { fx.anneau(e.x, e.z, 3, '#8fdcff', 0.35); A.son.givre(); const m = S.att * 0.9; setTimeout(() => { if (!pause) zoneDeg(e.x, e.z, 2.8, m, { el: 'g', muet: 1, petit: 1 }); }, 60); }
  if (S.pouvoirs.has('aube') && ++h.aube >= 12) { h.aube = 0; fx.anneau(h.x, h.z, 10, '#ff9ac8', 0.9); fx.anneau(h.x, h.z, 7, '#ffd08a', 0.7); A.son.nova(); secousse = 0.5; zoneDeg(h.x, h.z, 9, S.att * 5, { stun: 1 }); }
  if (fleaux.includes('eclats') && !b && !e.invoque) { fx.danger(e.x, e.z, 2.1, 0.9); planifie(0.9, () => { fx.anneau(e.x, e.z, 2.2, '#ff7a5a', 0.3); if (hypot(h.x - e.x, h.z - e.z) < 2.1) subit(e.deg * 0.9, e.niv); }); }
  if (!e.invoque) gemmesDe(e); if (b) return finBoss(e);
  if (e.invoque) return;
  const bonus = S.chance + (lieu.nom === 'terres' ? MONDES[H.monde || 0][2] + 20 : lieu.nom === 'porte' ? chanceRang(H.rang) : lieu.nom === 'abime' ? chanceAbime(lieu.p) : 20);
  if (e.t === 'voleur') { ui.annonce('Chapardeur rattrapé', '', 1.4); for (let i = 0; i < 3; i++) lache(e, L.creeObjet(nivZone + (i ? 0 : 1), L.tireRarete(bonus + 80, i ? 1 : 2))); H.eclats += 8 + round(nivZone / 2); orbe(e, 'vie'); return; }
  if (e.t === 'renard') { ui.annonce('Renard-lanterne', 'Il te laisse son trésor', 2); lache(e, L.creeObjet(nivZone + 1, 3)); for (let i = 0; i < 3; i++) lache(e, L.creeObjet(nivZone, L.tireRarete(bonus, 2))); H.eclats += 25; return; }
  if (e.elite) { for (let i = 0; i < 2; i++) lache(e, L.creeObjet(nivZone + (random() < 0.5 ? 1 : 0), L.tireRarete(bonus + 60, i ? 1 : 2))); if (lieu.obj === 'cles') orbe(e, 'cle'); orbe(e, 'pot'); orbe(e, 'eclat'); }
  else if (e.petit) { if (random() < 0.06) lache(e, L.creeObjet(max(1, nivZone - 1), L.tireRarete(bonus))); if (random() < 0.07) orbe(e, 'vie'); if (random() < 0.09) orbe(e, 'eclat'); }
  else { if (random() < 0.2 + (e.t === 'golem' ? 0.5 : 0)) lache(e, L.creeObjet(max(1, nivZone - (random() < 0.4 ? 1 : 0)), L.tireRarete(bonus))); if (random() < 0.16) orbe(e, 'vie'); if (random() < 0.22) orbe(e, 'eclat'); if (lieu.obj === 'cles' && random() < 0.03) orbe(e, 'cle'); }
}
function gagneXp(n) { H.xp += n; while (H.xp >= L.xpPour(H.niv)) { H.xp -= L.xpPour(H.niv); H.niv++; maj(); h.pv = S.vieMax; A.son.niveau(); fx.anneau(h.x, h.z, 4, '#ffd98a', 0.8); fx.part(h.x, 0.3, h.z, { n: 40, c: '#ffd98a', v: 1.4, vy: 5, r: 0.6, d: 1.1, g: 2 }); ui.annonce(`Niveau ${H.niv}`, '+1 point de talent, à placer dans le Sac', 2); } sauve(); }

/* ---------- Butin ---------- */
function lache(src, o) { const m = creeButin(o), a = random() * 6.28, r = 0.9 + random() * 1.3, b = { o, m, x: src.x, z: src.z, tx: src.x + sin(a) * r, tz: src.z + cos(a) * r, t: 0 }; const q = { x: b.tx, z: b.tz }; zone.corrige(q, 0.5); b.tx = q.x; b.tz = q.z; scene.add(m); butins.push(b); setTimeout(() => A.son.butin(o.rar), 260); if (o.rar === 3 && L.majeurs(o) > 1) { ui.annonce('★'.repeat(L.majeurs(o)), o.nom, 2.4, '#ffd84f'); fx.anneau(src.x, src.z, 6, '#ffd84f', 0.9); } if (o.rar === 4) { lent = 1.6; secousse = 0.7; ui.annonce('Mythique !', o.nom, 4, '#ff8fc4'); fx.anneau(src.x, src.z, 9, '#ff6fb1', 1.2); } }
const enleveB = (b) => { scene.remove(b.m); b.m.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); };
function prend(o, muet) { if (o.pouvoir) H.decouv[o.pouvoir] = (H.decouv[o.pouvoir] || 0) + 1; if (o.rar <= H.autoRec && !o.pouvoir && L.majeurs(o) < 2) { H.eclats += L.recyclage(o); if (!muet) ui.prise(`+${L.recyclage(o)} éclats`, '#9fd8ff'); } else { o.neuf = 1; H.sac.unshift(o); if (!muet) ui.prise(o.nom, L.RARETES[o.rar].coul); } sauve(); }
const ORB = { vie: [0xff4a4a, 2.2], pot: [0xff5a7a, 2.6], eclat: [0x7fd4ff, 1.8], cle: [0xffc04a, 2.8] }, gOrb = { vie: new THREE.SphereGeometry(0.14, 10, 8), pot: new THREE.CapsuleGeometry(0.12, 0.16, 4, 8), eclat: new THREE.OctahedronGeometry(0.16), cle: new THREE.TorusKnotGeometry(0.14, 0.045, 40, 6) };
// Gemmes et runes au sol
function gemme(s, k) { orbe(s, estRune(k) ? 'rune' : 'gem', k); }
function gemmesDe(e) { const b = e.d.boss, riche = lieu.nom === 'terres' || lieu.nom === 'abime' ? 1.5 : 1, r = random(); if (b) { const n = 2 + (random() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) gemme(e, gemmeAuHasard(e.niv)); if (e.niv >= 10) { if (!H.runeVu) { H.runeVu = 1; gemme(e, 'r_mor'); gemme(e, 'r_igna'); planifie(5, () => ui.annonce('Tes premières runes', 'Sac, puis Gemmes et runes', 3.5)); } else if (random() < 0.35 * riche) gemme(e, runeAuHasard()); } return; } if (r < (e.elite ? 0.4 : e.petit ? 0.008 : 0.03) * riche) gemme(e, gemmeAuHasard(e.niv)); else if (e.elite && H.runeVu && r > 1 - 0.07 * riche) gemme(e, runeAuHasard()); }
Object.assign(ORB, { gem: [0xffffff, 1.7], rune: [0xffffff, 1.6] }); Object.assign(gOrb, { gem: GEO.gem, rune: GEO.rune });
function orbe(s, k, q) { const m = new THREE.Mesh(gOrb[k], new THREE.MeshBasicMaterial({ color: new THREE.Color(q ? coulG(q) : ORB[k][0]).multiplyScalar(ORB[k][1]) })); if (k === 'rune') m.geometry.computeBoundingSphere(); m.position.set(s.x, 1, s.z); scene.add(m); const a = random() * 6.28; orbes.push({ m, k, q, x: s.x, z: s.z, vx: sin(a) * 3, vz: cos(a) * 3, y: 1, vy: 4, t: 0 }); }
function soigne(n, muet) { if (h.mort) return; n *= 1 + S.potion / 100; if (fleaux.includes('soif')) n *= 0.5; const a = h.pv; h.pv = min(S.vieMax, h.pv + n); if (!muet && h.pv - a >= 1) fx.texte(h.x, 2, h.z, '+' + L.court(h.pv - a), { c: '#8ff0a4' }); }
const planif = []; const planifie = (d, f) => planif.push({ t: d, f, z: zone });

/* ---------- Héros : coups reçus et actions ---------- */
function subit(d, n, o = {}) {
  if (h.mort || (h.inv > 0 && !o.sur) || h.dome > 0 || h.bond || h.buffs.fumee > 0 || pause || (ADM.on && ADM.inv)) return false; const po = S.pouvoirs, cl = S.cles; if (po.has('dedans') && !o.sur && random() < 0.25) { fx.texte(h.x, 2.1, h.z, 'À travers', { c: '#d8a8ff' }); h.inv = 0.4; return false; }
  if (po.has('rempart') && h.bouclier <= 0 && !o.sur) { h.bouclier = 9; h.inv = 0.6; fx.anneau(h.x, h.z, 2.4, '#9fd8ff', 0.4); fx.texte(h.x, 2.2, h.z, 'Bloqué', { c: '#9fd8ff' }); A.son.givre(); return false; }
  let k = max(1, round(d * OB.degE * (0.9 + random() * 0.2) * (1 - L.reduction(S.armure, n)) * (1 - S.resi / 100) * (h.buffs.avatar > 0 ? 0.6 : 1) * (h.buffs.ours > 0 ? 0.7 : 1) * (h.abri > 0 ? 0.75 : 1))); if (o.frac) k = round(S.vieMax * o.frac); if (po.has('creance')) k = min(k, round(S.vieMax * 0.2)); h.calme = 0; if (!o.sur) h.obole = 0;
  if (cl.has('g_roc') && !o.sur) { h.rage = min(5, h.rage + 1); h.rageT = 6; } if (cl.has('d_terre') && !o.sur) zoneDeg(h.x, h.z, 3, S.att * 2, { lent: 3, petit: 1 });
  if (po.has('epines') && !o.sur) { fx.anneau(h.x, h.z, 3.4, '#8fce5a', 0.35); zoneDeg(h.x, h.z, 3.2, S.att * 1.5, { recul: 5 }); } h.pv -= k; h.touche = 1; h.inv = max(h.inv, o.sur ? 0 : 0.55);
  fx.texte(h.x, 2.1, h.z, '-' + L.court(k), { c: '#ff7a70', e: 1.1 }); if (!o.sur) { A.son.blesse(); secousse = max(secousse, 0.25); } const v = $('#vignette'); v.classList.add('mal'); clearTimeout(v.t); v.t = setTimeout(() => v.classList.remove('mal'), 130);
  if (po.has('miroirs') && !o.sur) for (let i = 0; i < 10; i++) allie('#a8f0e8', h.x, h.z, i * 0.628, S.att * 0.9, 13, 0.7); if (h.pv > 0 && h.pv < S.vieMax * 0.3 && po.has('marquepage') && !(h.mpT > temps)) { h.mpT = temps + 45; h.pv = round(S.vieMax * 0.8); h.inv = 1; fx.anneau(h.x, h.z, 5, '#5affa0', 0.7); A.son.nova(); ui.annonce('Page précédente', '', 1.3); }
  if (h.pv > 0 && h.pv < S.vieMax * 0.35 && po.has('voute') && h.domeCd <= 0) { h.domeCd = 40; h.dome = 3; fx.anneau(h.x, h.z, 4, '#ffd890', 0.8); A.son.nova(); }
  if (h.pv <= 0 && po.has('ens_veilleur') && h.veilleT <= 0) { h.veilleT = 90; h.pv = S.vieMax; h.inv = 1.5; fx.anneau(h.x, h.z, 6, L.VERT, 0.9); A.son.nova(); ui.annonce('Le Veilleur veille', '', 1.4); }
  if (h.pv <= 0) { if (S.pouvoirs.has('sursis') && h.sursis <= 0) { h.sursis = 60; h.pv = round(S.vieMax * 0.4); h.inv = 1.5; fx.anneau(h.x, h.z, 5, '#ffd98a', 0.7); A.son.nova(); ui.annonce('Sursis', '', 1.2); zoneDeg(h.x, h.z, 4, S.att, { stun: 1.2 }); } else { h.pv = 0; h.mort = 0.001; lent = 0.7; A.son.defaite(); cmd.att = false; setTimeout(() => ui.defaite(), 1500); } }
  if (h.pv > 0) RU.don('oum');
  return true;
}
const cible = (r) => proche(h.x, h.z, r);
function attaque() {
  if (h.att > 0 || h.esq > 0 || h.mort || h.tourne > 0 || h.incante > 0) return; const B = h.buffs, loin = S.tir && !(B.ours > 0), d = 1 / S.parSec / (h.chasse > 0 ? 1.3 : 1) / (1 + 0.03 * h.cresc) / (S.cles.has('g_sang') && h.pv < S.vieMax * 0.5 ? 1.3 : 1); h.attD = d; h.att = d; h.frappe = false; h.combo = h.comboT > 0 ? (h.combo + 1) % 3 : 0; h.comboT = d + 0.45;
  if (loin) { const c = cible(S.portee + 1); if (c) h.ang = atan2(c.x - h.x, c.z - h.z); else viseMur(); h.dash = 0; HM.etat.attaque = HM.etat.dureeAtt = d; HM.etat.coup = h.combo; return; }
  const c = cible(porteeM() + 3.2); if (c) h.ang = atan2(c.x - h.x, c.z - h.z); const e = c ? hypot(c.x - h.x, c.z - h.z) - c.ry : 9, el = c ? max(0, min(3.0, e - porteeM() * 0.62)) : 0.35; h.dx = sin(h.ang) * el / (d * 0.4); h.dz = cos(h.ang) * el / (d * 0.4); h.dash = d * 0.4;
  HM.etat.attaque = HM.etat.dureeAtt = d; HM.etat.coup = h.combo; A.son.coupe();
}
const porteeM = () => (h.buffs.ours > 0 ? 3.1 : S.tir ? 2.6 : S.portee) * (h.buffs.avatar > 0 ? 1.25 : 1);
const viseMur = () => { const w = zone.murGlace; if (w && w.pv > 0 && hypot(w.x - h.x, w.z - h.z) < 9) h.ang = atan2(w.x - h.x, w.z - h.z); };
function briseMur(x, z, r) { const w = zone.murGlace; if (!w || w.pv <= 0 || hypot(w.x - x, w.z - z) > r + 1.5) return; w.pv--; A.son.givre(); secousse = 0.2; fx.part(w.x, 1.2, w.z, { n: 16, c: '#aee8ff', v: 3, r: 1.2, d: 0.7 }); if (w.pv <= 0) { zone.obst = zone.obst.filter((o) => !w.obs.includes(o)); zone.g.remove(w.m); A.son.choc(); fx.part(w.x, 1.2, w.z, { n: 60, c: '#cff2ff', v: 5, vy: 4, r: 1.4, d: 1.2, t: 0.35 }); ui.annonce('Passage secret', '', 1.8); } else w.m.scale.multiplyScalar(0.93); }
// Effets déclenchés par un coup de base qui touche
function surCoup(e, m) {
  const c = S.cles; h.nbTouche = (h.nbTouche || 0) + 1; const n = h.nbTouche; if (!e.mort) { if (S.feu) blesse(e, S.feu, { el: 'f', petit: 1, muet: 1, pasCrit: 1 }); if (S.givre && !e.mort) blesse(e, S.givre, { el: 'g', petit: 1, muet: 1, pasCrit: 1 }); }
  if (h.buffs.ours > 0 && h.oursSoin) soigne(S.vieMax * 0.03, true); if (S.pouvoirs.has('ens_meute') && n % 3 === 0) allie('#aaffdd', h.x, h.z, h.ang, S.att * 0.9, 14, 1.4); if (!c.size) return;
  if (c.has('g_sang') && h.pv < S.vieMax * 0.5) soigne(S.vieMax * 0.01, true); if (c.has('p_lumiere')) soigne(S.vieMax * 0.008, true); if (c.has('e_danse')) { h.cresc = min(10, h.cresc + 1); h.crescT = 2; }
  if (c.has('e_lune') && n % 5 === 0) pilierL(e.x, e.z, 1.7, S.att * 1.8, '#bfd8ff', 0); if (c.has('p_marteau') && n % 8 === 0 && !e.mort) { fx.anneau(e.x, e.z, 1.8, '#ffc070', 0.35); blesse(e, m, { muet: 1 }); if (!e.mort) { e.stun = max(e.stun, e.d.boss ? 0.35 : 0.9); annule(e); } }
  if (c.has('s_poison') && !e.mort) { e.venin = min(5, (e.venin || 0) + 1); e.veninT = 4; }
}
function tirBase(m, fin) {
  const n = h.eventail > 0 ? 3 : 1; if (h.eventail > 0) h.eventail--; const f = S.tir, ar = H.equip.arme, C = CLASSES[H.classe], c = ar && ar.rar >= 2 ? L.RARETES[ar.rar].coul : S.feu ? '#ffb070' : S.givre ? '#9fdcff' : f === 'orbe' ? C ? C.br[2].c : '#c8b8ff' : '#f0e8c8'; A.son[f === 'orbe' ? 'lance' : 'coupe']();
  for (let i = 0; i < n; i++) lance({ f: f === 'carreau' ? 'carreau' : f, c, a: h.ang + (i - (n - 1) / 2) * 0.2, m: m / S.att, v: f === 'orbe' ? 20 : 27, d: (S.portee + 1.5) / (f === 'orbe' ? 20 : 27), r: f === 'orbe' ? 0.62 : 0.52, t: fin ? 1.45 : 1, arret: !fin, base: 1, recul: fin ? 5 : 2, muet: i > 0 });
  const w = zone.murGlace; if (w && w.pv > 0 && hypot(w.x - h.x, w.z - h.z) < 9 && abs(ecartA(atan2(w.x - h.x, w.z - h.z), h.ang)) < 0.3) planifie(0.3, () => briseMur(w.x, w.z, 0));
}
function frappe() {
  h.frappe = true; h.nbAtt++; h.res = min(100, h.res + (cible(porteeM() + 1.5) ? 9 : 3)); const loin = S.tir && !(h.buffs.ours > 0); const ar = H.equip.arme, co = ar && ar.rar >= 2 ? L.RARETES[ar.rar].coul : S.feu ? '#ffb070' : S.givre ? '#9fdcff' : '#e8f0ff', fin = h.combo === 2, tour = fin && S.cles.has('g_lame'), r = porteeM() * (fin ? 1.12 : 1), la = tour ? 6.25 : h.buffs.ours > 0 ? 3.3 : fin ? 3.0 : 2.3;
  if (!loin) fx.arc(h.x, h.z, h.ang, r + 0.25, h.buffs.ours > 0 ? '#ffb070' : co, h.combo === 1 ? -1 : 1, la, 0.24); let m = S.att * (fin ? 1.5 : 1) * (tour ? 1.5 : 1); if (h.elan) { m *= 2.5; h.elan = false; fx.anneau(h.x, h.z, 2, '#ffe28a', 0.3); } let n = 0; if (loin) { tirBase(m, fin); n = cible(S.portee) ? 1 : 0; }
  else for (const e of vivants()) { if (e.repos) continue; const d = hypot(e.x - h.x, e.z - h.z) - e.ry; if (d < r && (d < 0.35 || abs(ecartA(atan2(e.x - h.x, e.z - h.z), h.ang)) < la / 2 + 0.25)) { blesse(e, m, { recul: fin ? 6 : 2.6, direct: 1, muet: n > 1 }); surCoup(e, m); n++; } }
  if (h.buffs.avatar > 0 && S.pouvoirs.has('c_avatar') && n) { fx.anneau(h.x, h.z, 3.6, '#ffd890', 0.35); zoneDeg(h.x, h.z, 3.4, S.att * 0.7, { petit: 1, muet: 1 }); }
  const po = S.pouvoirs, ci = cible(S.portee + 2.5), px = h.x + sin(h.ang) * 2.2, pz = h.z + cos(h.ang) * 2.2;
  if (n && po.has('jumeau') && random() < 0.25) planifie(0.09, () => { if (loin) return tirBase(m * 0.8, false); fx.arc(h.x, h.z, h.ang, r + 0.1, '#fff', -1, la, 0.2); for (const e of vivants()) if (hypot(e.x - h.x, e.z - h.z) - e.ry < r && abs(ecartA(atan2(e.x - h.x, e.z - h.z), h.ang)) < la / 2 + 0.25) blesse(e, m * 0.8, { muet: 1 }); });
  if (po.has('meteore') && h.nbAtt % 8 === 0 && ci) meteore(ci.x, ci.z, S.att * 2.8); if (fin && po.has('tribut')) { fx.anneau(px, pz, 3, '#ff8a4a', 0.4); A.son.choc(); secousse = max(secousse, 0.3); zoneDeg(px, pz, 2.8, S.att * 1.8, { recul: 5 }); }
  if (fin && po.has('poigne') && ci) { const X = ci.x, Z = ci.z, q = new THREE.Mesh(gPoing, new THREE.MeshStandardMaterial({ color: '#b9ad98', roughness: 0.8 })); fx.objet(q, 0.6, (k) => { q.position.set(X, k < 0.45 ? 7 * (1 - k / 0.45) + 0.7 : 0.7 - max(0, k - 0.7) * 5, Z); }); planifie(0.27, () => { A.son.choc(); secousse = max(secousse, 0.45); fx.anneau(X, Z, 3.6, '#ffe2a8', 0.45); fx.part(X, 0.3, Z, { n: 26, c: '#d8ccb4', v: 5, vy: 3, r: 0.8, d: 0.6 }); zoneDeg(X, Z, 3.0, S.att * 3.2, { stun: 0.8 }); }); }
  if (po.has('equerre') && h.nbAtt % 3 === 0) { const a = ci ? atan2(ci.x - h.x, ci.z - h.z) : h.ang, sd = random() < 0.5 ? 1 : -1, X = h.x + cos(a) * 1.8 * sd, Z = h.z - sin(a) * 1.8 * sd; fx.anneau(X, Z, 1.2, '#7fe0ff', 0.4, 1.2); tir({ m: new THREE.Mesh(gLan, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 2, 3) })), x: X, z: Z, a: ci ? atan2(ci.x - X, ci.z - Z) : a, v: 24, d: 0.5, r: 0.7, ami: true, deg: S.att * 1.1, perce: true, y: 1, tr: '#9fe8ff' }); }
  if (n && !loin) { gel = max(gel, 0.028); if (fin) secousse = max(secousse, 0.14); }
  if (!loin) briseMur(h.x, h.z, r);
  if (S.pouvoirs.has('aube')) croissant('#ff9ac8', 0.75); if (S.pouvoirs.has('croissant') && h.nbAtt % 4 === 0) croissant('#ffd08a', 1.3);
}
function croissant(c, m) { const g = new THREE.Mesh(gCro, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2), transparent: true, side: THREE.DoubleSide, depthWrite: false })); tir({ m: g, x: h.x, z: h.z, a: h.ang, v: 17, d: 0.62, r: 1.0, ami: true, deg: S.att * m, perce: true, y: 0.9 }); }
const gCro = (() => { const g = new THREE.RingGeometry(0.72, 1, 18, 1, PI * 0.15, PI * 0.7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = hypot(x, y); if (r < 0.9) { const k = 1 - Math.pow(abs(x) / 0.95, 2) * 0.35; p.setXY(i, x / k * 0.98, y / k * 0.95 + 0.06); } } g.rotateX(PI / 2); g.translate(0, 0, -0.5); return g; })();
function tir(p) { p.t = 0; p.vus = new Set(); p.m.position.set(p.x, p.y || 1, p.z); p.m.rotation.y = p.a; scene.add(p.m); projs.push(p); }
function esquive() {
  if (h.mort || h.esq > 0 || h.charges < 1 || pause) return; let x = joy.x, y = joy.y; const c = clavier(); if (!x && !y) { x = c.x; y = c.y; } const l = hypot(x, y); if (l > 0.15) { h.ex = x / l; h.ez = y / l; } else { h.ex = sin(h.ang); h.ez = cos(h.ang); }
  h.ang = atan2(h.ex, h.ez); RU.don('eli'); h.charges--; if (h.cdE <= 0) h.cdE = recE(); h.esq = 0.25; h.inv = max(h.inv, 0.36); if (S.pouvoirs.has('abysse')) { const X = h.x, Z = h.z; fx.anneau(X, Z, 5, '#3affd0', 0.5, 0.5); for (const e of vivants()) { const d = hypot(e.x - X, e.z - Z); if (d < 6.5 && !e.d.boss) { e.kx += (X - e.x) * 5; e.kz += (Z - e.z) * 5; } } planifie(0.3, () => { fx.part(X, 0.3, Z, { n: 40, c: '#3affd0', v: 5, vy: 4, r: 0.6, d: 0.7 }); zoneDeg(X, Z, 3.6, S.att * 2.2, { lent: 2 }); }); } if (S.pouvoirs.has('envers')) { h.esq = 0.001; explose(h.x, h.z, 2.8, '#b06aff', S.att * 1.6, {}); J.saute(8, atan2(h.ex, h.ez)); h.inv = 0.45; } if (S.cles.has('a_vent')) h.eventail = 3; if (S.pouvoirs.has('ens_envers')) h.ensT = 3; if (S.cles.has('p_serment')) J.sol({ x: h.x, z: h.z, r: 2.6, t: 3, m: 0.25, c: '#ffe08a', soin: 0.012 }); h.att = 0; HM.etat.attaque = 0; h.incante = 0; h.vusE = new Set(); A.son.esquive(); fx.part(h.x, 0.2, h.z, { n: 12, c: zone.nom === 'route' ? '#8a6a60' : '#dceaff', v: 2, vy: 1, r: 0.3, d: 0.5, l: 0.8 });
  const pe = S.pouvoirs; if (pe.has('voilette')) h.voil = 1.75; if (pe.has('deuil')) for (let i = 0; i < 6; i++) tir({ m: new THREE.Mesh(gEcl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.7, 2.2) })), x: h.x, z: h.z, a: i * 1.047, v: 15, d: 0.5, r: 0.6, ami: true, deg: S.att * 0.8, perce: true, y: 1 }); if (pe.has('corneilles')) for (let i = 0; i < 5; i++) allie('#b48aff', h.x, h.z, h.ang + PI + (i - 2) * 0.5, S.att * 0.9, 13, 2.4);
  if (S.pouvoirs.has('elan')) h.elan = true; if (S.pouvoirs.has('manteau')) { h.double = 4; h.dbx = h.x; h.dbz = h.z; h.dbt = 0; spectre.equipe(H.equip); spectre.g.position.set(h.x, 0, h.z); spectre.g.visible = true; fx.anneau(h.x, h.z, 1.8, '#ff6fb1', 0.5); spectre.mat.userData.u.uFlash.value.set(0.45, 0.05, 0.28); }
}
/* ---------- Moteur de compétences ---------- */
function explose(x, z, r, c, m, o = {}) { fx.anneau(x, z, r + 0.4, c, 0.4); fx.part(x, 0.7, z, { n: o.petit ? 14 : 34, c, v: r * 1.9, vy: 3, r: 0.4, d: 0.6, t: 0.32 }); if (!o.muet) { A.son.choc(); secousse = max(secousse, 0.28); } zoneDeg(x, z, r, m, o); }
function pilierL(x, z, r, m, c, stun = 0.8) { const q = Fo.pilier(r, c); q.position.set(x, 5.5, z); fx.objet(q, 0.55, (k) => { q.material.uniforms.a.value = (1 - k) * 1.4; q.scale.x = q.scale.z = 0.5 + k * 0.6; }); fx.anneau(x, z, r + 0.3, c, 0.35); fx.part(x, 0.4, z, { n: 16, c, v: 2, vy: 5, r: r * 0.5, d: 0.6 }); A.son.givre(); zoneDeg(x, z, r, m, { stun, muet: 1 }); }
// Projectile de compétence ou de tir. o : f forme, c couleur, a angle, m multiplicateur, v vitesse, d durée, r rayon…
let porteArch = null;
function lance(o) {
  const t = { x: h.x, z: h.z, ...o }, m = Fo.forme(o.f, o.c, o.t || 1), po = S.pouvoirs, tire = !o.base && po.has('langue');
  tir({ m, x: t.x, z: t.z, a: o.a, v: o.v, d: o.d, r: o.r, ami: true, deg: S.att * o.m, y: o.roule ? 0.95 : 1.05, tr: o.base ? null : o.c, c: o.c, sk: 1, base: o.base, retour: o.retour, spin: o.spin, spirale: o.spirale, suit: o.suit, arret: o.arret, roule: o.roule, stun: o.stun, fin: o.fin, lance: tire, o: { el: o.el, recul: tire ? 0 : o.recul ?? 2.5, muet: o.muet } });
  if (porteArch && !o.base && o.x === undefined) { const p = porteArch, e = p.e, a = atan2(e.x - p.x, e.z - p.z) + ecartA(o.a, p.a); const s = porteArch; porteArch = null; lance({ ...o, x: p.x, z: p.z, a }); porteArch = s; }
}
const J = {
  h, get S() { return S; }, a: (k) => S.pouvoirs.has(k), apres: (d, f) => planifie(d, () => { if (!h.mort) f(); }), son: (n) => A.son[n] && A.son[n](), lance, part: (...a) => fx.part(...a), secoue: (n) => { secousse = max(secousse, n); },
  geste(c) { HM.etat.attaque = HM.etat.dureeAtt = 0.42; HM.etat.coup = c; }, incante(d) { h.incante = d; h.inv = max(h.inv, d + 0.12); },
  anneau: (r, c) => fx.anneau(h.x, h.z, r, c, 0.6), cible: (r) => cible(r), blesse: (e, m, o = {}) => { if (!e.mort) blesse(e, S.att * m, o); }, soigne: (f, muet) => soigne(S.vieMax * f, muet), assomme(e, t) { if (!e.mort) { e.stun = max(e.stun, e.d.boss ? 0.35 : t); annule(e); } },
  zone: (x, z, r, m, o = {}) => zoneDeg(x, z, r, S.att * m, { ...o, saigne: o.saigne ? S.att * o.saigne : 0 }), explose: (x, z, r, c, m, o) => explose(x, z, r, c, S.att * m, o), choc(x, z, r, c, m, o) { secousse = max(secousse, 0.5); fx.part(x, 0.2, z, { n: 30, c: '#b8a890', v: r * 1.4, vy: 4, r: 0.8, d: 0.7, t: 0.32 }); explose(x, z, r, c, S.att * m, o); },
  buff(n, d) { h.buffs[n] = max(h.buffs[n] || 0, d); }, dome(t) { h.dome = max(h.dome, t); }, charges() { h.charges = chMax(); h.cdE = 0; }, recharge(i, t = 0) { h.cd[i] = t; }, foudre: (e, m) => { if (!e.mort) foudre(e, S.att * m); }, meteore: (x, z, m) => meteore(x, z, S.att * m), harde, pilier: (x, z, r, m, c) => pilierL(x, z, r, S.att * m, c), invoque: (...a) => invoque(...a),
  point(c, r) { return c.e && hypot(c.e.x - h.x, c.e.z - h.z) < r + 3 ? { x: c.e.x, z: c.e.z } : { x: h.x + sin(c.a) * min(5, r), z: h.z + cos(c.a) * min(5, r) }; },
  proches(r, n) { return vivants().filter((e) => !e.repos && hypot(e.x - h.x, e.z - h.z) - e.ry < r).sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z)).slice(0, n); },
  corps(n) { const l = corpsL.slice(-n); corpsL = []; return l; }, lien(e, c) { fx.eclair(e, h); for (let k = 0; k < 9; k++) fx.part(e.x + (h.x - e.x) * k / 8, 1.1, e.z + (h.z - e.z) * k / 8, { n: 2, c, v: 0.4, vy: 0.6, r: 0.15, d: 0.5, g: 0, t: 0.34 }); },
  tourne(d, m, c) { h.tourne = d; h.tm = m; h.tmulti = d > 1; h.tickT = 0; h.tcol = c; },
  disperse(n, r, dt, f) { for (let i = 0; i < n; i++) planifie(0.1 + i * dt, () => { const l = J.proches(r + 2, 8), e = l.length && random() < 0.8 ? l[Math.floor(random() * l.length)] : null, a = random() * 6.28, d = random() * r * 0.8; f(e ? e.x + (random() - 0.5) : h.x + sin(a) * d, e ? e.z + (random() - 0.5) : h.z + cos(a) * d); }); },
  sol(o) { const m = Fo.disque(o.c, o.sacre || o.maudit ? 2 : o.lune || o.soin ? 1 : 0), f = { ...o, m, dm: o.t, deg: S.att * o.m, el: o.gel ? 'g' : o.sacre || o.lune || o.fleches ? 'n' : o.c === '#a8e04a' ? 'v' : 'f', k: 0.1 }; m.scale.setScalar(o.r); m.position.set(o.x, 0.07, o.z); scene.add(m); zonesFeu.push(f); return f; },
  pics(r, c) { const m = Fo.pics(r, c); m.position.set(h.x, 0, h.z); fx.objet(m, 1.5, (k) => { m.scale.y = max(0.01, k < 0.12 ? k / 0.12 : k > 0.75 ? (1 - k) * 4 : 1); }); },
  fissure(a, l, m, c) { const x = h.x, z = h.z; for (let i = 1; i < l; i += 1.1) planifie(i * 0.022, () => { fx.part(x + sin(a) * i, 0.2, z + cos(a) * i, { n: 7, c, v: 1.6, vy: 5, r: 0.5, d: 0.6, t: 0.34 }); if (Math.round(i) % 3 === 0) fx.anneau(x + sin(a) * i, z + cos(a) * i, 1.4, c, 0.3); }); secousse = max(secousse, 0.4); for (const e of vivants()) { const X = e.x - x, Z = e.z - z, u = X * sin(a) + Z * cos(a), v = abs(X * cos(a) - Z * sin(a)); if (u > 0 && u < l && v < 1.0 + e.ry) blesse(e, S.att * m, { recul: 7, muet: 1 }); } if (zone.murGlace) briseMur(x + sin(a) * 4, z + cos(a) * 4, 3); },
  chaine(n, m, rev) { let a = h, v = new Set(); A.son.orage(); for (let i = 0; i < n; i++) { const e = proche(a.x, a.z, i ? 6.5 : 11, v); if (!e) { if (rev && v.size > 1) { v = new Set([a]); continue; } break; } v.add(e); fx.eclair(a, e); fx.anneau(e.x, e.z, 1.2, '#b9c9ff', 0.2); blesse(e, S.att * m, { el: 'e', muet: i > 1, chaine: 1 }); a = e; } },
  saute(d, ang) { let a = ang; if (a === undefined) { const k = clavier(), x = joy.x || k.x, y = joy.y || k.y; a = hypot(x, y) > 0.2 ? atan2(x, y) : h.ang; } fx.part(h.x, 1, h.z, { n: 26, c: '#c8d0ff', v: 2, vy: 2, r: 0.4, d: 0.5 }); let b = d; while (b > 1 && zone.sdf(h.x + sin(a) * b, h.z + cos(a) * b) > -0.4) b -= 0.5; const p = { x: h.x + sin(a) * b, z: h.z + cos(a) * b }; zone.corrige(p, 0.4); h.x = p.x; h.z = p.z; h.ang = a; h.inv = max(h.inv, 0.5); fx.part(h.x, 1, h.z, { n: 26, c: '#c8d0ff', v: 2, vy: 2, r: 0.4, d: 0.5 }); },
  bond(x, z, d, cb, plat) { const p = { x, z }; if (zone.sdf(x, z) > -0.5) { let k = 1; while (k > 0 && zone.sdf(h.x + (x - h.x) * k, h.z + (z - h.z) * k) > -0.5) k -= 0.1; p.x = h.x + (x - h.x) * max(0, k); p.z = h.z + (z - h.z) * max(0, k); } zone.corrige(p, 0.45); h.bond = { x0: h.x, z0: h.z, x1: p.x, z1: p.z, t: 0, d, cb, plat }; h.att = 0; A.son.esquive(); },
  derriere(e) { fx.part(h.x, 0.9, h.z, { n: 34, c: '#7a5ab8', v: 2.4, vy: 1.2, r: 0.4, d: 0.7, t: 0.35 }); const a = e.ang + PI, p = { x: e.x + sin(a) * (e.ry + 1), z: e.z + cos(a) * (e.ry + 1) }; zone.corrige(p, 0.4); h.x = p.x; h.z = p.z; h.ang = atan2(e.x - h.x, e.z - h.z); h.inv = max(h.inv, 0.55); fx.arc(h.x, h.z, h.ang, 2.4, '#c8a8ff', 1, 2.6, 0.25); fx.part(h.x, 0.9, h.z, { n: 20, c: '#7a5ab8', v: 1.6, r: 0.4, d: 0.6 }); },
  danse(n, m, c) { const vus = new Set(); let L2 = null; h.inv = max(h.inv, n * 0.11 + 0.3); for (let i = 0; i < n; i++) planifie(i * 0.11, () => { if (h.mort) return; let e = proche(h.x, h.z, 9, vus); if (!e) { vus.clear(); e = L2 && !L2.mort ? L2 : proche(h.x, h.z, 9); } if (!e) return; vus.add(e); L2 = e; const a = random() * 6.28, p = { x: e.x + sin(a) * (e.ry + 1), z: e.z + cos(a) * (e.ry + 1) }; for (let k = 0; k < 6; k++) fx.part(h.x + (p.x - h.x) * k / 5, 1, h.z + (p.z - h.z) * k / 5, { n: 2, c, v: 0.4, d: 0.35, g: 0, t: 0.3 }); zone.corrige(p, 0.4); h.x = p.x; h.z = p.z; h.ang = atan2(e.x - h.x, e.z - h.z); HM.etat.attaque = HM.etat.dureeAtt = 0.2; HM.etat.coup = i % 2; fx.arc(h.x, h.z, h.ang, 2.5, c, i % 2 ? 1 : -1, 3, 0.2); A.son.coupe(); blesse(e, S.att * m, { muet: 1 }); }); },
  ruee(a, d, m, c, saigne) { const x = h.x, z = h.z; J.bond(x + sin(a) * d, z + cos(a) * d, 0.13, () => { const l = hypot(h.x - x, h.z - z); for (const e of vivants()) { const X = e.x - x, Z = e.z - z, u = X * sin(a) + Z * cos(a), v = abs(X * cos(a) - Z * sin(a)); if (u > -0.5 && u < l + 1 && v < 1.1 + e.ry) blesse(e, S.att * m, { saigne: S.att * saigne }); } for (let i = 0; i < l; i += 0.6) fx.part(x + sin(a) * i, 1, z + cos(a) * i, { n: 3, c, v: 0.7, vy: 0.7, r: 0.15, d: 0.4, g: 0, t: 0.34 }); A.son.coupe(); }, 1); },
  rebond(n, m, stun) { const q = Fo.forme('bouclier', '#ffd98a'); let a = { x: h.x, z: h.z }, vus = new Set(), i = 0; const saut = () => { const e = i < n ? proche(a.x, a.z, i ? 7 : 12, vus) : null, b = e || h, x = a.x, z = a.z; const o = fx.objet(q, 0.15, (k) => { q.position.set(x + (b.x - x) * k, 1.05, z + (b.z - z) * k); q.rotation.y += 0.7; fx.part(q.position.x, 1.05, q.position.z, { n: 1, c: '#ffe29a', v: 0.3, d: 0.3, g: 0 }); }); void o; if (!e) return; vus.add(e); i++; planifie(0.14, () => { blesse(e, S.att * m, { recul: 3 }); if (stun) J.assomme(e, stun); fx.anneau(e.x, e.z, 1.3, '#ffe29a', 0.25); a = { x: e.x, z: e.z }; planifie(0.02, saut); }); }; saut(); },
  piege(x, z, r, m, stun) { const p = { x, z }; zone.corrige(p, 0.5); const q = Fo.machoires(); q.position.set(p.x, 0, p.z); scene.add(q); pieges.push({ m: q, x: p.x, z: p.z, r, deg: S.att * m, stun, t: 25, arme: 0.4 }); if (pieges.length > 8) { scene.remove(pieges[0].m); pieges.shift(); } },
  lobe(x, z, c, cb) { const q = Fo.forme('orbe', c, 1.4), X = h.x, Z = h.z; fx.objet(q, 0.42, (k) => { q.position.set(X + (x - X) * k, 1.1 + sin(k * PI) * 3, Z + (z - Z) * k); }); planifie(0.4, () => { A.son.givre(); fx.part(x, 0.5, z, { n: 40, c, v: 3, vy: 2.5, r: 0.8, d: 0.8, t: 0.4 }); cb(); }); },
  tornade(a, t, m) { tornades.push({ x: h.x + sin(a) * 1.5, z: h.z + cos(a) * 1.5, a, t, k: 0, m }); },
};
function solVit(f) { const u = f.m.material.uniforms; f.m.position.set(f.x, 0.07, f.z); u.t.value = temps; u.a.value = min(1, (f.dm - f.t) * 4, f.t * 2); const a = random() * 6.28, d = Math.sqrt(random()) * f.r, x = f.x + sin(a) * d, z = f.z + cos(a) * d;
  if (f.neige) for (let i = 0; i < 4; i++) { const b = temps * 5 + i * 1.6, e = f.r * (0.3 + random() * 0.7); fx.part(f.x + sin(b) * e, 0.4 + random() * 2.6, f.z + cos(b) * e, { c: '#eaf8ff', v: 0.4, vy: 0.2, dx: cos(b) * 5, dz: -sin(b) * 5, d: 0.5, g: 0.5, t: 0.32 }); }
  if (f.fleches && random() < 0.75) { const q = Fo.forme('fleche', '#f0e4b0'); q.rotation.x = PI / 2 - 0.12; fx.objet(q, 0.34, (k) => { q.position.set(x, 7 * (1 - k) + 0.5, z); }); planifie(0.33, () => fx.part(x, 0.1, z, { n: 3, c: '#c8b890', v: 1, vy: 2, d: 0.3 })); }
  if (f.lune && random() < 0.4) fx.part(x, 0.1, z, { c: '#dce8ff', v: 0.1, vy: 2.4, d: 1.1, g: -0.4, t: 0.26 }); if (f.maudit && random() < 0.4) fx.part(x, 0.1, z, { c: '#b06aff', v: 0.2, vy: 1.8, d: 0.9, g: -0.4, t: 0.3 }); }
export const compAuNiveau = (i) => { const k = H.comp[i]; return k ? SK[k] : null; };
export const cdComp = (i) => { const c = compAuNiveau(i); return c ? c.cd * 0.5 * (1 - S.rech / 100) : 1; };
function competence(i) {
  const k = H.comp[i]; if (!k || h.mort || h.cd[i] > 0 || h.esq > 0 || h.tourne > 0 || h.incante > 0 || h.bond || pause) return; { const c = coutComp(i); if (!(ADM.on && ADM.cd)) { if (h.res < c) { if (temps - (h.manque || -9) > 0.8) { h.manque = temps; fx.texte(h.x, 2.3, h.z, ressource()[0] + ' insuffisante'.replace('ante', /Mana|Esprit/.test(ressource()[0]) ? 'ant' : 'ante'), { c: '#c8b8b0', e: 0.8 }); } return; } h.res -= c; } }
  const C = SK[k], [b, n] = place(H.classe, k), rg = max(1, rangTal(H, b, 's' + n)), u = !!rangTal(H, b, 'u' + n), po = S.pouvoirs, cl = S.cles, cm = (1 + S.comp / 100) * (1 + (rg - 1) * 0.15);
  RU.don('sol'); evt('comp'); h.nbComp++; h.cd[i] = ADM.on && ADM.cd ? 0.25 : po.has('ens_horloge') && h.nbComp % 3 === 0 ? 0.4 : cdComp(i); h.att = 0; HM.etat.attaque = 0;
  const go = (q) => { const e = cible(14), a = e ? atan2(e.x - h.x, e.z - h.z) : h.ang; h.ang = a; if (C.fam === 'T' && po.has('ens_architecte') && e) { const g = a + 1.9, p = { x: e.x + sin(g) * 4, z: e.z + cos(g) * 4 }; zone.corrige(p, 0.5); porteArch = { ...p, e, a }; fx.anneau(p.x, p.z, 1.3, L.VERT, 0.5, 1.2); } C.f(J, { m: cm * q, u, plus: C.fam === 'T' && po.has('trident') ? 2 : 0, a, e, x: h.x, z: h.z }, i); porteArch = null; };
  if (C.fam === 'R') {
    if (po.has('gouffre')) for (const e of vivants()) { const d = hypot(e.x - h.x, e.z - h.z); if (d < 11 && d > 2 && !e.d.boss) { const q = (d - 1.8) * 7; e.kx += (h.x - e.x) / d * q; e.kz += (h.z - e.z) / d * q; } }
    if (po.has('sablier')) { fx.anneau(h.x, h.z, 16, '#ffd98a', 1.2); for (const e of vivants()) { e.stun = max(e.stun, e.d.boss ? 1.5 : 3); if (!e.d.boss) annule(e); } for (const p of projs) if (!p.ami) p.t = 99; }
    if (po.has('ramure')) harde(1, 3.2); if (po.has('limite')) for (let q = 0; q < 3; q++) if (q !== i) h.cd[q] = 0;
  }
  go(1);
  if (C.fam === 'R' && po.has('echo')) planifie(1, () => { if (!h.mort) go(0.5); });
  if (C.fam === 'A') {
    if (po.has('hurlevent')) for (let q = 0; q < 3; q++) tornades.push({ x: h.x, z: h.z, a: q * 2.1 + random(), t: 4.5, k: 0 }); if (po.has('tempete')) { const v = new Set(); for (let q = 0; q < 4; q++) planifie(0.1 + q * 0.12, () => { const c = proche(h.x, h.z, 8, v); if (!c) return; v.add(c); foudre(c, S.att * 1.2 * cm); }); }
    if (po.has('vampire')) soigne(S.vieMax * 0.04 * min(6, J.proches(4.5, 9).length)); if (po.has('toupie')) planifie(0.6, () => { if (h.mort) return; if (C.mouv || k === 'taillade') explose(h.x, h.z, 3.8, '#ffe2ae', S.att * 1.4 * cm, {}); else go(0.6); });
  }
  if (C.fam === 'T' && po.has('ricochet')) for (let q = 0; q < 4; q++) allie('#ffd98a', h.x, h.z, h.ang + (q - 1.5) * 0.6, S.att * 0.7, 13, 1.4);
  if (cl.has('n_sang')) soigne(S.vieMax * 0.06); if (cl.has('m_orage') && ++h.orageN >= 3) { h.orageN = 0; J.proches(12, 5).forEach((e, q) => planifie(0.15 + q * 0.07, () => { if (!e.mort) foudre(e, S.att * 1.6); })); }
}
/* ---------- Compagnons invoqués ---------- */
const INV = { squelette: { v: 5.4, r: 0.4, cd: 0.95, act: 'coup', ec: 0.95 }, golem: { v: 4.2, r: 0.8, cd: 1.35, act: 'frappe', ec: 0.72, zone: 2.4 }, loup: { v: 7.2, r: 0.5, cd: 0.85, act: 'bond', ec: 0.95 }, faucon: { v: 9.5, r: 0.4, cd: 0.8, act: 'bond', ec: 1.0, vol: 1.6 }, ombre: { v: 7, r: 0.4, cd: 0.7, act: 'coup', ec: 1 } };
const reserve = {};
function invoque(type, n, d, deg, o = {}) {
  for (let i = 0; i < n; i++) {
    if (invocs.length >= 9) { finInvoc(invocs[0]); invocs.shift(); } const T = INV[type]; let R = (reserve[type] = reserve[type] || []).pop();
    if (!R) { if (type === 'ombre') { const M = creeHeros(); M.mat.color.setRGB(0.3, 0.24, 0.5); R = { heros: M, g: M.g, mat: M.mat, h: 1.8 }; } else R = type === 'squelette' ? creeBete('squelette', 'allie') : type === 'golem' ? creeBete('golem', 'allie') : type === 'loup' ? creeBete('loup', 'esprit') : creeBete('corbeau', 'chasse'); R.g.traverse((q) => { q.castShadow = type === 'golem' || type === 'squelette'; }); }
    if (R.heros) { R.heros.habille(CLASSES[H.classe], H.fille); R.heros.equipe({ arme: H.equip.arme }); }
    const a = i / n * 6.28 + random(), p = { x: (o.x ?? h.x) + (o.x === undefined ? sin(a) * 1.8 : 0), z: (o.z ?? h.z) + (o.x === undefined ? cos(a) * 1.8 : 0) }; zone.corrige(p, 0.5); R.g.scale.setScalar(T.ec); scene.add(R.g); fx.part(p.x, 0.6, p.z, { n: 24, c: type === 'ombre' ? '#8a6ac8' : type === 'faucon' ? '#e8dca0' : '#8affc0', v: 1.6, vy: 3, r: 0.5, d: 0.8 }); invocs.push({ type, T, R, x: p.x, z: p.z, ang: h.ang, t: d, cd: 0.3 + random() * 0.4, deg, stun: o.stun, ph: random() * 9, i: i, v: 0, act: null });
  }
}
function finInvoc(v, muet) { scene.remove(v.R.g); if (!muet) fx.part(v.x, 0.8, v.z, { n: 18, c: '#a8ffd0', v: 1.5, r: 0.4, d: 0.6 }); (reserve[v.type] = reserve[v.type] || []).push(v.R); }
function majInvocs(dt) {
  for (let i = invocs.length - 1; i >= 0; i--) {
    const v = invocs[i], T = v.T; v.t -= dt; if (v.t <= 0) { finInvoc(v); invocs.splice(i, 1); continue; } v.cd -= dt; if (v.act) { v.act.t += dt; if (!v.act.fait && v.act.t > v.act.d * 0.8) { v.act.fait = 1; const e = v.act.e, m = S.att * v.deg * (1 + S.invoc / 100); if (T.zone) { fx.anneau(v.x + sin(v.ang) * 1.4, v.z + cos(v.ang) * 1.4, T.zone, '#cfc6ae', 0.35); A.son.choc(); zoneDeg(v.x + sin(v.ang) * 1.4, v.z + cos(v.ang) * 1.4, T.zone, m, { stun: v.stun, muet: 1 }); } else if (!e.mort && hypot(e.x - v.x, e.z - v.z) < e.ry + 2.6) blesse(e, m, { muet: 1, petit: 1 }); } if (v.act.t > v.act.d) v.act = null; }
    let e = proche(v.x, v.z, 11); if (e && (e.etat === 'dort' || hypot(e.x - h.x, e.z - h.z) > 13)) e = null; const a0 = i * 2.4, bx = e ? e.x : h.x + sin(a0) * 2.2, bz = e ? e.z : h.z + cos(a0) * 2.2, dx = bx - v.x, dz = bz - v.z, d = hypot(dx, dz) - (e ? e.ry + 0.9 : 0); v.v = 0;
    if (d > 0.25 && !(v.act && !T.vol)) { const g = atan2(dx, dz), q = min(T.v, d * 6); v.ang += ecartA(g, v.ang) * min(1, 12 * dt); v.x += sin(g) * q * dt; v.z += cos(g) * q * dt; v.v = q; } else if (e) v.ang += ecartA(atan2(dx, dz), v.ang) * min(1, 12 * dt);
    if (e && d < 0.6 && v.cd <= 0) { v.cd = T.cd; v.act = { nom: T.act, t: 0, d: T.cd * 0.62, e }; } if (hypot(v.x - h.x, v.z - h.z) > 18) { v.x = h.x; v.z = h.z; }
    for (const o of invocs) if (o !== v) { const X = v.x - o.x, Z = v.z - o.z, q = hypot(X, Z); if (q < 0.9 && q > 0.01) { v.x += X / q * 1.6 * dt; v.z += Z / q * 1.6 * dt; } } if (!T.vol) zone.corrige(v, 0.35);
  }
}
function dessineInvocs(dt) { for (const v of invocs) { const g = v.R.g; g.position.set(v.x, (v.T.vol || 0) * (v.act ? 0.6 : 1), v.z); g.rotation.y = v.ang; if (v.R.heros) v.R.mat.userData.u.uFlash.value.setRGB(0, 0, 0); animeE(v.R, temps + v.ph, pause ? 0 : v.v, v.act ? { nom: v.act.nom, p: min(1, v.act.t / v.act.d) } : null, 0, dt); } }
function dessineOurs(on) { if (!ours) { ours = creeBete('ours', 'allie'); scene.add(ours.g); } ours.g.visible = on; if (!on) return; ours.g.position.set(h.x, h.saut || 0, h.z); ours.g.rotation.y = h.ang; const p = h.att > 0 ? 1 - h.att / h.attD : 0; animeBete(ours, temps, h.vit, h.att > 0 ? { nom: h.combo === 2 ? 'cabre' : 'bond', p: min(1, p < 0.38 ? p / 0.38 * 0.8 : 0.8 + (p - 0.38) * 0.32) } : null, h.mort); ours.mat.userData.u.uFlash.value.setRGB(h.touche * 0.5, 0, 0); }
// Minuteries propres aux classes, chaque pas
const COULB = { cri: '#ff9a5a', avatar: '#ffd890', ours: '#a8ff7a', fumee: '#6a6080' };
function majCompetences(dt) {
  for (const k in h.buffs) if (h.buffs[k] > 0) { h.buffs[k] -= dt; if (random() < 0.4) { const a = random() * 6.28; fx.part(h.x + sin(a) * 0.7, 0.2, h.z + cos(a) * 0.7, { c: COULB[k], v: 0.2, vy: k === 'fumee' ? 1.2 : 2.6, d: 0.7, g: 0, t: k === 'fumee' ? 0.6 : 0.28 }); } }
  if (h.rageT > 0 && (h.rageT -= dt) <= 0) h.rage = 0; if (h.crescT > 0 && (h.crescT -= dt) <= 0) h.cresc = 0; if (S.cles.has('e_sylve') && !h.mort) h.pv = min(S.vieMax, h.pv + S.vieMax * 0.012 * dt);
  if (ADM.on && ADM.cd) h.charges = chMax(); for (let i = corpsL.length - 1; i >= 0; i--) if ((corpsL[i].t -= dt) <= 0) corpsL.splice(i, 1);
  if (S.pouvoirs.has('tain') && enCombat && !h.mort && (h.tainT -= dt) <= 0) { h.tainT = 12; invoque('ombre', 1, 6, 0.8); }
  for (let i = pieges.length - 1; i >= 0; i--) { const p = pieges[i]; p.t -= dt; p.arme -= dt; if (p.arme <= 0 && vivants().some((e) => hypot(e.x - p.x, e.z - p.z) < e.ry + 0.8)) { explose(p.x, p.z, p.r, '#ffb060', p.deg, { stun: p.stun }); p.t = 0; } if (p.t <= 0) { scene.remove(p.m); pieges.splice(i, 1); } }
  majInvocs(dt);
}
const gPoing = new THREE.DodecahedronGeometry(1.2, 0); gPoing.scale(1, 0.85, 1);
function meteore(x, z, m) { const q = new THREE.Mesh(gPoing, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.3, 0.4) })); q.scale.setScalar(0.5); fx.objet(q, 0.5, (k) => { q.position.set(x - 5 * (1 - k), 9 * (1 - k) + 0.4, z - 2 * (1 - k)); fx.part(q.position.x, q.position.y, q.position.z, { n: 2, c: '#ff8a3a', v: 0.5, vy: 0.5, d: 0.5, g: 0, t: 0.35 }); }); planifie(0.48, () => { A.son.choc(); secousse = max(secousse, 0.35); fx.anneau(x, z, 3.4, '#ff9a4a', 0.45); fx.part(x, 0.3, z, { n: 34, c: '#ff8a3a', v: 5, vy: 5, r: 0.5, d: 0.8 }); zoneDeg(x, z, 2.9, m, { el: 'f', recul: 4 }); }); }
// Trait allié qui poursuit sa cible
function allie(c, x, z, a, deg, v = 12, d = 1.8, g) { tir({ m: new THREE.Mesh(g || gEcl, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2) })), x, z, a, v, d, r: 0.55, ami: true, deg, y: 1.1, tr: c, suit: 7 }); }
const gLan = new THREE.ConeGeometry(0.13, 2.2, 6); gLan.rotateX(PI / 2);
const gCerf = new THREE.ConeGeometry(0.6, 1.8, 5); gCerf.rotateX(PI / 2);
let modeleHarde = null;
function foudre(c, m) { A.son.orage(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 9, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 2.4, 4), transparent: true })); b.userData.geo = 1; b.position.set(c.x, 4.5, c.z); fx.objet(b, 0.2, (k) => { b.material.opacity = 1 - k; b.scale.x = b.scale.z = 1 + random(); }); fx.anneau(c.x, c.z, 1.6, '#b9d0ff', 0.25); blesse(c, m, { el: 'e', muet: 1 }); }
function harde(n, m) { const c = cible(15) || { x: h.x + sin(h.ang) * 5, z: h.z + cos(h.ang) * 5 }; for (let i = 0; i < n; i++) { if (!modeleHarde) { const R = creeBete('cerf', 'neige'); animeBete(R, 0.4, 3, null, 0); R.g.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.8, 1.5), transparent: true, opacity: 0.5, depthWrite: false }); o.castShadow = false; } }); modeleHarde = R.g; } const a = atan2(c.x - h.x, c.z - h.z), dx = (i - (n - 1) / 2) * 2.2, g = modeleHarde.clone(); g.scale.setScalar(0.4); tir({ m: g, x: h.x - sin(a) * 2.5 + cos(a) * dx, z: h.z - cos(a) * 2.5 - sin(a) * dx, a, v: 15, d: 1.0, r: 1.2, ami: true, deg: S.att * m, perce: true, y: 0, tr: '#9fdcff', garde: true }); } A.son.givre(); }
function potion() { if (h.mort || h.pot < 1 || h.pv >= S.vieMax || pause) return; h.pot--; RU.don('bo'); lieu.bu = 1; soigne(S.vieMax * 0.5); A.son.potion(); if (S.pouvoirs.has('alchimie')) { h.inv = 1; fx.anneau(h.x, h.z, 5, '#8affc0', 0.5); A.son.nova(); zoneDeg(h.x, h.z, 4.6, S.att * 3, { recul: 6 }); } fx.part(h.x, 0.6, h.z, { n: 20, c: '#ff8a90', v: 0.8, vy: 3, r: 0.4, d: 0.8, g: 1 }); }

/* ---------- Boss ---------- */
function lanceBoss(e) { if (bossActif) return; bossActif = e; e.B = BOSS[e.t]; e.etat = 'boss'; e.cd = 1.4; A.ambiance('boss'); A.son.brame(); secousse = 0.6; ui.annonce(e.nom, e.B.dit, 2.8); e.acte = { nom: 'brame', t: 0, d: 1.5, fait: true, mk: [] }; }
function apparaitBoss() { bossSpawn = true; const a = zone.arene, c = BOSS[zone.boss].col; A.son.choc(); fx.anneau(a.x, a.z, 12, c, 1.2); fx.part(a.x, 1, a.z, { n: 120, c, v: 6, vy: 6, r: 2, d: 1.6, t: 0.4 }); planifie(0.7, () => { const e = ajouteE({ t: zone.boss, x: a.x, z: a.z - 4 }); e.ang = 0; reveilleE(e); }); }
function appelleBoss() { if (H.cles < 3 || bossSpawn) return; H.cles -= 3; const a = zone.autel; a.m.visible = false; zone.obst = zone.obst.filter((o) => o !== a.obs); apparaitBoss(); sauve(); }
function acte(e, nom, d, frappe, mk = []) { e.acte = { nom, t: 0, d, fait: false, frappe, mk }; }
const auHeros = (x, z, r) => hypot(h.x - x, h.z - z) < r;
function ligne(e, x, z, g, lg, la, d, m) { fx.danger(x, z, lg, d, { forme: 2, ang: g, large: la }); planifie(d, () => { if (e.mort) return; for (let i = 1; i < lg; i += 1.6) fx.part(x + sin(g) * i, 0.4, z + cos(g) * i, { n: 5, c: e.B.col, v: 1, vy: 4, r: 0.5, d: 0.5 }); A.son.choc(); secousse = max(secousse, 0.3); const X = h.x - x, Z = h.z - z, u = X * sin(g) + Z * cos(g), v = abs(X * cos(g) - Z * sin(g)); if (u > -0.3 && u < lg && v < la / 2 + 0.2) subit(e.deg * m, e.niv); }); }
function boss(e, dt) {
  const vx = h.x - e.x || 0.01, vz = h.z - e.z || 0.01, d = hypot(vx, vz), a = atan2(vx, vz), ph = e.pv / e.pvM < 0.33 ? 3 : e.pv / e.pvM < 0.66 ? 2 : 1, rap = 1 + (e.phase - 1) * 0.14 + (e.echo ? 0.12 + min(0.2, e.echo * 0.02) : 0), ar = zone.arene, B = e.B, col = B.col, pousse = (f) => { h.dx = vx / d * f; h.dz = vz / d * f; h.dash = 0.22; };
  if (ph > e.phase) { e.phase = ph; annule(e); e.inv = 1.6; e.cd = 1.7; e.stun = 0; e.charge = null; e.spirale = 0; e.R.g.visible = true; A.son.brame(); secousse = 0.8; fx.anneau(e.x, e.z, 9, col, 0.9); if (d < 5) pousse(14); e.acte = { nom: 'brame', t: 0, d: 1.5, fait: true, mk: [] }; ui.annonce(B.ph[ph - 2], '', 1.8); if (B.appel && ph === 2) planifie(1, () => appel(e)); return; }
  if (B.cercle && e.phase === 3) { ar.sur = max(9, (ar.sur || ar.r) - dt * 0.8); if (hypot(h.x - ar.x, h.z - ar.z) > ar.sur) { e.bliz = (e.bliz || 0) + dt; if (e.bliz > 0.6) { e.bliz = 0; subit(e.deg * 0.3, e.niv, { sur: true }); } } }
  if (SP.meca(e, dt)) return;
  if (e.charge) { const c = e.charge; c.t -= dt; e.x += sin(e.ang) * 19 * dt; e.z += cos(e.ang) * 19 * dt; e.v = 9; fx.part(e.x, 0.3, e.z, { n: 3, c: col, v: 2, vy: 2, r: 0.8, d: 0.6 }); if (!c.touche && auHeros(e.x, e.z, e.ry + 0.7) && subit(e.deg * 1.4, e.niv)) { c.touche = true; pousse(15); } if (e.phase >= 2 && (c.k = (c.k || 0) + dt) > 0.12) { c.k = 0; zonesFeu.push({ x: e.x, z: e.z, r: 1.1, t: 3, ennemi: true, deg: e.deg * 0.28, niv: e.niv, c: col }); } if (c.t <= 0 || hypot(e.x - ar.x, e.z - ar.z) > ar.r - 0.6) { e.charge = null; e.cd = 1.1 / rap; A.son.choc(); secousse = 0.4; } return; }
  if (e.spirale > 0) { e.spirale -= dt; e.sp = (e.sp || 0) + dt; if (e.sp > 0.15) { e.sp = 0; e.spa = (e.spa || 0) + 0.42; for (let i = 0; i < 3; i++) eclatTir(e, e.spa + i * 2.094, 5.4, 0.55); } if (e.spirale <= 0) e.cd = 1.3; return; }
  if (e.bond) { const b = e.bond, k = min(1, e.acte ? max(0, (e.acte.t / e.acte.d - 0.45) / 0.35) : 1); e.x = b.x0 + (b.x1 - b.x0) * k; e.z = b.z0 + (b.z1 - b.z0) * k; if (!e.acte) e.bond = null; }
  if (e.acte) return;
  e.cd -= dt; const va = ecartA(a, e.ang); e.ang += max(-3.2 * dt, min(3.2 * dt, va)); if (d > e.ry + 2.1) { const v = e.vit * rap * (e.lent > 0 ? 0.8 : 1); e.x += sin(e.ang) * v * dt; e.z += cos(e.ang) * v * dt; e.v = v; } if (e.cd > 0) return;
  let l = B.a[e.phase - 1].filter((k) => k !== e.der && !(k === 'cone' && d > e.ry + 4) && !(k === 'cercle' && d > 7.5) && !(k === 'charge' && d < e.ry + 2) && !(k === 'appel' && ennemis.filter((o) => o.invoque && !o.mort).length > 1)); if (!l.length) l = B.a[e.phase - 1]; const c = l[Math.floor(random() * l.length)], G = B.g[c]; e.der = c; e.cd = (1.35 + random() * 0.6) / rap; e.ang = a; const g = a;
  if (c === 'cone') { const p = 1.15 / rap, r = e.ry + 4.3, w = 2.2; acte(e, G, p, () => { fx.arc(e.x, e.z, g, r, col, 1, w, 0.3, 0.8); A.son.coupe(); if (auHeros(e.x, e.z, r) && abs(ecartA(atan2(h.x - e.x, h.z - e.z), g)) < w / 2 + 0.1) subit(e.deg * 1.1, e.niv); }, [fx.danger(e.x, e.z, r, p * 0.8, { forme: 1, ang: g, large: w })]); }
  if (c === 'cercle') { const p = 1.25 / rap, r = e.ry + 3.4; acte(e, G, p, () => { A.son.choc(); secousse = 0.6; fx.anneau(e.x, e.z, r + 0.6, col, 0.4); fx.part(e.x, 0.2, e.z, { n: 50, c: col, v: 7, vy: 4, r: 1.5, d: 0.8, t: 0.35 }); if (auHeros(e.x, e.z, r)) subit(e.deg * 1.35, e.niv); if (e.phase >= 2) for (let i = 0; i < 10; i++) eclatTir(e, i * 0.628 + 0.2, 5, 0.55); }, [fx.danger(e.x, e.z, r, p * 0.8)]); }
  if (c === 'charge') { const p = 1.2 / rap; acte(e, G, p, () => { e.ang = g; e.charge = { t: 0.85 }; A.son.brame(); }, [fx.danger(e.x, e.z, 16, p * 0.8, { forme: 2, ang: g, large: 3.4 })]); }
  if (c === 'pluie') { acte(e, G, 1.0, () => {}); A.son.givre(); const n = 5 + e.phase * 3; for (let i = 0; i < n; i++) planifie(i * 0.15, () => { const k = i % 3 === 0 ? 0 : 1, x = h.x + (random() - 0.5) * 9 * k + h.mx * 0.5, z2 = h.z + (random() - 0.5) * 9 * k + h.mz * 0.5; fx.danger(x, z2, 1.5, 1.05); planifie(1.05, () => { fx.anneau(x, z2, 1.7, col, 0.3); chute(x, z2, col); A.son.givre(); if (auHeros(x, z2, 1.5)) subit(e.deg * 0.9, e.niv); }); }); }
  if (c === 'spirale') acte(e, G, 0.9, () => { e.spirale = 2.2; });
  if (c === 'appel') { acte(e, G, 1.2, () => appel(e)); A.son.brame(); }
  if (c === 'croix') { const p = 1.35 / rap, dep = e.phase > 1 ? PI / 4 : 0; acte(e, G, p, () => {}, []); for (let i = 0; i < 4; i++) ligne(e, e.x, e.z, g + i * PI / 2, 14, 2.4, p * 0.8, 1.25); if (e.phase > 1) planifie(p * 0.75, () => { for (let i = 0; i < 4; i++) ligne(e, e.x, e.z, g + dep + i * PI / 2, 14, 2.4, 0.95, 1.25); }); }
  if (c === 'portes') { acte(e, G, 1.4, () => {}); A.son.lance(); const n = 2 + e.phase; for (let i = 0; i < n; i++) planifie(i * 0.42, () => { const q = random() * 6.28, x = ar.x + sin(q) * (ar.r - 1), z2 = ar.z + cos(q) * (ar.r - 1), v = atan2(h.x - x, h.z - z2); fx.anneau(x, z2, 2.2, col, 1.2, 1.4); ligne(e, x, z2, v, 26, 2.2, 1.15, 1.1); }); }
  if (c === 'nuee') { acte(e, G, 0.95, () => { for (let i = 0; i < 3 + e.phase * 2; i++) planifie(i * 0.13, () => { const q = g + (random() - 0.5) * 2.4; eclatTir(e, q, 6.2, 0.6); const p = projs[projs.length - 1]; p.suit = 1.5; p.d = 3.2; }); A.son.brame(); }); }
  if (c === 'ombre') { fx.part(e.x, 1.6, e.z, { n: 50, c: col, v: 4, r: 0.8, d: 0.9 }); A.son.esquive(); const q = h.ang + PI + (random() - 0.5), P = { x: h.x + sin(q) * 3.2, z: h.z + cos(q) * 3.2 }; zone.corrige(P, 0.8); e.x = P.x; e.z = P.z; const v = atan2(h.x - e.x, h.z - e.z), p = 1.2 / rap, r = e.ry + 4; e.ang = v; acte(e, 'balaye', p, () => { fx.arc(e.x, e.z, v, r, col, 1, 2.6, 0.3, 0.8); A.son.coupe(); if (auHeros(e.x, e.z, r) && abs(ecartA(atan2(h.x - e.x, h.z - e.z), v)) < 1.4) subit(e.deg * 1.15, e.niv); }, [fx.danger(e.x, e.z, r, p * 0.8, { forme: 1, ang: v, large: 2.6 })]); }
  if (c === 'saut') { const p = 1.5 / rap, X = h.x, Z = h.z, r = 3.7; e.bond = { x0: e.x, z0: e.z, x1: X, z1: Z }; acte(e, G, p, () => { A.son.choc(); secousse = 0.8; fx.anneau(X, Z, r + 0.7, col, 0.5); fx.part(X, 0.2, Z, { n: 60, c: '#a8a06a', v: 7, vy: 5, r: 1.5, d: 0.9, t: 0.4 }); if (auHeros(X, Z, r)) subit(e.deg * 1.4, e.niv); }, [fx.danger(X, Z, r, p * 0.8)]); }
  if (c === 'langue') { const p = 1.0 / rap; acte(e, G, p, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 12, 8), new THREE.MeshStandardMaterial({ color: '#d8607a', roughness: 0.4 })); m.geometry.rotateX(PI / 2); m.geometry.translate(0, 0, 6); m.userData.geo = 1; m.position.set(e.x + sin(g) * 1.2, 1, e.z + cos(g) * 1.2); m.rotation.y = g; fx.objet(m, 0.3, (k) => { m.scale.z = sin(k * PI); }); A.son.coupe(); const X = h.x - e.x, Z = h.z - e.z, u = X * sin(g) + Z * cos(g), v = abs(X * cos(g) - Z * sin(g)); if (u > 0 && u < 13 && v < 1.1 && subit(e.deg * 0.9, e.niv)) { const q = max(0, u - 3.2) / 0.22; h.dx = -sin(g) * q; h.dz = -cos(g) * q; h.dash = 0.22; } }, [fx.danger(e.x, e.z, 13, p * 0.8, { forme: 2, ang: g, large: 1.9 })]); }
  if (c === 'flaques') { acte(e, G, 1.1, () => { for (let i = 0; i < 4 + e.phase; i++) { const q = random() * 6.28, r = i ? 2 + random() * 6 : 0; zonesFeu.push({ x: h.x + sin(q) * r, z: h.z + cos(q) * r, r: 1.7, t: 6, ennemi: true, deg: e.deg * 0.3, niv: e.niv, c: col, arme: 0.8 }); } A.son.givre(); }); }
}
function appel(e) { for (const k of [-1, 1]) { const q = ajouteE({ t: e.B.appel, x: e.x + cos(e.ang) * k * 3, z: e.z - sin(e.ang) * k * 3, invoque: true }); q.etat = 'chasse'; } }
function chute(x, z, col) { const m = new THREE.Mesh(gLan, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2), transparent: true })); m.rotation.x = PI / 2; m.position.set(x, 0.8, z); fx.objet(m, 0.35, (k) => { m.position.y = 0.8; m.material.opacity = 1 - k; }); fx.part(x, 0.2, z, { n: 10, c: col, v: 3, vy: 3, d: 0.5 }); }
const gEcl = new THREE.OctahedronGeometry(0.22); gEcl.scale(0.7, 0.7, 1.7);
function eclatTir(e, a, v, m) { const g = new THREE.Mesh(gEcl, new THREE.MeshBasicMaterial({ color: e.B ? new THREE.Color(e.B.col).multiplyScalar(2) : { cendre: new THREE.Color(3, 1.1, 0.3), bourg: new THREE.Color(1.8, 0.9, 3), citadelle: new THREE.Color(3, 2.2, 0.6), verre: new THREE.Color(0.8, 3, 2.7), encre: new THREE.Color(0.6, 3, 1.4) }[zone.biome] || new THREE.Color(0.8, 1.9, 3) })); tir({ m: g, x: e.x + sin(a) * e.ry, z: e.z + cos(a) * e.ry, a, v, d: 2.6, r: 0.55, ami: false, deg: e.deg * m, niv: e.niv, y: 1 }); }
// Récompenses propres à l'Abîme, aux tours, aux boss de monde et aux boss secrets
function finPlus(e, b) {
  const cle = (n, d = 3.2) => { H.clesA = (H.clesA || 0) + n; if (H.chap >= 4) planifie(d, () => ui.prise(`+${n} clé${n > 1 ? 's' : ''} d’Abîme`, '#ff7aa8')); };
  if (lieu.nom === 'terres') cle(2); if (lieu.nom === 'secret') { cle(3); H.coeurs = (H.coeurs || 0) + 2; planifie(3.6, () => ui.prise('+2 cœurs d’Abîme', '#ff7aa8')); }
  if (lieu.nom === 'porte' && lieu.obj === 'tour' && lieu.etage >= 5) {
    evt('tour'); cle(1); const T = H.sec || (H.sec = {}); if ((T.cierge || 0) < 3) { T.cierge = (T.cierge || 0) + 1; planifie(4, () => ui.prise(`Cierge noir : ${T.cierge} sur 3`, '#ffb04a')); }
    if (!lieu.bu) planifie(4.5, () => { const a = zone.arene, p = portail('#3affd0'), x = a.x, z = a.z - 7; p.position.set(x, 0, z); zone.g.add(p); zone.portails.push(p); fx.anneau(x, z, 4, '#3affd0', 0.9); A.son.brame(); ui.annonce('Le sol sonne creux', 'Un passage s’ouvre au fond de l’arène', 3); zone.inter.push({ x, z: z + 1.4, r: 2.2, id: 'ev', nom: 'Descendre plus bas', f: () => entre({ nom: 'secret', boss: 'dessous' }) }); });
  } else if (lieu.nom === 'porte' && H.rang >= 5 && random() < 0.3) cle(1);
  if (lieu.nom === 'abime') {
    const p = lieu.p, ok = chrono <= DUREE, k = ok ? 2 + Math.floor(p / 4) : 1; H.coeurs = (H.coeurs || 0) + k; for (let i = 0; i < (ok ? 3 : 1); i++) b.objets.push(L.creeObjet(e.niv + 1, i ? L.tireRarete(S.chance + chanceAbime(p), 2) : 3));
    if (ok) { evt('abime'); H.abT = H.abT || {}; if (!H.abT[p] || chrono < H.abT[p]) H.abT[p] = round(chrono * 10) / 10; const n = p + 1 + Math.floor((1 - chrono / DUREE) * 4); if (n > (H.abMax || 1)) H.abMax = n; if (random() < 0.5) cle(1, 4.4); }
    planifie(3, () => ui.annonce(ok ? `Palier ${H.abMax} ouvert` : 'Trop tard', ok ? `${ui.temps(chrono)} · +${k} cœurs d’Abîme` : 'Le palier suivant reste fermé · +1 cœur d’Abîme', 3.4));
  }
}
function finBoss(e) {
  lent = 1.4; gel = 0.12; secousse = 1; bossActif = null; zone.arene.sur = 0; A.son.choc(); A.ambiance(zone.ambiance); for (const p of projs) if (!p.ami) p.t = 99; for (const f of zonesFeu) f.t = 0; for (const o of ennemis) if (o.invoque && !o.mort) { o.pv = 0; meurt(o); }
  if (e.ci) for (const c of e.ci) zone.g.remove(c.g);
  const terre = lieu.nom === 'terres', ab = lieu.nom === 'abime', secret = lieu.nom === 'secret', porte = lieu.nom === 'porte' || terre || ab || secret, nv = lieu.nom === 'porte' && !lieu.niv && H.rang === H.rangMax, bonus = S.chance + (ab ? chanceAbime(lieu.p) : secret ? 500 : terre ? 60 + MONDES[H.monde || 0][2] : porte ? chanceRang(H.rang) : 40), b = L.butinBoss(e.niv, H.serie, bonus, random, e.t); H.nbBoss++; evt('boss', { type: e.t, rang: porte ? H.rang : 0 }); if (lieu.nom === 'defi' || lieu.nom === 'echo') return finMiroir(e, b);
  if (porte) H.serie = b.mythique ? 0 : H.serie + 1; else b.objets = b.objets.filter((o) => o.rar < 4 || b.mythique);
  if (!porte && !b.objets.some((o) => o.rar === 3)) b.objets[0] = L.creeObjet(e.niv + 1, 3); if (!porte && enCours() && !H.decouv['boss_' + e.t]) { H.decouv['boss_' + e.t] = 1; b.objets[1] = L.creeObjet(e.niv + 1, 3, { boss: e.t }); }
  if (secret) b.objets.push(L.creeObjet(e.niv + 2, 3, { boss: e.t })); finPlus(e, b);
  b.objets.sort((p, q) => p.rar - q.rar).forEach((o, i) => planifie(0.35 + i * 0.28, () => lache(e, o))); for (let i = 0; i < 4; i++) orbe(e, 'eclat'); orbe(e, 'vie'); if (nv) H.rangMax++;
  if (!ab) planifie(2.6, () => ui.annonce(e.nom, nv ? `Vaincu · Rang ${H.rangMax} ouvert` : 'Vaincu', 3));
  if (porte) { if (zone.autel) planifie(3.4, () => { bossSpawn = false; zone.autel.m.visible = true; zone.obst.push(zone.autel.obs); if (hypot(h.x, h.z - zone.autel.z) < 1.7) h.z = zone.autel.z - 2; }); }
  else { const q = etape(); if (enCours() && q && q.t === 'boss') planifie(3.2, avanceEtape); }
  if (!zone.sortie) { zone.sortie = true; zone.inter.push({ x: zone.arene.x, z: zone.arene.z + (porte ? 11 : 0), r: porte ? 2 : 4, id: 'retour', nom: 'Rentrer au manoir' }); }
  sauve();
}

function finMiroir(e, b) {
  const defi = lieu.nom === 'defi', D = defiSemaine(), Q = []; let sous = '';
  if (defi) { const p = !H.defi.faits; H.defi.faits++; const rec = !H.defi.temps || chrono < H.defi.temps; if (rec) H.defi.temps = round(chrono * 10) / 10; Q.push(L.creeObjet(e.niv + 1, 3, { ens: D.ens })); if (p) { Q.push(L.creeObjet(e.niv + 1, 3, { ens: D.ens }), L.creeObjet(e.niv + 1, 3)); if (random() < 0.12) Q.push(L.creeObjet(e.niv + 2, 4)); H.eclats += 80; H.bonusTal++; } sous = `${ui.temps(chrono)}${rec ? ', ton meilleur temps' : ''}`; evt('defi'); }
  else { const E = Object.keys(L.ENSEMBLES); Q.push(L.creeObjet(e.niv, 3, { ens: E[Math.floor(random() * E.length)] })); if (random() < 0.6) Q.push(L.creeObjet(e.niv, 3, { boss: e.t })); if (random() < min(0.12, 0.03 + lieu.n * 0.01)) Q.push(L.creeObjet(e.niv + 2, 4)); const n = lieu.n >= (H.echos[e.t] || 0) + 1; if (n) H.echos[e.t] = lieu.n; sous = n ? `Palier ${lieu.n + 1} ouvert` : ''; H.eclats += 20 + 10 * lieu.n; evt('echo'); }
  for (const o of b.objets.slice(0, 2)) Q.push(o); Q.sort((p, q) => p.rar - q.rar).forEach((o, i) => planifie(0.35 + i * 0.28, () => lache(e, o))); orbe(e, 'vie'); for (let i = 0; i < 4; i++) orbe(e, 'eclat'); planifie(2.6, () => ui.annonce('Vaincu', sous, 3.4));
  if (!zone.sortie) { zone.sortie = true; zone.inter.push({ x: zone.arene.x, z: zone.arene.z, r: 4, id: 'retour', nom: 'Rentrer au manoir' }); } sauve();
}

/* ---------- Comportement ordinaire ---------- */
function pense(e, dt) {
  const vx = h.x - e.x, vz = h.z - e.z, d = hypot(vx, vz), a = atan2(vx, vz), T = e.d.comme || e.t; e.v = 0;
  if (e.etat === 'dort') { if (d < (e.d.boss ? 9 : (e.rentre ? 3.5 : 7.8) * (S.pouvoirs.has('sansnom') ? 0.5 : 1)) && !h.mort) { reveilleE(e); e.rentre = false; } else if (e.rentre) { const rx = e.ox - e.x, rz = e.oz - e.z, q = hypot(rx, rz); if (q < 1) { e.rentre = false; e.pv = e.pvM; } else { e.ang += ecartA(atan2(rx, rz), e.ang) * min(1, 5 * dt); e.x += rx / q * e.vit * 0.7 * dt; e.z += rz / q * e.vit * 0.7 * dt; e.v = e.vit * 0.7; } } return; }
  if (T === 'voleur') { if (e.pv / e.pvM < (e.seuil || 0.75) && e.seuil > 0.1) { e.seuil -= 0.25; e.sonne = 0.7; lache(e, L.creeObjet(nivZone, L.tireRarete(S.chance + chanceRang(H.rang)))); orbe(e, 'eclat'); fx.part(e.x, 1, e.z, { n: 22, c: '#ffd060', v: 3, vy: 4, d: 0.8 }); } if (e.sonne > 0) { e.sonne -= dt; return; } const g = a + PI + sin(temps * 1.7 + e.ph) * 0.8 + (e.cale > 0.35 ? (e.ph > 4.5 ? 1.5 : -1.5) : 0), v = d < 9 ? e.vit * (e.lent > 0 ? 0.65 : 1) * (0.86 + 0.14 * sin(temps * 0.9 + e.ph)) : d < 14 ? 2.4 : 0; e.cale = v > 4 && e.px !== undefined && hypot(e.x - e.px, e.z - e.pz) < v * dt * 0.4 ? (e.cale || 0) + dt : max(0, (e.cale || 0) - dt * 0.5); e.px = e.x; e.pz = e.z; e.ang += ecartA(g, e.ang) * min(1, 7 * dt); e.x += sin(e.ang) * v * dt; e.z += cos(e.ang) * v * dt; e.v = v; if (v && random() < 0.12) fx.part(e.x, 0.8, e.z, { c: '#ffd060', v: 0.8, vy: 1.6, r: 0.2, d: 0.7 }); return; }
  if (T === 'renard') { e.fuite = (e.fuite || 22) - dt; const g = a + PI + sin(temps * 1.3 + e.ph) * 0.9; e.ang += ecartA(g, e.ang) * min(1, 6 * dt); const v = d < 7 ? e.vit * (e.lent > 0 ? 0.7 : 1) : 1.5; e.x += sin(e.ang) * v * dt; e.z += cos(e.ang) * v * dt; e.v = v; if (random() < 0.3) fx.part(e.x, 0.6, e.z, { c: '#ffc870', v: 0.5, vy: 1, r: 0.2, d: 0.8, g: 0.5 }); if (e.fuite < 0) { e.mort = 9; fx.part(e.x, 0.6, e.z, { n: 30, c: '#ffc870', v: 3 }); } return; }
  if (h.mort) return; if (e.vise && !e.acte && OB.menace(e, dt)) return; if (h.buffs.fumee > 0 && !e.acte) { e.cd = max(e.cd, 0.4); return; } if (!e.ox) { e.ox = e.x; e.oz = e.z; } e.las = d > 6 ? (e.las || 0) + dt : 0; if ((d > 12 || e.las > 3.5 || hypot(e.x - e.ox, e.z - e.oz) > 17) && !e.invoque && !e.suit && !(e.d.spec && d < 17)) { e.etat = 'dort'; e.cd = 1; e.rentre = true; e.las = 0; return; }
  if (e.saut) { const b = e.saut, k = e.acte ? min(1, max(0, (e.acte.t / e.acte.d - 0.45) / 0.35)) : 1; e.x = b.x0 + (b.x1 - b.x0) * k; e.z = b.z0 + (b.z1 - b.z0) * k; if (!e.acte) e.saut = null; }
  if (e.acte) return; e.cd -= dt;
  if (e.trait === 'givrant' && (e.nova = (e.nova ?? 3) - dt) < 0 && d < 7) { e.nova = 5; const x = e.x, z = e.z; fx.danger(x, z, 3.2, 1.1, { coul: '#3aa8ff' }); planifie(1.1, () => { if (e.mort) return; fx.anneau(x, z, 3.4, '#8fdcff', 0.4); A.son.givre(); if (hypot(h.x - x, h.z - z) < 3.2) { if (subit(e.deg * 0.8, e.niv)) h.lien = 1.4; } }); }
  if (S.pouvoirs.has('spores') && d < 4.4) { e.sporeT = (e.sporeT || 0) - dt; if (e.sporeT <= 0) { e.sporeT = 0.5; blesse(e, S.att * 0.22, { el: 'g', petit: 1, muet: 1, pasCrit: 1 }); fx.part(e.x, 1, e.z, { n: 3, c: '#a8d06a', v: 0.6, r: 0.4 }); if (e.mort) return; } }
  if (e.d.spec) return SP.pense(e, dt, { d, a });
  const v = e.vit * (e.lent > 0 ? 0.6 : 1), va = ecartA(a, e.ang); e.ang += max(-7 * dt, min(7 * dt, va));
  let av = 0; if (T === 'sylphe') av = d > e.d.portee ? 1 : d < 4.5 ? -0.8 : 0; else if (d > e.d.portee * 0.82 + e.ry * 0.4) av = 1;
  if (av) { let g = a; if (av > 0) g += sin(e.ph + temps * 0.8) * (T === 'loup' || T === 'corbeau' ? 0.55 : 0.25) * min(1, d / 5); e.x += sin(g) * v * av * dt; e.z += cos(g) * v * av * dt; e.v = v; } else if (T === 'sylphe') { e.x += cos(a) * sin(temps * 0.7 + e.ph) * 1.2 * dt; e.z -= sin(a) * sin(temps * 0.7 + e.ph) * 1.2 * dt; }
  if (e.cd > 0 || d > e.d.portee + e.ry + 0.4) return; if (ennemis.filter((o) => o.acte && !o.d.boss).length > 3) { e.x += cos(a) * sin(e.ph * 9) * v * 0.5 * dt; e.z -= sin(a) * sin(e.ph * 9) * v * 0.5 * dt; e.v = v * 0.5; return; }
  e.cd = e.d.cd * (0.85 + random() * 0.4); e.ang = a; const p = e.d.prep, k = e.elite ? 1.28 : 1, feu = () => { if (e.trait === 'ardent') zonesFeu.push({ x: h.x, z: h.z, r: 1.3, t: 3, ennemi: true, deg: e.deg * 0.3, niv: e.niv, c: '#ff7a3a', arme: 0.5 }); }, touche = (m) => { if (subit(e.deg * m, e.niv) && e.trait === 'vampire') { e.pv = min(e.pvM, e.pv + e.pvM * 0.08); fx.texte(e.x, 2.2, e.z, '+', { c: '#ff6a8a' }); } };
  if (T === 'garde') { const g = a, l = 3.7 * k; acte(e, 'coup', p, () => { A.son.coupe(); feu(); fx.part(e.x + sin(g) * 2.4, 1.1, e.z + cos(g) * 2.4, { n: 8, c: '#fff0c8', v: 2, d: 0.3 }); const X = h.x - e.x, Z = h.z - e.z, u = X * sin(g) + Z * cos(g), w = abs(X * cos(g) - Z * sin(g)); if (u > 0 && u < l + 0.2 && w < 0.75) touche(1); }, [fx.danger(e.x, e.z, l, p * 0.8, { forme: 2, ang: g, large: 1.2 })]); }
  if (T === 'crapaud') { const X = h.x + (random() - 0.5), Z = h.z + (random() - 0.5), r = 1.9 * k; e.saut = { x0: e.x, z0: e.z, x1: X, z1: Z }; acte(e, 'saut', p * 1.15, () => { A.son.choc(); fx.anneau(X, Z, r + 0.2, '#c9d08a', 0.3); fx.part(X, 0.2, Z, { n: 14, c: '#8a8a5a', v: 3, vy: 3, r: 0.6 }); feu(); if (auHeros(X, Z, r)) touche(1); }, [fx.danger(X, Z, r, p * 1.15 * 0.8)]); }
  if (T === 'loup' || T === 'corbeau') { const g = a; acte(e, 'bond', p, () => { e.kx += sin(g) * 11; e.kz += cos(g) * 11; e.mord = 0.22; feu(); }, [fx.danger(e.x, e.z, 3.3 * k, p * 0.8, { forme: 2, ang: g, large: 1.1 * k })]); e.touche = touche; }
  if (['ecorce', 'epouvantail', 'squelette', 'spectre'].includes(T)) { const g = a, r = 2.7 * k; acte(e, 'coup', p, () => { fx.arc(e.x, e.z, g, r, '#ffb0a0', 1, 1.7, 0.2, 0.6); A.son.coupe(); feu(); if (hypot(h.x - e.x, h.z - e.z) < r + 0.2 && abs(ecartA(atan2(h.x - e.x, h.z - e.z), g)) < 0.95) touche(1); }, [fx.danger(e.x, e.z, r, p * 0.8, { forme: 1, ang: g, large: 1.7 })]); }
  if (T === 'sylphe') acte(e, 'sort', p, () => { const g = atan2(h.x - e.x, h.z - e.z); for (const q of e.elite ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.24, 0, 0.24]) eclatTir(e, g + q, 6.6, 0.8); A.son.givre(); feu(); });
  if (T === 'golem') { const r = 3.5 * k; acte(e, 'frappe', p, () => { A.son.choc(); secousse = max(secousse, 0.35); fx.anneau(e.x, e.z, r + 0.3, '#ffffff', 0.35); fx.part(e.x, 0.2, e.z, { n: 30, c: '#dfeeff', v: 5, vy: 3, r: 1, d: 0.6, t: 0.3 }); feu(); if (hypot(h.x - e.x, h.z - e.z) < r) touche(1.2); }, [fx.danger(e.x, e.z, r, p * 0.8)]); }
}

/* ---------- Un pas de simulation ---------- */
const clavier = () => ({ x: (touches.d || touches.arrowright ? 1 : 0) - (touches.q || touches.a || touches.arrowleft ? 1 : 0), y: (touches.s || touches.arrowdown ? 1 : 0) - (touches.z || touches.w || touches.arrowup ? 1 : 0) });
function pas(dt) {
  temps += dt; for (let i = planif.length - 1; i >= 0; i--) { const p = planif[i]; if (p.z !== zone) { planif.splice(i, 1); continue; } p.t -= dt; if (p.t <= 0) { planif.splice(i, 1); p.f(); } }
  // minuteries
  h.calme += dt; if (S.pouvoirs.has('passepartout') && h.pv > S.vieMax * 0.8) for (let i = 0; i < 3; i++) if (h.cd[i] > 0) h.cd[i] -= dt;
  if (h.dome > 0 && random() < 0.6) { const a = random() * 6.28; fx.part(h.x + sin(a) * 1.3, 0.2, h.z + cos(a) * 1.3, { c: '#ffd890', v: 0.2, vy: 3, d: 0.6, g: 0 }); }
  if (lieu.nom === 'porte' || lieu.nom === 'terres') OB.pas(dt);
  if (S.pouvoirs.has('sablier') && enCombat && !h.mort && (h.saT = (h.saT ?? 6) - dt) <= 0 && h.cd.some((c) => c > 0)) { h.saT = 15; h.cd = [0, 0, 0]; h.res = 100; fx.anneau(h.x, h.z, 3, '#ffd890', 0.5); A.son.lanterne(); }
  if (S.pouvoirs.has('cierge') && enCombat && !h.mort && (h.ciT = (h.ciT ?? 2) - dt) <= 0) { const c = cible(11); if (c) { h.ciT = 5; const X = c.x, Z = c.z; pilierL(X, Z, 2.8, S.att * 3.2, '#ffb04a', 0.6); } }
  if (lieu.nom === 'abime' && !h.mort) { if (!zone.sortie) chrono += dt; if (!bossSpawn) { if (h.jauge >= 100) { if (!lieu.plein) { lieu.plein = 1; A.son.niveau(); ui.annonce('Le gardien s’éveille', 'Rejoins l’arène', 2.4); } if (hypot(h.x - zone.arene.x, h.z - zone.arene.z) < zone.arene.r - 3) apparaitBoss(); } else if (vivants().length < 14 && (lieu.deb -= dt) < 0) { lieu.deb = 5; OB.peuple(3, 1); } } }
  if (lieu.nom === 'defi') { if (!zone.sortie) chrono += dt; if (!bossSpawn && h.tuesD >= 18 && !h.mort && hypot(h.x - zone.arene.x, h.z - zone.arene.z) < zone.arene.r - 3) apparaitBoss(); }
  if (lieu.nom === 'histoire' && !bossSpawn && !h.mort && hypot(h.x - zone.arene.x, h.z - zone.arene.z) < zone.arene.r - 3) { const q = etape(); if (lieu.chap < H.chap || (enCours() && q && q.t === 'boss')) apparaitBoss(); }
  majCompetences(dt); CO.pas(dt); RU.pas(dt); h.res = min(100, (h.res ?? 100) + ressource()[2] * dt);
  for (const k of ['ensT', 'abri', 'fort', 'veilleT', 'inv', 'comboT', 'incante', 'sursis', 'lien', 'chasse', 'bouclier', 'voil', 'dome', 'domeCd']) if (h[k] > 0) h[k] -= dt; h.touche = max(0, h.touche - dt * 5); for (let i = 0; i < 3; i++) if (h.cd[i] > 0) h.cd[i] -= dt;
  if (h.cdE > 0) { h.cdE -= dt; if (h.cdE <= 0) { h.charges++; if (h.charges < chMax()) h.cdE = recE(); } }
  if (h.rappel > 0 && !h.mort) { h.rappel -= dt; fx.part(h.x, 0.2, h.z, { n: 2, c: '#ffc870', v: 0.4, vy: 3.4, r: 0.7, d: 0.8, g: -1 }); if (h.rappel <= 0) entre({ nom: 'hall' }); }
  // déplacement
  let jx = joy.x, jy = joy.y; if (!jx && !jy) { const c = clavier(); jx = c.x; jy = c.y; } let l = hypot(jx, jy); if (l > 1) { jx /= l; jy /= l; l = 1; }
  const ax = h.x, az = h.z;
  if (h.mort) h.mort += dt; else if (h.bond) { const b = h.bond; b.t += dt; const k = min(1, b.t / b.d); h.x = b.x0 + (b.x1 - b.x0) * k; h.z = b.z0 + (b.z1 - b.z0) * k; h.saut = b.plat ? 0 : sin(k * PI) * 2.2; if (k >= 1) { h.bond = null; h.saut = 0; h.inv = max(h.inv, 0.25); b.cb(); } }
  else if (h.esq > 0) {
    h.esq -= dt; const v = 17; h.x += h.ex * v * dt; h.z += h.ez * v * dt; h.feuT -= dt;
    if (S.pouvoirs.has('braise') && h.feuT <= 0) { h.feuT = 0.045; zonesFeu.push({ x: h.x, z: h.z, r: 0.95, t: 2.6, deg: S.att * 0.35, c: '#ff8a3a' }); }
    if (S.pouvoirs.has('verglas') && h.feuT <= 0.001) { h.feuT = 0.045; zonesFeu.push({ x: h.x, z: h.z, r: 1.0, t: 2.6, deg: S.att * 0.3, c: '#9fe4ff', gel: true }); }
    if (S.pouvoirs.has('sabots')) for (const e of vivants()) if (!h.vusE.has(e) && hypot(e.x - h.x, e.z - h.z) < e.ry + 0.9) { h.vusE.add(e); blesse(e, S.att * 1.4, { el: 'g', direct: 1 }); e.lent = 3; }
  } else {
    if (h.att > 0) { h.att -= dt; if (!h.frappe && h.att < h.attD * 0.62) frappe(); } if (h.dash > 0) { h.dash -= dt; h.x += h.dx * dt; h.z += h.dz * dt; }
    const f = h.att > 0 ? (S.tir && !(h.buffs.ours > 0) ? 0.55 : 0.35) : h.incante > 0 ? 0.15 : 1, v = (enCombat ? 6.2 : 7) * (ADM.on && ADM.vite ? 2 : 1) * (1 + S.dep / 100) * (h.chasse > 0 ? 1.3 : 1) * (S.pouvoirs.has('septlieues') ? 1.25 : 1) * f * (h.lien > 0 ? 0.5 : 1);
    if (l > 0.12) { h.x += jx * v * dt; h.z += jy * v * dt; if (h.att <= 0 && h.incante <= 0) h.ang += ecartA(atan2(jx, jy), h.ang) * min(1, 16 * dt); }
    if (h.tourne > 0) { h.tourne -= dt; h.tickT -= dt; if (h.tickT <= 0) { h.tickT = 0.26; fx.arc(h.x, h.z, temps * 9, porteeM() + 0.9, h.tcol || '#ffe2ae', 1, 6.0, 0.28); A.son.coupe(); zoneDeg(h.x, h.z, porteeM() + 0.6, S.att * h.tm, { direct: 1, recul: 3 }); if (!h.tmulti) h.tickT = 9; } }
    if (cmd.att) attaque();
  }
  if (vivants().some((e) => e.t === 'golem' || e.d.boss)) for (const e of vivants()) if ((e.t === 'golem' || e.d.boss) && h.esq <= 0 && !e.charge) { const dx = h.x - e.x, dz = h.z - e.z, d = hypot(dx, dz), m = e.ry * 0.8 + 0.35; if (d < m && d > 0.01) { h.x = e.x + dx / d * m; h.z = e.z + dz / d * m; } }
  zone.corrige(h, 0.38); h.mx = (h.x - ax) / dt * 0.5; h.mz = (h.z - az) / dt * 0.5; h.vit = hypot(h.x - ax, h.z - az) / dt; if (bossActif && !bossActif.mort && zone.arene) { const a = zone.arene, d = hypot(h.x - a.x, h.z - a.z); if (d > a.r + 0.5) { h.x = a.x + (h.x - a.x) / d * (a.r + 0.5); h.z = a.z + (h.z - a.z) / d * (a.r + 0.5); } }
  if (h.vit > 2 && h.esq <= 0 && (h.pasT = (h.pasT || 0) - dt) <= 0) { h.pasT = 0.27; A.son.pas(); if (zone.neige) fx.part(h.x, 0.08, h.z, { n: 3, c: zone.neige === 1 ? '#cfe0fa' : '#7a5a50', v: 0.7, vy: 0.9, r: 0.15, d: 0.45, l: 0.7, t: 0.25 }); }
  // ennemis
  enCombat = 0;
  for (let i = ennemis.length - 1; i >= 0; i--) {
    const e = ennemis[i]; if (e.mort) { e.mort += dt; if (e.kx || e.kz) { const q = { x: e.x + e.kx * dt, z: e.z + e.kz * dt }; if (zone.sdf(q.x, q.z) < -0.2) { e.x = q.x; e.z = q.z; } const f = Math.exp(-4.5 * dt); e.kx *= f; e.kz *= f; } if (e.mort > (e.d.boss ? 2.6 : 0.9)) { retireE(e); ennemis.splice(i, 1); } continue; }
    if (e.inv > 0) e.inv -= dt; if (e.lent > 0) e.lent -= dt; e.v = 0; if (e.etat !== 'dort') enCombat++;
    if (e.maudit > 0) e.maudit -= dt; if (e.fele > 0) e.fele -= dt; if (e.veninT > 0) { e.veninT -= dt; e.veT = (e.veT || 0) - dt; if (e.veT <= 0) { e.veT = 0.5; fx.part(e.x, 1, e.z, { n: 3, c: '#a8e04a', v: 0.6, r: 0.3 }); blesse(e, S.att * 0.09 * e.venin, { petit: 1, muet: 1, pasCrit: 1, el: 'v' }); if (e.mort) continue; } } else e.venin = 0;
    if (e.saigne > 0) { e.saigne -= dt; e.saT = (e.saT || 0) - dt; if (e.saT <= 0) { e.saT = 1; fx.part(e.x, 1, e.z, { n: 6, c: '#c8202c', v: 1, vy: 1, r: 0.3 }); blesse(e, e.saigneD, { petit: 1, muet: 1, pasCrit: 1, el: 'f' }); if (e.mort) continue; } }
    if (e.feu > 0) { e.feu -= dt; if (random() < 0.2) fx.part(e.x, e.R.h * 0.5, e.z, { c: '#ff8a3a', v: 0.5, vy: 2, r: 0.3, d: 0.5, g: 0 }); }
    if (e.kx || e.kz) { e.x += e.kx * dt; e.z += e.kz * dt; const f = Math.exp(-7 * dt); e.kx *= f; e.kz *= f; if (abs(e.kx) + abs(e.kz) < 0.1) e.kx = e.kz = 0; }
    if (e.mord > 0) { e.mord -= dt; if (hypot(h.x - e.x, h.z - e.z) < e.ry + 0.65) { e.mord = 0; e.touche(1); } }
    if (e.stun > 0) { e.stun -= dt; if (random() < 0.12) fx.part(e.x, e.R.h, e.z, { c: '#ffe9a0', v: 0.8, vy: 0.5, r: 0.3, d: 0.5, g: 0 }); }
    else { if (e.acte) { const a = e.acte; a.t += dt * (e.lent > 0 && !e.d.boss ? 0.8 : 1); if (!a.fait && a.t >= a.d * 0.8) { a.fait = true; a.frappe(); } if (a.t >= a.d) e.acte = null; } if (e.d.boss && e.etat === 'boss') { if (!h.mort) boss(e, dt); } else pense(e, dt); }
    for (let j = 0; j < i; j++) { const o = ennemis[j]; if (o.mort) continue; const dx = e.x - o.x, dz = e.z - o.z, d = hypot(dx, dz), m = (e.ry + o.ry) * 0.9; if (d < m && d > 0.001) { const k = (m - d) / d * 0.5, pe = e.d.boss ? 0 : 1, po = o.d.boss ? 0 : 1; e.x += dx * k * pe; e.z += dz * k * pe; o.x -= dx * k * po; o.z -= dz * k * po; } }
    if (!e.repos) zone.corrige(e, min(0.8, e.ry * 0.8));
  }
  // projectiles
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i]; p.t += dt; if (p.spirale) p.a += p.spirale * dt / (0.35 + p.t); if (p.spin) p.m.rotation.y += p.spin * dt; if (p.roule) p.m.rotation.x += 9 * dt; if (p.retour && p.t > p.d * 0.5) { if (!p.ret) { p.ret = 1; p.vus.clear(); } p.a = atan2(h.x - p.x, h.z - p.z); if (hypot(h.x - p.x, h.z - p.z) < 0.9) p.t = 99; else p.t = min(p.t, p.d * 0.95); } if (p.suit) { const c = p.ami ? proche(p.x, p.z, 13, p.vus) : h.mort ? null : h; if (c) { const q = ecartA(atan2(c.x - p.x, c.z - p.z), p.a); p.a += max(-p.suit * dt, min(p.suit * dt, q)); if (!p.spin) p.m.rotation.y = p.a; } } p.x += sin(p.a) * p.v * dt; p.z += cos(p.a) * p.v * dt; p.m.position.x = p.x; p.m.position.z = p.z; if (p.tr) fx.part(p.x, p.y + 0.5 * !p.y + 0.1, p.z, { n: 2, c: p.tr, v: 0.6, vy: 0.6, r: 0.2, d: 0.35, g: 0 });
    if (p.ami) { for (const e of vivants()) if (!p.vus.has(e) && hypot(e.x - p.x, e.z - p.z) < p.r + e.ry) { p.vus.add(e); blesse(e, p.deg, p.sk ? { ...p.o, direct: p.base ? 1 : 0, chaine: 0 } : { recul: p.lance && S.pouvoirs.has('langue') ? 0 : p.suit ? 1 : 3, direct: 1, chaine: 0 }); if (p.base) surCoup(e, p.deg); if (p.stun) { e.stun = max(e.stun, e.d.boss ? 0.35 : p.stun); annule(e); } if (p.lance && S.pouvoirs.has('langue') && !e.d.boss) { const d = hypot(e.x - h.x, e.z - h.z), q = max(0, d - 2) * 7; e.kx += (h.x - e.x) / d * q; e.kz += (h.z - e.z) / d * q; } if (p.suit || p.arret) { p.t = 99; p.px = 1; break; } } } else if (hypot(h.x - p.x, h.z - p.z) < p.r && !h.mort && h.esq <= 0) { if (subit(p.deg, p.niv)) p.t = 99; }
    if (p.t > p.d && p.lance && !p.sk && S.pouvoirs.has('ricochet')) for (let k = 0; k < 4; k++) allie('#ffd98a', p.x, p.z, p.a + 0.78 + k * 1.57, S.att * 0.9, 13, 1.4);
    if (p.t > p.d || (!p.garde && !p.retour && !p.spirale && zone.sdf(p.x, p.z) > 1)) { if (p.fin) p.fin(p); if (p.sk && !p.fin) fx.part(p.x, p.y, p.z, { n: 5, c: p.c, v: 1.6, vy: 1, r: 0.15, d: 0.35 }); scene.remove(p.m); if (!p.garde) p.m.material.dispose(); projs.splice(i, 1); }
  }
  // flaques
  for (let i = zonesFeu.length - 1; i >= 0; i--) { const f = zonesFeu[i]; f.t -= dt; if (f.suit) { f.x = h.x; f.z = h.z; } if (f.m) solVit(f); if (f.arme > 0) { f.arme -= dt; } f.k = (f.k || 0) - dt; if (random() < (f.neige || f.fleches ? 0 : 0.35)) fx.part(f.x, 0.15, f.z, { c: f.c, v: 0.3, vy: 1.8, r: f.r * 0.7, d: 0.5, g: -1, t: 0.3 }); if (f.k <= 0 && !(f.arme > 0)) { f.k = 0.4; if (f.ennemi) { if (hypot(h.x - f.x, h.z - f.z) < f.r && h.esq <= 0) subit(f.deg, f.niv, { sur: true }); } else { if (f.gel) for (const e of vivants()) if (hypot(e.x - f.x, e.z - f.z) < f.r + e.ry) e.lent = 2; if (f.maudit) for (const e of vivants()) if (hypot(e.x - f.x, e.z - f.z) < f.r + e.ry) e.maudit = 0.6; if (hypot(h.x - f.x, h.z - f.z) < f.r) { if (f.soin) soigne(S.vieMax * f.soin, true); if (f.abri || f.maudit === 2) h.abri = 0.6; if (f.fort) h.fort = 0.6; } zoneDeg(f.x, f.z, f.r, f.deg, { el: f.el || (f.gel ? 'g' : 'f'), petit: 1, muet: 1, pasCrit: 1 }); } } if (f.t <= 0) { if (f.m) scene.remove(f.m); zonesFeu.splice(i, 1); } }
  // alliés
  if (S.pouvoirs.has('lucioles')) lucioles.forEach((m, i) => { const a = temps * 3.4 + i * PI, x = h.x + cos(a) * 1.9, z = h.z + sin(a) * 1.9; m.position.set(x, 1, z); m.k = (m.k || 0) - dt; if (random() < 0.5) fx.part(x, 1, z, { c: '#ffd070', v: 0.2, vy: 0, d: 0.3, g: 0, t: 0.18 }); if (m.k <= 0) { for (const e of vivants()) if (hypot(e.x - x, e.z - z) < e.ry + 0.45) { m.k = 0.3; blesse(e, S.att * 0.45, { petit: 1, muet: 1 }); break; } } });
  if (S.pouvoirs.has('soleil') && !h.mort) { fx.part(h.x + 0.6, 2.3, h.z, { n: 1, c: '#ffc850', v: 0.3, vy: 0.3, r: 0.1, d: 0.5, g: 0, t: 0.5 }); h.soleilT -= dt; if (h.soleilT <= 0) { const c = cible(9); if (c && enCombat) { h.soleilT = 0.85; fx.eclair({ x: h.x + 0.6, z: h.z }, c); blesse(c, S.att * 1.1, { el: 'f', muet: 1 }); } } }
  if (S.pouvoirs.has('crapaudine') && !h.mort && enCombat && (h.crapT -= dt) <= 0) { const c = cible(11); if (c) { h.crapT = 7; const X = c.x, Z = c.z, q = new THREE.Mesh(gPoing, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.6, 0.4), transparent: true, opacity: 0.7 })); fx.objet(q, 0.6, (k) => { q.position.set(h.x + (X - h.x) * k, 0.8 + sin(k * PI) * 5, h.z + (Z - h.z) * k); }); planifie(0.58, () => { A.son.choc(); secousse = max(secousse, 0.4); fx.anneau(X, Z, 3.6, '#b6ff5a', 0.45); zoneDeg(X, Z, 3.2, S.att * 3, { stun: 0.6 }); }); } }
  if (S.pouvoirs.has('septlieues') && h.vit > 3) { h.tempsBottes += h.vit * dt; if (h.tempsBottes > 5) { h.tempsBottes = 0; const c = cible(10); if (c && enCombat) foudre(c, S.att * 1.3); } }
  for (let i = tornades.length - 1; i >= 0; i--) { const t = tornades[i], c = proche(t.x, t.z, 9); t.t -= dt; if (c) t.a += ecartA(atan2(c.x - t.x, c.z - t.z), t.a) * min(1, dt * 2); else t.a += dt; t.x += sin(t.a) * 4.2 * dt; t.z += cos(t.a) * 4.2 * dt; for (let k = 0; k < 4; k++) { const y = random() * 3, q = temps * 14 + y * 2 + k * 1.6, r = 0.35 + y * 0.32; fx.part(t.x + cos(q) * r, y, t.z + sin(q) * r, { c: '#ffd0e8', v: 0.2, vy: 0.8, d: 0.3, g: 0, t: 0.32 }); } t.k -= dt; if (t.k <= 0) { t.k = 0.3; zoneDeg(t.x, t.z, 1.6, S.att * (t.m || 0.55), { petit: 1, muet: 1 }); } if (t.t <= 0) tornades.splice(i, 1); }
  if (S.pouvoirs.has('couronne') && !h.mort && (h.harde -= dt) <= 0 && enCombat && cible(12)) { h.harde = 5; harde(3, 1.6); }
  if (h.double > 0) { h.double -= dt; h.dbt -= dt; const e = proche(h.dbx, h.dbz, 9); if (e) { const a = atan2(e.x - h.dbx, e.z - h.dbz), d = hypot(e.x - h.dbx, e.z - h.dbz) - e.ry; spectre.g.rotation.y = a; if (d > 1.7) { h.dbx += sin(a) * 7 * dt; h.dbz += cos(a) * 7 * dt; } else if (h.dbt <= 0) { h.dbt = 0.42; spectre.etat.attaque = spectre.etat.dureeAtt = 0.38; spectre.etat.coup = (spectre.etat.coup + 1) % 3; fx.arc(h.dbx, h.dbz, a, 2.6, '#ff6fb1', 1, 2.4, 0.22); blesse(e, S.att * 0.7, { muet: 1 }); } } spectre.g.position.set(h.dbx, 0, h.dbz); if (h.double <= 0) { spectre.g.visible = false; fx.part(h.dbx, 1, h.dbz, { n: 30, c: '#ff6fb1', v: 2, r: 0.4 }); } }
  // butin et orbes
  for (let i = butins.length - 1; i >= 0; i--) { const b = butins[i]; b.t += dt; const k = min(1, b.t / 0.5); b.x = b.x + (b.tx - b.x) * min(1, dt * 8); b.z = b.z + (b.tz - b.z) * min(1, dt * 8); b.m.position.set(b.x, 0.5 + sin(k * PI) * 1.6 + sin(temps * 2 + i) * 0.06, b.z); b.m.userData.m.rotation.y = temps * 1.6; if (b.t > 0.75 && !h.mort && hypot(b.x - h.x, b.z - h.z) < 1.35) { if (H.sac.length >= SAC && !(b.o.rar <= H.autoRec)) { if (temps - (jeu.plein || -9) > 3) { jeu.plein = temps; ui.prise('Sac plein : recycle des objets', '#ff9a8a'); } continue; } prend(b.o); enleveB(b); butins.splice(i, 1); A.son.clic(); } }
  for (let i = orbes.length - 1; i >= 0; i--) { const o = orbes[i]; o.t += dt; o.x += o.vx * dt; o.z += o.vz * dt; o.vx *= 1 - 3 * dt; o.vz *= 1 - 3 * dt; o.vy -= 14 * dt; o.y = max(0.4, o.y + o.vy * dt); const d = hypot(h.x - o.x, h.z - o.z), ut = o.k !== 'vie' || h.pv < S.vieMax; if (o.t > 0.6 && d < (S.pouvoirs.has('aimant') ? 14 : 4.2) && !h.mort && ut) { const v = 11 * dt; o.x += (h.x - o.x) / d * v; o.z += (h.z - o.z) / d * v; o.y += (1 - o.y) * dt * 8; o.vy = 0; if (d < 0.7) { scene.remove(o.m); o.m.material.dispose(); orbes.splice(i, 1); if (o.q) { const g = gemmes(H); g[o.q] = (g[o.q] || 0) + 1; ui.prise(nomG(o.q), coulG(o.q)); A.son.equipe(); sauve(); } if (o.k === 'vie') soigne(S.vieMax * (S.pouvoirs.has('aimant') ? 0.26 : 0.13)); if (o.k === 'pot') { h.pot = min(potMax(), h.pot + 1); ui.prise('+1 potion', '#ff9aa4'); } if (o.k === 'eclat') { const n = 2 + round(nivZone * 0.8 + random() * 3); H.eclats += n; ui.prise(`+${n} éclats`, '#9fd8ff'); } if (o.k === 'cle') { H.cles++; ui.prise(`Éclat de clé (${H.cles})`, '#ffcf6a'); A.son.butin(2); } sauve(); continue; } } o.m.position.set(o.x, o.y, o.z); o.m.rotation.y = temps * 3; }
  if (sauveT > 0 && (sauveT -= dt) <= 0) ecris();
}

/* ---------- Retour au manoir, même en plein combat ---------- */
function rappel() { if (pause || transition || h.mort || zone.nom === 'hall') return; if (h.rappel > 0) { h.rappel = 0; return; } h.rappel = 1.6; A.son.lanterne(); fx.anneau(h.x, h.z, 3, '#ffc870', 1.4); }
$('#bManoir').addEventListener('click', rappel);

/* ---------- Interactions ---------- */
let prochainI = null;
function interactions() { prochainI = null; for (const o of zone.inter) if (!o.fait && !(o.id === 'quete' && !(enCours() && o.k === H.etape)) && (!enCombat || o.id === 'retour' || zone.nom === 'hall') && hypot(o.x - h.x, o.z - h.z) < o.r && !(o.id === 'autel' && bossSpawn) && !h.mort) { prochainI = o; break; } ui.agir(prochainI); }
function agir() {
  const o = prochainI; if (!o || pause || transition) return; A.son.clic();
  if (o.id === 'retour') return entre({ nom: 'hall' }); if (o.id === 'pnj') return ui.parle(o); if (o.id === 'quete') return faitObjet(o); if (o.id === 'route') return ui.chapitres();
  if (o.id === 'ev') return o.f(); if (o.id === 'contrats') return ui.contrats(); if (o.id === 'miroir') return ui.miroir(); if (o.id === 'terres') return ui.terres(); if (['jardin', 'trophees', 'abime'].includes(o.id)) return ui[o.id]();
  if (o.id === 'porte') return o.ok ? ui.rangs(o.porte) : ui.dit(o.titre, `${o.txt}\n\n${PORTES[o.porte].ouvre} pour l’ouvrir.`); if (o.id === 'autel') return ui.autel(appelleBoss);
  if (o.id === 'lanterne') { o.fait = true; evt('lanterne'); o.l.userData.flamme.visible = true; A.son.lanterne(); fx.anneau(o.x, o.z, 3, '#ffc870', 0.7); fx.part(o.x, 2, o.z, { n: 30, c: '#ffc870', v: 1.5, vy: 1.5, d: 1 }); const n = zone.lanternes.filter((q) => q.fait).length; if (n === 4 && !zone.grille.ouverte) { zone.grille.ouverte = true; zone.obst = zone.obst.filter((q) => !zone.grille.obs.includes(q)); zone.anims.push((t, dt) => { zone.grille.m.position.y = max(-2.9, zone.grille.m.position.y - dt * 1.6); }); A.son.choc(); ui.annonce('La grille s’ouvre', 'Quelque part à l’est de la clairière du golem'.replace('est', zone.miroir > 0 ? 'est' : 'ouest'), 3); } else ui.annonce(`${n} lanterne${n > 1 ? 's' : ''} sur 4`, '', 1.4); }
  if (o.id === 'coffre') { o.fait = true; if (random() < (o.rare ? 1 : 0.45)) planifie(0.5, () => gemme({ x: o.x, z: o.z + 1 }, gemmeAuHasard(nivZone))); evt('coffre'); A.son.coffre(); const c = o.c.userData.couv; let k = 0; zone.anims.push((t, dt) => { if (k < 1) { k = min(1, k + dt * 3); c.rotation.x = -1.9 * k; } }); fx.part(o.x, 0.8, o.z, { n: 36, c: o.rare ? '#ffb040' : '#bfe0ff', v: 2, vy: 5, r: 0.3, d: 1 }); const b = S.chance + (lieu.nom === 'porte' ? chanceRang(H.rang) : 10) + (o.rare ? 250 : 40), s = { x: o.x, z: o.z + 1.1 }; for (let i = 0; i < (o.rare ? 3 : 2); i++) planifie(0.3 + i * 0.2, () => lache(s, L.creeObjet(nivZone + (o.rare ? 1 : 0), L.tireRarete(b, o.rare ? 2 : 1)))); orbe(s, 'eclat'); if (o.rare) { orbe(s, 'eclat'); if (lieu.obj === 'cles') orbe(s, 'cle'); } }
}

/* ---------- Caméra, dessin ---------- */
const cp = new THREE.Vector3(), cv = new THREE.Vector3(), pr = new THREE.Vector3();
function camPos(net) {
  const dt = net ? 1 : camPos.dt || 0.016, k = net ? 1 : 1 - Math.exp(-7 * dt); camZ += (camZoom - camZ) * (net ? 1 : 1 - Math.exp(-6 * dt)); const z = camZ, po = cam.aspect < 1;
  let cx = h.x + h.mx * 0.16, cz = h.z + h.mz * 0.16; if (bossActif) { cx += (bossActif.x - h.x) * 0.36; cz += (bossActif.z - h.z) * 0.36; } if (zone.nom === 'hall') { cz = min(cz, po ? 17.5 : 19.5); cx = max(-7.5, min(7.5, cx)); } const fo = foyer || h; cx += (fo.x - cx) * z; cz += (fo.z - cz) * z; cp.x += (cx - cp.x) * k; cp.z += (cz - cp.z) * k;
  const D = (dist * (bossActif ? 1.13 : 1)) * (1 - z) + (foyer ? 6.2 : po ? 9.6 : 7.5) * z, el = 0.97 * (1 - z) + 0.2 * z; const s = secousse * 0.35 * (1 - z), sx = (random() - 0.5) * s, sy = (random() - 0.5) * s;
  cam.position.set(cp.x + sx, D * sin(el) + 0.6 + sy + z * 0.3, cp.z + D * cos(el)); cam.lookAt(cp.x + sx, 0.6 + sy - z * (foyer ? (po ? 0.55 : -0.3) : po ? 1.95 : -0.3), cp.z - 0.6 * (1 - z)); if (z > 0.01) { if (po || foyer) cam.setViewOffset(W, Hh, 0, 0, W, Hh); else cam.setViewOffset(W, Hh, W * 0.24 * z, 0, W, Hh); } else if (cam.view) cam.clearViewOffset();
  if (!demarre) { cam.clearViewOffset(); cam.position.set(sin(temps * 0.13) * 0.8, 3.1, po ? 7.5 : 3.5); cam.lookAt(0, po ? 1.6 : 2.0, -12); }
  const bn = fleaux.includes('nuit') ? 0.62 : 1; scene.fog.near = D + (zone.brume[0] - 20) * bn - (bn < 1 ? 6 : 0); scene.fog.far = D + (zone.brume[1] - 20) * bn; soleil.position.set(cp.x + zone.soleil[2][0], zone.soleil[2][1], cp.z + zone.soleil[2][2]); soleil.target.position.set(cp.x, 0, cp.z);
  const e = 0.05; soleil.position.x = round(soleil.position.x / e) * e; lampe.position.set(h.x - 0.4, 3, h.z + 1.3); uHeros.value.set(h.x, 0.9, h.z).applyMatrix4((cam.updateMatrixWorld(), cam.matrixWorldInverse));
}
function dessine(dt) {
  camPos.dt = dt; const enOurs = h.buffs.ours > 0; HM.g.visible = !enOurs; if (enOurs || (ours && ours.g.visible)) dessineOurs(enOurs); const ech = h.buffs.avatar > 0 ? 1.35 : 1; HM.g.scale.setScalar(HM.g.scale.x + (ech - HM.g.scale.x) * min(1, dt * 8)); HM.g.position.set(h.x, h.saut || 0, h.z); HM.g.rotation.y = camZ > 0.02 ? h.ang + ecartA(0.25 + sin(temps * 0.4) * 0.35, h.ang) * camZ : h.ang;
  HM.anime(temps, dt, { vit: pause ? 0 : h.vit, esquive: h.esq > 0 || (h.bond && !h.bond.plat) ? 1 : 0, tourne: h.tourne > 0 ? 1 : 0, mort: h.mort, incante: h.incante, touche: h.touche }); if (h.double > 0) spectre.anime(temps + 3, dt, { vit: 3 });
  HM.mat.userData.u.uFlash.value.setRGB(h.touche * 0.5 + (h.buffs.cri > 0 ? 0.08 : 0) + (h.buffs.avatar > 0 ? 0.1 : 0), h.touche * 0.05 + (h.buffs.avatar > 0 ? 0.06 : 0), h.touche * 0.05 + (h.buffs.fumee > 0 ? 0.2 : 0)); dessineInvocs(dt); CO.dessine(dt, pause);
  for (const e of ennemis) { const g = e.R.g; g.visible = abs(e.x - cp.x) < 15 && e.z - cp.z < 13 && e.z - cp.z > -26; if (!g.visible) continue; e.flash = max(0, e.flash - dt * 7); g.position.set(e.x, e.mort > 0.45 && !e.d.boss ? -(e.mort - 0.45) * 1.5 : e.mort && e.vol ? sin(min(1, e.mort / 0.45) * PI) * e.vol : 0, e.z); if (e.stun > 0) g.position.x += sin(temps * 50) * 0.02; g.rotation.y = e.ang; const f = e.flash * 0.8, u = e.R.mat.userData.u.uFlash.value; u.setRGB(f + (e.feu > 0 ? 0.12 : 0), f + (e.inv > 0 ? 0.15 : 0), f + (e.lent > 0 ? 0.16 : 0) + (e.stun > 0 ? 0.12 : 0)); animeE(e.R, temps + e.ph, e.v, e.acte ? { nom: e.acte.nom, p: min(1, e.acte.t / e.acte.d) } : null, e.mort, dt); }
  if (zone.lumieres.length > 3 && (dessine.t = (dessine.t || 0) - dt) < 0) { dessine.t = 0.35; const l = zone.lumieres.map((q) => [hypot(q.p[0] - cp.x, q.p[2] - cp.z), q]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); for (const p of pts) if (!l.includes(p.userData)) { const q = l.find((o) => !pts.some((u) => u.userData === o)); if (q) { p.color.set(q.c); p.distance = q.d; p.position.set(...q.p); p.userData = q; } } }
  pts.forEach((p) => { const l = p.userData; if (l.i) p.intensity = l.i * (l.vac ? 0.85 + 0.15 * sin(temps * 9 + sin(temps * 23)) : 1); }); lampe.intensity = (17 + sin(temps * 7) * 1.2) * (1 - camZ * 0.6) * (zone.lampe ?? 1);
  if (!pause || zone.nom === 'hall') for (const f of zone.feux || []) if (random() < 0.7 && hypot(f.x - cp.x, f.z - cp.z) < 20) fx.part(f.x, f.y, f.z, { n: 1, c: random() < 0.5 ? '#ff8a30' : '#ffb850', v: 0.25, vy: 2.6 * f.e, r: 0.35 * f.e, ry: 0.1, d: 0.7 * f.e, g: -0.5, t: 0.42 * f.e, l: 1.3 });
  for (const p of pnjs) if (abs(p.g.position.x + (p.prison ? p.prison.x : 0) - cp.x) < 18) p.anime(temps, dt, h.x - p.g.position.x - (p.prison ? p.prison.x : 0), h.z - p.g.position.z - (p.prison ? p.prison.z : 0)); for (const o of objs) { const u = o.g.userData; if (u.tourne) { u.tourne.rotation.y = temps * 1.2; u.tourne.position.y = 1.05 + sin(temps * 2 + o.i) * 0.12; if (!o.fait && random() < 0.15) fx.part(o.x, 1, o.z, { c: '#ffe2a0', v: 0.3, vy: 0.8, r: 0.4, d: 0.8, g: 0 }); } if (u.feu && random() < 0.8 && hypot(o.x - cp.x, o.z - cp.z) < 20) fx.part(o.x, u.feu.y, o.z, { c: random() < 0.5 ? '#ff8a30' : '#ffb850', v: 0.3, vy: 3.2, r: 0.35, ry: 0.1, d: 0.8, g: -0.5, t: 0.5, l: 1.2 }); }
  zone.update(temps, dt); fx.update(dt, temps, cp); fx.u.ech.value = Hh * dpr / (2 * Math.tan(cam.fov * PI / 360)); secousse = max(0, secousse - dt * 1.9); camPos();
  comp.render(); surimpression();
}
const proj = (x, y, z) => { pr.set(x, y, z).project(cam); return pr.z < 1 ? [(pr.x * 0.5 + 0.5) * W, (-pr.y * 0.5 + 0.5) * Hh] : null; };
function surimpression() {
  c2.setTransform(D2, 0, 0, D2, 0, 0); c2.clearRect(0, 0, W, Hh); if (camZ > 0.5) return; c2.textAlign = 'center'; c2.lineJoin = 'round';
  c2.textAlign = 'center'; for (const e of ennemis) if (e.d.spec && !e.elite && !e.mort && !e.voile && e.R.g.visible && hypot(e.x - h.x, e.z - h.z) < 11) { const p = proj(e.x, e.R.h + 0.6, e.z); if (p) { c2.font = '700 12px Alegreya Sans, sans-serif'; c2.lineWidth = 3; c2.strokeStyle = '#0a0710d0'; c2.strokeText(e.nom, p[0], p[1]); c2.fillStyle = '#ffcf9a'; c2.fillText(e.nom, p[0], p[1]); } }
  for (const e of ennemis) { if (e.mort || e.d.boss || !e.R.g.visible || (e.pv >= e.pvM && !e.elite)) continue; const p = proj(e.x, e.R.h * (e.elite ? 1.3 : 1) + 0.25, e.z); if (!p) continue; const w = e.elite ? 66 : 40; e.pvA += (e.pv - e.pvA) * 0.12; c2.fillStyle = '#0a0710cc'; c2.fillRect(p[0] - w / 2 - 1, p[1] - 1, w + 2, 7); c2.fillStyle = '#ffd9a0'; c2.fillRect(p[0] - w / 2, p[1], w * max(0, e.pvA / e.pvM), 5); c2.fillStyle = e.elite ? '#ff9a3a' : '#e2484a'; c2.fillRect(p[0] - w / 2, p[1], w * max(0, e.pv / e.pvM), 5); if (e.elite && e.etat !== 'dort') { c2.font = '700 14px "Alegreya Sans",sans-serif'; c2.lineWidth = 3; c2.strokeStyle = '#000b'; c2.strokeText(e.nom, p[0], p[1] - 6); c2.fillStyle = '#ffcf8a'; c2.fillText(e.nom, p[0], p[1] - 6); } }
  c2.lineWidth = 3; for (const b of butins) { if (b.o.rar < 1 || b.t < 0.5) continue; const nm = b.o.nom + (L.majeurs(b.o) ? ' ' + '★'.repeat(L.majeurs(b.o)) : ''); const p = proj(b.x, 1.15, b.z); if (!p) continue; c2.font = `700 ${b.o.rar > 2 ? 16 : 14}px "Alegreya Sans",sans-serif`; const w = c2.measureText(nm).width; c2.fillStyle = '#0a0710b8'; c2.fillRect(p[0] - w / 2 - 6, p[1] - 14, w + 12, 20); c2.fillStyle = L.coulObjet(b.o); c2.fillText(nm, p[0], p[1] + 1); }
  for (const t of fx.textes) { const k = t.t / t.d, p = proj(t.x + t.vx * k, t.y + 0.4 + k * 1.3, t.z); if (!p) continue; const s = 21 * t.e * (k < 0.12 ? 0.6 + k * 5 : 1.2 - k * 0.3); c2.globalAlpha = min(1, (1 - k) * 2.4); c2.font = `800 ${s}px "Alegreya Sans",sans-serif`; c2.lineWidth = 4; c2.strokeStyle = '#120a14'; c2.strokeText(t.s, p[0], p[1]); c2.fillStyle = t.c; c2.fillText(t.s, p[0], p[1]); } c2.globalAlpha = 1;
  if (zone.nom === 'hall' && !pause) for (const p of pnjs) { const q = queteDe(p.k); if (!q || q.etat === 'cours') continue; const w = proj(p.g.position.x, 2.35, p.g.position.z); if (!w) continue; c2.font = '700 34px "Grenze Gotisch",serif'; c2.lineWidth = 5; c2.strokeStyle = '#2a1408'; c2.fillStyle = q.etat === 'pret' ? '#8ff0a4' : '#ffd84f'; const y = w[1] + sin(temps * 3) * 3; c2.strokeText(q.etat === 'pret' ? '?' : '!', w[0], y); c2.fillText(q.etat === 'pret' ? '?' : '!', w[0], y); }
  if (!pause && !bossActif && !h.mort) { let b = null, m = 1e9; for (const q of cibles()) { const d = hypot(q.x - h.x, q.z - h.z); if (d < m) { m = d; b = q; } } if (b && m > 7) { const p = proj(h.x, 1, h.z), q = atan2(b.x - h.x, b.z - h.z), e = proj(h.x + sin(q) * 2, 1, h.z + cos(q) * 2); if (p && e) { const w = atan2(e[1] - p[1], e[0] - p[0]), R = min(W, Hh) * 0.27, X = p[0] + cos(w) * R, Y = p[1] + sin(w) * R; c2.save(); c2.translate(X, Y); c2.rotate(w); c2.globalAlpha = 0.75 + 0.25 * sin(temps * 5); c2.fillStyle = '#ffc85c'; c2.strokeStyle = '#2a1408'; c2.lineWidth = 3; c2.beginPath(); c2.moveTo(15, 0); c2.lineTo(-8, 11); c2.lineTo(-3, 0); c2.lineTo(-8, -11); c2.closePath(); c2.stroke(); c2.fill(); c2.restore(); c2.globalAlpha = 1; } } }
  { const e = OB.compagnon, p = e && proj(e.x, 2.15, e.z); if (p) { c2.fillStyle = '#0a0710cc'; c2.fillRect(p[0] - 31, p[1] - 1, 62, 8); c2.fillStyle = '#7fe08c'; c2.fillRect(p[0] - 30, p[1], 60 * max(0, e.pv / 100), 6); } }
  const a = zone.arene; if (bossActif && a && a.sur) { c2.strokeStyle = '#9fe4ffcc'; c2.lineWidth = 3; c2.beginPath(); let d = false; for (let i = 0; i <= 48; i++) { const q = i / 48 * 6.283, p = proj(a.x + cos(q) * a.sur, 0.1, a.z + sin(q) * a.sur); if (p) { d ? c2.lineTo(...p) : c2.moveTo(...p); d = true; } } c2.stroke(); }
}

/* ---------- Boucle ---------- */
let der = 0, moy = 16, nT = 0, stable = 0;
function boucle(t) {
  requestAnimationFrame(boucle); if (window.__fige || !zone) return; const br = t - der; der = t; let dt = min(0.05, br / 1000 || 0.016);
  if (br < 200) { moy += (br - moy) * 0.04; if (++nT > 120 && moy > 25) { nT = 0; if (bloom.enabled) bloom.enabled = false; else if (soleil.shadow.mapSize.x > 1024) { soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.map?.dispose(); soleil.shadow.map = null; } else if (dpr > 1.4) { dpr = max(1.4, dpr - 0.3); taille(); } } }
  avance(dt); dessine(dt); ui.hud(); A.musique();
}
function avance(dt) { if (pause) { temps += dt; return; } if (gel > 0) { gel -= dt; return; } if (lent > 0) { lent -= dt; dt *= 0.35; } const X = h.x, Z = h.z; pas(dt); if (!isFinite(h.x + h.z)) { h.x = X; h.z = Z; h.dx = h.dz = h.ex = h.ez = h.dash = 0; } for (const e of ennemis) if (!isFinite(e.x + e.z)) { e.x = zone.arene ? zone.arene.x : h.x; e.z = zone.arene ? zone.arene.z : h.z + 2; } interactions(); }

/* ---------- Commandes ---------- */
const jEl = $('#joy'), jB = $('#joy i');
addEventListener('pointerdown', (e) => {
  A.reveille(); if (pause || e.target.closest('button,#panneau,#dialogue,#titre') || e.pointerType === 'mouse') return; if (e.clientX > W * 0.58 || joy.id !== null) return;
  joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; jEl.classList.add('on'); jEl.style.cssText = `left:${e.clientX - 62}px;top:${e.clientY - 62}px;bottom:auto`;
});
addEventListener('pointermove', (e) => { if (e.pointerId !== joy.id) return; let x = e.clientX - joy.ox, y = e.clientY - joy.oy; const l = hypot(x, y), m = 48; if (l > m) { const k = (l - m) / l; if (l > 74) { joy.ox += x * k * 0.5; joy.oy += y * k * 0.5; } x = x / l * m; y = y / l * m; } joy.x = x / m; joy.y = y / m; if (hypot(joy.x, joy.y) < 0.14) joy.x = joy.y = 0; jB.style.transform = `translate(${x}px,${y}px)`; });
const finJ = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; jEl.classList.remove('on'); jEl.style.cssText = ''; jB.style.transform = ''; } };
addEventListener('pointerup', finJ); addEventListener('pointercancel', finJ);
document.querySelectorAll('#cmd button').forEach((b) => { const c = b.dataset.c, f = () => { b.classList.remove('p'); if (c === 'att') cmd.att = false; }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('p'); if (pause) return; if (c === 'att') cmd.att = true; if (c === 'esq') esquive(); if (c === 's1') competence(0); if (c === 's2') competence(1); if (c === 's3') competence(2); if (c === 'pot') potion(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, f); });
$('#agir').addEventListener('click', agir);
canvas.addEventListener('mousedown', () => { if (!pause) cmd.att = true; }); addEventListener('mouseup', () => { cmd.att = false; });
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (e.repeat) return; if (k === 'escape') return ui.echap(); if (k === 'i' || k === 'tab') { e.preventDefault(); return ui.sac(); } if (pause) return; touches[k] = 1; if (k === ' ' || k === 'j') cmd.att = true; if (k === 'shift' || k === 'k') esquive(); if (k === '1' || k === '&') competence(0); if (k === '2' || k === 'é') competence(1); if (k === '3' || k === '"') competence(2); if (k === 'f' || k === '4') potion(); if (k === 'e') agir(); });
addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); touches[k] = 0; if (k === ' ' || k === 'j') cmd.att = false; });
addEventListener('blur', () => { for (const k in touches) touches[k] = 0; cmd.att = false; joy.id = null; joy.x = joy.y = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { ecris(); if (demarre && !pause) ui.menu(); } });
for (const k of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(k, (e) => e.preventDefault());

/* ---------- Départ ---------- */
A.muter(H.muet); taille(); charge({ nom: 'hall' }); h.z = -3.5; camPos(true); requestAnimationFrame(boucle);
const bj = $('#jouer'); bj.disabled = false; ui.titre();
bj.addEventListener('click', () => { A.reveille(); demarre = true; $('#titre').classList.add('off'); $('#hud').hidden = false; h.z = 7; camPos(true); if (!H.classe) return ui.classes(); debut(); });
function debut() { if (!H.intro) { H.intro = true; ecris(); ui.dit('Le manoir', 'La lettre du notaire disait : « une maison, et ce qu’il y a derrière ».\n\nIl y a cinq portes. Une vieille dame attend près du feu.', 'Entrer'); } else pauseJeu(false); }
// 7 appuis sur la ligne de version : mode admin
{ let n = 0, t = 0; $('#version').addEventListener('click', () => { const d = Date.now(); n = d - t < 900 ? n + 1 : 1; t = d; if (n >= 7) { n = 0; if (!ADM.on) return ui.codeAdmin(); ADM.on = false; ecrisAdm(); ui.titre('Mode Admin désactivé'); } }); }
window.claude?.hot?.snapshot?.(() => { ecris(); return {}; });
Object.defineProperties(jeu, Object.getOwnPropertyDescriptors({ debut, ajoute: (a) => ajouteE(a), evt, CL: { CLASSES }, get invocs() { return invocs; }, get zonesFeu() { return zonesFeu; }, SK, faitObjet, apparaitBoss, get objs() { return objs; }, get bossSpawn() { return bossSpawn; }, camPos, pas, avance, dessine, charge, cmd, joy, esquive, competence, potion, agir, appelleBoss, lache, taille, cam, get prochainI() { return prochainI; }, get butins() { return butins; }, get orbes() { return orbes; }, get pause() { return pause; }, blesse, ui, L, get temps() { return temps; }, fx }));
window.__jeu = jeu;
