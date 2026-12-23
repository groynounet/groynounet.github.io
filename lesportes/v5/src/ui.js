// Interface : barres, carte, sac, fiches d'objets, rangs, dialogues.
import * as THREE from 'three';
import * as L from './loot.js';
import { creeButin } from './heros.js';
import { OBJECTIFS, objectifDe } from './objectifs.js';
import { FLEAUX, fleauxDe, conseil, niveauRang, chanceRang, compAuNiveau, cdComp, SAC } from './game.js';
import { ecrans, BOSS_NOM } from './ecrans.js';
import { pointsLibres, CLASSES } from './classes.js';
import { CHAPITRES, PORTES, NOMS, MAUD_LIBRE, BLA } from './histoire.js';

const $ = (s) => document.querySelector(s), html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const coul = (o) => L.coulObjet(o), slotNom = Object.fromEntries(L.EMPLACEMENTS.map((e) => [e.id, e.nom]));
const val = (c, f = 1) => `${L.CARACS[c.k].neg ? '−' : '+'}${Math.round(c.v * f)}${L.CARACS[c.k].u === '%' ? ' %' : ''}`;
const MAJ = (t) => t[0].toUpperCase() + t.slice(1);

export class UI {
  constructor(j) {
    this.j = j; this.vig = new Map(); this.onglet = 'sac'; this.filtre = null; this.carteT = 0; this.v = {};
    this.p = $('#panneau'); $('#bSac').onclick = () => this.sac(); $('#niv').onclick = () => this.sac(); $('#bMenu').onclick = () => this.menu();
    this.rec = new Set([0, 1]); this.p.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { j.son.clic(); this.action(b.dataset.a, b.dataset.v); } });
    this.sc = new THREE.Scene(); this.sc.add(new THREE.HemisphereLight(0xffffff, 0x554466, 2.2)); const d = new THREE.DirectionalLight(0xffffff, 3.2); d.position.set(2, 3, 4); this.sc.add(d);
    this.ca = new THREE.PerspectiveCamera(30, 1, 0.1, 20); this.rt = new THREE.WebGLRenderTarget(112, 112, { samples: 4 });
  }
  // Vignette d'un objet : rendue une fois en 3D puis gardée
  image(o) {
    const k = `${o.slot}|${o.base}|${o.rar}`; if (this.vig.has(k)) return this.vig.get(k);
    const r = this.j.rendu, g = creeButin({ ...o, rar: o.rar }); if (g.userData.rayon) g.remove(g.userData.rayon); const a = o.slot === 'arme'; g.userData.m.rotation.set(a ? 0 : 0.12, a ? 0.35 : o.slot === 'bottes' ? -0.9 : 0.4, a ? -0.75 : g.userData.m.rotation.z); this.sc.add(g);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), m = Math.max(s.x, s.y); this.ca.position.set(c.x, c.y, c.z + m * 2.25); this.ca.lookAt(c);
    const col = new THREE.Color(), al = r.getClearAlpha(); r.getClearColor(col); r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); r.render(this.sc, this.ca); const px = new Uint8Array(112 * 112 * 4); r.readRenderTargetPixels(this.rt, 0, 0, 112, 112, px); r.setRenderTarget(null); r.setClearColor(col, al);
    this.sc.remove(g); const cv = document.createElement('canvas'); cv.width = cv.height = 112; const x = cv.getContext('2d'), im = x.createImageData(112, 112); for (let y = 0; y < 112; y++) for (let i = 0; i < 112; i++) { const p = ((111 - y) * 112 + i) * 4, q = (y * 112 + i) * 4; for (let n = 0; n < 3; n++) im.data[q + n] = 255 * Math.pow(px[p + n] / 255, 1 / 2.2); im.data[q + 3] = px[p + 3]; } x.putImageData(im, 0, 0);
    const u = cv.toDataURL(); this.vig.set(k, u); return u;
  }
  puis(o) { const e = this.j.H.equip, v = e[o.slot]; if (v === o) return 0; e[o.slot] = o; const p = L.stats(this.j.H).puissance; e[o.slot] = v; return p - this.j.S.puissance; }

  /* --- affichage permanent --- */
  set(k, v, f) { if (this.v[k] !== v) { this.v[k] = v; f(v); } }
  hud(force) {
    const { H, S, h } = this.j, pl = H.classe ? pointsLibres(H) : 0; if (force) this.v = {};
    this.set('niv', H.niv, (v) => { $('#niv').textContent = v; }); const pv = Math.max(0, Math.ceil(h.pv));
    this.set('pv', pv + '/' + S.vieMax, (v) => { const k = Math.min(1, pv / S.vieMax); $('#vie i').style.transform = $('#vie b').style.transform = `scaleX(${k})`; $('#vie span').textContent = v.replace('/', ' / '); });
    this.set('xp', H.xp + '|' + H.niv, () => { $('#xp i').style.transform = `scaleX(${H.xp / L.xpPour(H.niv)})`; });
    this.set('inf', `Puissance ${S.puissance}${pl > 0 ? ` · ${pl} talent${pl > 1 ? 's' : ''}` : ''}`, (v) => { $('#infos').textContent = v; });
    this.set('pl', pl > 0, (v) => $('#bSac').classList.toggle('pl', v)); const nv = H.sac.filter((o) => o.neuf).length + Math.max(0, pl); this.set('nv', nv, (v) => { const e = $('#bSac em'); e.hidden = !v; e.textContent = v; });
    const cd = (id, r, t, tx) => { const q = r > 0 ? Math.ceil(r / t * 40) / 40 : 0; this.set(id, q + '|' + tx, () => { const b = $('#' + id); b.querySelector('i').style.transform = `scaleY(${q})`; b.querySelector('b').textContent = tx; }); };
    const rc = 1 - S.rech / 100; cd('cEsq', h.charges > 0 ? 0 : h.cdE, 1.15 * rc, h.charges > 1 ? h.charges : ''); this.icones(); [0, 1, 2].forEach((i) => { const c = compAuNiveau(i), v = !c; cd('cS' + (i + 1), v ? 0 : h.cd[i], cdComp(i), !v && h.cd[i] > 0.05 ? Math.ceil(h.cd[i]) : ''); this.set('ver' + i, v, (z) => $('#cS' + (i + 1)).classList.toggle('verrou', z)); }); cd('cPot', 0, 1, h.pot); this.set('ra', h.rappel > 0, (v) => { const b = $('#bManoir'); b.classList.toggle('on', v); b.textContent = v ? 'Annuler' : 'Manoir'; });
    const b = this.j.bossActif; this.set('bo', b ? b.nom : '', (v) => { $('#barreBoss').hidden = !v; $('#barreBoss p').textContent = v; }); if (b) this.set('bp', Math.round(b.pv / b.pvM * 300), (v) => { $('#barreBoss i').style.transform = `scaleX(${Math.max(0, v / 300)})`; });
    this.set('q', this.quete(), (v) => { $('#quete').innerHTML = v; }); if (++this.carteT % 5 === 0) this.carte();
  }
  quete() {
    const { H, zone: z, lieu: l, h } = this.j; if (!z || this.j.bossActif) return ''; const t = (a, b) => `<b>${a}</b>${b}`; if (h.rappel > 0) return t('Retour au manoir…', 'Appuie encore pour annuler');
    if (l.nom === 'porte') { const n = (z.lanternes || []).filter((o) => o.fait).length; return t(OBJECTIFS[l.obj].nom, `${this.j.OB.texte()}${n && n < 4 ? `\nLanternes : ${n} sur 4` : ''}`); }
    if (l.nom === 'defi') return t('Défi de la semaine', `${this.temps(this.j.chrono)}\n${h.tuesD < 18 ? `Ennemis vaincus : ${h.tuesD} sur 18` : 'Va affronter le boss'}`); if (l.nom === 'echo') return t(z.titre, z.sortie ? 'Ramasse ton butin et rentre' : `Palier ${l.n}`);
    const c = this.j.chapitre(), e = this.j.etape(); if (!c) return t('L’histoire est à jour', z.nom === 'hall' ? 'Le grand miroir et les portes n’ont pas de fin.' : 'Tu rejoues un ancien chapitre');
    if (l.nom === 'histoire' && l.chap !== H.chap) return t(z.titre, 'Tu rejoues un ancien chapitre'); const n = e.t === 'objet' ? ` (${H.faits.length} sur ${e.n})` : e.t === 'tuer' ? ` (${H.compte} sur ${e.n})` : '';
    return t(`Chapitre ${c.n} · ${c.titre}`, z.nom === 'hall' && e.t !== 'manoir' ? `Prends la grande porte rouge\n${e.q}${n}` : e.t === 'manoir' && z.nom !== 'hall' ? 'Rentre au manoir voir Maud' : e.q + n);
  }
  nouvelleZone() { const z = this.j.zone; $('#bManoir').hidden = z.nom === 'hall'; this.vu = []; $('.rang').textContent = this.j.lieu.nom === 'porte' ? `Rang ${this.j.H.rang}` : ''; }
  carte() {
    const { zone: z, h } = this.j, c = $('#carte'), x = c.getContext('2d'), e = 3.6; x.clearRect(0, 0, 220, 220); if (!z) return; x.save(); x.translate(110, 110); x.scale(e, e); x.translate(-h.x, -h.z); x.lineCap = 'round';
    const d = this.vu[this.vu.length - 1]; if (!d || Math.hypot(d[0] - h.x, d[1] - h.z) > 4) { this.vu.push([h.x, h.z]); if (this.vu.length > 260) this.vu.shift(); }
    if (z.capsules) { x.beginPath(); for (const v of this.vu) { x.moveTo(v[0] + 14, v[1]); x.arc(v[0], v[1], 14, 0, 7); } x.save(); x.clip(); x.strokeStyle = '#d9e4ffb0'; for (const s of z.capsules) { x.lineWidth = s[4] * 1.8; x.beginPath(); x.moveTo(s[0], s[1]); x.lineTo(s[2] + 0.01, s[3]); x.stroke(); } x.restore(); } else { x.fillStyle = '#d9e4ff70'; x.fillRect(-11, -13, 22, 25); }
    const pt = (a, b, k, r = 1.1) => { x.fillStyle = k; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, vu = (o) => !z.capsules || this.vu.some((v) => Math.hypot(v[0] - o.x, v[1] - o.z) < 15);
    for (const o of z.inter) if (!o.fait && vu(o)) pt(o.x, o.z, o.id === 'quete' && !(o.k === this.j.H.etape && this.j.lieu.chap === this.j.H.chap) ? '#0000' : { coffre: '#ffb040', lanterne: '#ffe2a0', autel: '#58c8ff', miroir: '#d8a8ff', retour: '#ffd49a', pnj: '#8ff0a4', quete: '#ffe36a', porte: o.ok ? '#58b8ff' : '#777', route: '#ff7a3a', ev: '#ff9ae0' }[o.id] || '#777', 1.3);
    for (const n of this.j.ennemis) if (!n.mort && Math.hypot(n.x - h.x, n.z - h.z) < 15) pt(n.x, n.z, n.elite || n.d.boss ? '#ff9a3a' : n.t === 'renard' || n.t === 'voleur' ? '#ffe36a' : '#ff5a55', n.d.boss ? 2 : n.elite ? 1.5 : 0.9);
    for (const q of this.j.cibles()) { const dx = q.x - h.x, dz = q.z - h.z, l = Math.hypot(dx, dz); if (l > 27) pt(h.x + dx / l * 26.5, h.z + dz / l * 26.5, '#ffc85c', 1.9); else if (this.carteT % 20 < 12) pt(q.x, q.z, '#ffc85c', 1.9); }
    x.restore(); x.save(); x.translate(110, 110); x.rotate(-h.ang + Math.PI); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -11); x.lineTo(7, 8); x.lineTo(0, 4); x.lineTo(-7, 8); x.fill(); x.restore();
  }
  agir(o) { const n = o ? (o.id === 'autel' ? (this.j.H.cles >= 3 ? o.nom : 'L’autel') : o.nom) : ''; this.set('ag', n, (v) => { const b = $('#agir'); b.hidden = !v; b.textContent = v; }); }
  annonce(t, s = '', d = 2.6, c = '') { const e = $('#annonce'); e.classList.remove('on'); void e.offsetWidth; e.style.setProperty('--d', d + 's'); e.style.color = c || ''; e.innerHTML = html(t) + (s ? `<small>${html(s)}</small>` : ''); e.classList.add('on'); }
  prise(t, c) { const e = document.createElement('div'); e.textContent = t; e.style.color = c; const p = $('#prises'); p.append(e); while (p.children.length > 5) p.firstChild.remove(); setTimeout(() => e.classList.add('s'), 2200); setTimeout(() => e.remove(), 2700); }

  /* --- dialogues --- */
  dit(t, p, b = 'Continuer', suite) { this.j.pauseJeu(true); const d = $('#dialogue'); d.hidden = false; d.querySelector('h3').textContent = t; d.querySelector('p').textContent = p; const k = d.querySelector('button'); k.textContent = b; k.onclick = () => { this.j.son.clic(); d.hidden = true; if (suite) suite(); else this.j.pauseJeu(false); }; }
  parle(o) {
    const { H } = this.j, e = this.j.etape(), l = this.j.lieu, ici = l.nom === 'hall' || l.chap === H.chap, k = o.k, qh = l.nom === 'hall' ? this.j.queteDe(k) : null, vrai = e && ici && ((e.t === 'parler' && e.pnj === k) || (e.t === 'manoir' && k === 'maud')), d = vrai ? e.d : [k === 'maud' ? MAUD_LIBRE[Math.floor(Math.random() * MAUD_LIBRE.length)] : BLA[k] || '…']; this.j.focus({ x: o.x, z: o.z }); if (!vrai && qh && this.parleQuete(k, qh) !== false) return this.j.pauseJeu(true, true);
    const n = (i) => { this.dit(NOMS[k], d[i], i === d.length - 1 ? 'Compris' : 'Continuer', i < d.length - 1 ? () => n(i + 1) : () => { this.j.focus(null); this.j.pauseJeu(false); if (vrai) { if (H.chap === 1 && H.etape === 0 && !H.equip.arme) { H.equip.arme = L.creeObjet(1, 0, { slot: 'arme' }); this.j.maj(); this.prise(H.equip.arme.nom, '#c9cdd6'); } this.j.avanceEtape(); } }); this.j.pauseJeu(true, true); }; n(0);
  }

  /* --- panneaux --- */
  ouvre(h, cl = '', zoom = false) { this.p.className = cl; this.p.innerHTML = h; this.p.hidden = false; this.j.pauseJeu(true, zoom); }
  ferme() { this.p.hidden = true; this.p.innerHTML = ''; this.obj = null; this.j.pauseJeu(false); this.j.H.sac.forEach((o) => delete o.neuf); }
  echap() { if ($('#titre').classList.contains('off') && $('#dialogue').hidden) { if (this.p.hidden) this.menu(); else if (!this.verrou) this.ferme(); } }
  tete(t) { return `<div class="tete"><h2>${t}</h2><button class="ferme" data-a="ferme">Fermer</button></div>`; }
  case(o, cl = '') { if (!o) return ''; const d = this.puis(o); return `<button class="case ${o.rar === 4 ? 'r4 ' : ''}${o.neuf ? 'neuf ' : ''}${cl}" style="--c:${coul(o)}" data-a="obj" data-v="${o.id}" aria-label="${html(o.nom)}"><img src="${this.image(o)}" alt=""><span class="n">${o.niv}${o.am ? ' +' + o.am : ''}</span>${d > 0 ? '<span class="up"></span>' : ''}${o.ver ? '<span class="ver"><svg viewBox="0 0 16 16"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z"/></svg></span>' : ''}</button>`; }
  sac() {
    if (!$('#dialogue').hidden || this.j.h.mort) return; this.verrou = false; const { H, S } = this.j, o = this.onglet, tab = (k, n) => `<button data-a="onglet" data-v="${k}" class="${o === k ? 'on' : ''}">${n}</button>`, plT = H.classe ? pointsLibres(H) : 0;
    let c = '';
    if (o === 'sac') {
      const l = H.sac.filter((x) => !this.filtre || x.slot === this.filtre);
      c = `<div class="porte huit">${L.EMPLACEMENTS.map((e) => (H.equip[e.id] ? this.case(H.equip[e.id]) : `<div class="case">${e.nom}</div>`)).join('')}</div>
      <div class="barre"><span>Puissance ${S.puissance}</span><span class="sp"></span><span>${H.sac.length} / ${SAC} · ${H.eclats} éclats</span></div>
      <div class="barre"><button class="pt" data-a="tri">Trier</button><button class="pt" data-a="recycler">Recycler…</button></div>
      <div class="defile"><div class="grille">${l.map((x) => this.case(x)).join('') || '<p style="grid-column:1/-1">Ton sac est vide. Les ennemis, les coffres et les boss laissent des équipements.</p>'}</div></div>`;
    } else if (o === 'tal') c = `<div class="defile">${this.talents()}</div>`; else if (o === 'stats') {
      const r = (n, v) => `<div><span>${n}</span><b>${v}</b></div>`, f = Math.round;
      c = `<div class="defile"><div class="st">${r('Dégâts par coup', f(S.att))}${r('Dégâts par seconde', f(S.dps))}${r('Coups par seconde', S.parSec.toFixed(2).replace('.', ','))}${r('Vie', S.vieMax)}${r('Armure', f(S.armure))}${r('Critique', f(S.crit) + ' %')}${r('Dégâts critiques', '+' + f(S.dcrit) + ' %')}${r('Dégâts de feu', f(S.feu))}${r('Dégâts de givre', f(S.givre))}${r('Vie par coup', f(S.vol))}${r('Dégâts aux boss', '+' + f(S.boss) + ' %')}${r('Recharge', '-' + f(S.rech) + ' %')}${r('Recharge d’esquive', '-' + f(S.esq) + ' %')}${r('Déplacement', '+' + f(S.dep) + ' %')}${r('Compétences', '+' + f(S.comp) + ' %')}${r('Dégâts aux élites', '+' + f(S.elite) + ' %')}${r('Dégâts subis', '-' + f(S.resi) + ' %')}${r('Soins', '+' + f(S.potion) + ' %')}${r('Invocations', '+' + f(S.invoc) + ' %')}${r('Chance de butin', '+' + f(S.chance) + ' %')}</div>
      <p style="margin-top:12px">Boss vaincus : <b>${H.nbBoss}</b> · Rang ouvert : <b>${H.rangMax}</b></p>${[...S.pouvoirs].map((k) => { if (k.startsWith('ens_')) return `<div class="pouv" style="--c:${L.VERT}">${L.ENSEMBLES[k.slice(4)].t4}</div>`; const p = L.nomPouvoir(k), m = L.MYTHIQUES[k]; return `<div class="pouv" style="--c:${L.RARETES[m ? 4 : 3].coul}">${p.txt}</div>`; }).join('')}</div>`;
    } else {
      const cle = (k) => L.nomPouvoir(k), trouve = Object.keys(H.decouv).filter((k) => cle(k)).length, s = (K, r, f) => K.map((k) => { const p = cle(k), v = H.decouv[k], sl = p.slot || p.sur[0], x = { slot: sl, base: p.base || L.BASES[sl][(k.length * 3) % L.BASES[sl].length].id, rar: r }; return `<div class="cx ${v ? '' : 'non'}" style="--c:${L.RARETES[r].coul}"><div class="case" style="--c:${v ? L.RARETES[r].coul : '#444'}">${v ? `<img src="${this.image(x)}" alt="">` : '?'}</div><div><b>${v ? html(p.base ? p.nom : MAJ(p.nom.replace(/^(du|de l’|des|aux|de la) ?/i, ''))) : 'Non découvert'}</b>${v ? p.txt : f(p)}</div></div>`; }).join(''), T = (t) => `<h3 style="font-size:25px;margin-top:14px">${t}</h3>`, B = Object.keys(L.POUVOIRS_BOSS);
      c = `<div class="defile"><p>${trouve} pouvoirs découverts sur ${L.NB_POUVOIRS}</p>${T('Mythiques')}${s(Object.keys(L.MYTHIQUES), 4, () => 'N’importe quel boss, et très rarement ailleurs')}${Object.keys(BOSS_NOM).map((b) => T('Trésors : ' + BOSS_NOM[b]) + s(B.filter((k) => L.POUVOIRS_BOSS[k].de === b), 3, () => `Seul ce boss le possède : ${BOSS_NOM[b]}`)).join('')}${T('Légendaires de classe')}${s(Object.keys(L.POUVOIRS_CLASSE), 3, (p) => `Réservé : ${CLASSES[p.cl].nom}`)}${T('Légendaires')}${s(Object.keys(L.POUVOIRS), 3, () => 'Partout : ennemis, coffres, boss')}</div>`;
    }
    this.ouvre(`<div class="tete"><div class="onglets">${tab('sac', 'Objets')}${tab('tal', `Talents${plT > 0 ? ` <em>${plT}</em>` : ''}`)}${tab('stats', 'Forces')}${tab('codex', 'Codex')}</div><button class="ferme" data-a="ferme" aria-label="Fermer">✕</button></div>${c}`, o === 'tal' ? 'sac haut' : 'sac', true);
  }
  fiche(o) {
    this.obj = o; const { H, S } = this.j, eq = H.equip[o.slot], porte = eq === o, d = this.puis(o), f = L.facteurAm(o), li = (n, v, c = '') => `<li class="${c}"><span>${n}</span><b>${v}</b></li>`;
    const corps = (x) => { const g = L.facteurAm(x); return `${x.pouvoir ? `<div class="pouv" style="--c:${coul(x)}">${L.textePouvoir(x)}</div>` : ''}${x.ens ? `<div class="pouv" style="--c:${L.VERT}"><b>Ensemble ${L.ENSEMBLES[x.ens].nom}</b> (${S.ens[x.ens] || 0} porté${(S.ens[x.ens] || 0) > 1 ? 's' : ''})<br>2 pièces : ${L.ENSEMBLES[x.ens].t2}<br>4 pièces : ${L.ENSEMBLES[x.ens].t4}</div>` : ''}<ul>${x.att ? li('Dégâts de l’arme', Math.round(x.att * g)) : ''}${x.armure ? li('Armure', Math.round(x.armure * g)) : ''}${x.pdeg ? li('Dégâts', '+' + Math.round(x.pdeg * g) + ' %') : ''}${Object.entries((L.BASES[x.slot].find((b) => b.id === x.base) || {}).b || {}).map(([k, v]) => li(L.CARACS[k].nom + ' (modèle)', val({ k, v }))).join('')}${x.caracs.map((c) => li((c.sup ? '★ ' : '') + L.CARACS[c.k].nom, val(c, g), c.sup ? 'sup' : '')).join('')}</ul>`; };
    const ca = L.coutAm(o), cp = eq && !porte ? `<details><summary style="padding:10px 0;font-weight:700">Comparer avec l’objet porté</summary><div class="fiche" style="--c:${coul(eq)}"><h3 style="font-size:22px">${html(eq.nom)}</h3>${corps(eq)}</div></details>` : '';
    this.ouvre(`<div class="tete"><button class="ferme" data-a="retour">Retour</button><button class="ferme" data-a="ferme">Fermer</button></div><div class="defile fiche" style="--c:${coul(o)}"><h3>${html(o.nom)}${o.am ? ' +' + o.am : ''}</h3><div class="sous">${L.RARETES[o.rar].nom}${o.ens ? ' · Ensemble' : ''}${L.POUVOIRS_BOSS[o.pouvoir] ? ' · Trésor : ' + BOSS_NOM[L.POUVOIRS_BOSS[o.pouvoir].de] : ''} · ${slotNom[o.slot]} · Niveau ${o.niv}</div>${porte ? '' : `<div class="delta ${d >= 0 ? 'plus' : 'moins'}">Puissance ${d >= 0 ? '+' : ''}${d}</div>`}${corps(o)}${o.caracs.some((c) => c.sup) ? '<p style="color:var(--doux);font-size:15px">★ Caractéristique supérieure : une fois et demie la valeur normale.</p>' : ''}${cp}</div>
      <div class="bas"><button class="prim" data-a="${porte ? 'retire' : 'equipe'}">${porte ? 'Retirer' : 'Équiper'}</button><button data-a="am" ${o.am >= 5 || H.eclats < ca ? 'disabled' : ''}>${o.am >= 5 ? 'Amélioré au maximum' : `Améliorer (${ca} éclats)`}</button>${porte ? '' : `<button data-a="rec" ${o.ver ? 'disabled' : ''}>Recycler (+${L.recyclage(o)})</button>`}<button data-a="ver">${o.ver ? 'Déverrouiller' : 'Verrouiller'}</button></div>`, 'sac', true);
  }
  aRecycler() { return this.j.H.sac.filter((o) => !o.ver && !(this.garde && o.ens) && this.rec.has(o.rar) && !(this.garde && this.puis(o) > 0)); }
  recycler() {
    const { H } = this.j; this.garde ??= true; const l = this.aRecycler(), g = l.reduce((a, o) => a + L.recyclage(o), 0), n = (r) => H.sac.filter((o) => o.rar === r && !o.ver).length, gros = l.some((o) => o.rar >= 3), tout = L.RARETES.every((r) => this.rec.has(r.id));
    this.ouvre(`<div class="tete"><button class="ferme" data-a="retour">Retour</button><h2 style="font-size:27px">Recycler</h2></div><div class="defile"><p>Choisis les raretés à transformer en éclats. L’équipement porté et les objets verrouillés ne sont jamais touchés.</p>
      <div class="choix">${L.RARETES.map((r) => `<button data-a="rr" data-v="${r.id}" class="${this.rec.has(r.id) ? 'on' : ''}" style="--c:${r.coul}"><i></i><span>${r.nom}</span><b>${n(r.id)}</b></button>`).join('')}<button data-a="rtout" class="${tout ? 'on' : ''}" style="--c:#fff"><i></i><span>Tout</span><b>${H.sac.filter((o) => !o.ver).length}</b></button></div>
      <button class="pt ${this.garde ? 'on' : ''}" data-a="rgarde" style="width:100%">Garder ce qui est meilleur que mon équipement, et les ensembles : ${this.garde ? 'oui' : 'non'}</button>${gros ? '<p class="moins"><b>Attention :</b> la sélection contient des objets légendaires ou mythiques.</p>' : ''}</div>
      <div class="bas"><button class="prim" data-a="rok" ${l.length ? '' : 'disabled'}>${this.sur2 ? 'Confirmer : ' : ''}Recycler ${l.length} objet${l.length > 1 ? 's' : ''} (+${g} éclats)</button></div>`, 'sac', true);
  }
  chapitres() {
    const { H, S } = this.j; this.ouvre(`${this.tete('La grande porte rouge')}<div class="defile">${CHAPITRES.map((c) => { const fait = c.n < H.chap, act = c.n === H.chap, e = act ? c.etapes[H.etape] : null, pc = conseil(c.niv), pb = conseil(c.nivBoss - 1); return `<div class="chap ${act ? 'act' : fait ? '' : 'non'}"><div><b>Chapitre ${c.n} · ${fait || act ? c.titre : 'Plus loin'}</b><p>${fait ? 'Terminé. Tu peux y retourner pour le butin.' : act ? c.resume : 'Termine le chapitre précédent.'}</p>${act ? `<p>Puissance conseillée : <b class="${S.puissance >= pc ? 'plus' : 'moins'}">${pc}</b>, boss <b class="${S.puissance >= pb ? 'plus' : 'moins'}">${pb}</b>. La tienne : ${S.puissance}.</p>${e.t === 'manoir' ? '<p>Parle d’abord à Maud, près du feu.</p>' : ''}` : ''}</div>${fait || (act && !(e.t === 'manoir' && H.etape === 0)) ? `<button class="${act ? 'prim' : ''}" data-a="chap" data-v="${c.n}">${act ? 'Partir' : 'Rejouer'}</button>` : ''}</div>`; }).join('')}${H.chap > CHAPITRES.length ? '<p>L’histoire est terminée. Le grand miroir t’attend, contre le mur de droite.</p>' : ''}</div>`, 'plein');
  }
  rangs(porte) {
    const { H, S } = this.j; if (porte) this.po = porte; const D = PORTES[this.po]; this.r = Math.min(this.r || H.rang, H.rangMax); const r = this.r, n = niveauRang(r), fl = fleauxDe(r, H.essais + 1), ob = OBJECTIFS[objectifDe(H, H.essais + 1)], pc = conseil(n + 1);
    this.ouvre(`${this.tete(D.nom)}<div class="defile"><div class="rangs"><button data-a="rm" ${r <= 1 ? 'disabled' : ''} aria-label="Rang inférieur">−</button><strong>Rang ${r}</strong><button data-a="rp" ${r >= H.rangMax ? 'disabled' : ''} aria-label="Rang supérieur">+</button></div><div class="pouv" style="--c:#ffd06a"><b>${ob.nom}</b><br>${ob.txt}</div>
      <table><tr><td>Boss</td><td>${objectifDe(H, H.essais + 1) === 'traque' ? 'Venu d’un autre monde' : MAJ(BOSS_NOM[D.boss])}</td></tr><tr><td>Puissance conseillée</td><td class="${S.puissance >= pc ? 'plus' : 'moins'}">${pc}</td></tr><tr><td>Ta puissance</td><td>${S.puissance}</td></tr><tr><td>Niveau des ennemis</td><td>${n}</td></tr><tr><td>Chance de butin</td><td>+${chanceRang(r)} %</td></tr></table>
      ${fl.map((k) => `<div class="pouv" style="--c:#ff7a6a"><b>${FLEAUX[k].nom}</b> : ${FLEAUX[k].txt}</div>`).join('')}<p style="color:var(--doux)">${r >= H.rangMax ? 'Bats le boss à ce rang pour ouvrir le suivant, sur toutes les portes. Il n’y a pas de dernier rang.' : 'L’objectif et les rencontres changent à chaque passage.'}</p></div><div class="bas">${this.j.ADM.on ? '<button data-a="obs">Admin : autre objectif</button>' : ''}<button class="prim" data-a="partir">Passer la porte</button></div>`);
  }
  // Don du voyage : un choix parmi trois, gardé jusqu'au retour
  dons(titre, l, f) {
    this.verrou = true; this.lD = l; this.fD = f; this.ouvre(`<div class="tete"><h2>${titre}</h2></div><div class="defile"><p>Choisis un don. Il t’accompagne jusqu’à ton retour au manoir, et te rend un tiers de ta vie.</p>${l.map((d, i) => `<button class="don" data-a="don" data-v="${i}" style="--c:${d.rare ? '#ff9a3a' : '#ffd890'}"><b>${d.nom}</b><span>${d.txt}</span></button>`).join('')}</div>`, 'dons');
  }
  pacte(l, f) {
    this.lP = l; this.fP = f; this.ouvre(`${this.tete('L’autel des pactes')}<div class="defile"><p>Il donne et il prend, jusqu’à ton retour au manoir. Tu peux aussi refuser.</p>${l.map((d, i) => `<button class="don" data-a="pacte" data-v="${i}" style="--c:#ff5a6a"><b>${d.nom}</b><span class="plus">${d.bon}</span><span class="moins">${d.mal}</span></button>`).join('')}</div>`, 'dons');
  }
  marchand(l) {
    this.lM = l; const { H } = this.j, plein = H.sac.length >= SAC; this.ouvre(`${this.tete('Le colporteur égaré')}<div class="defile"><p>« Je vends, je ne demande pas où tu l’emmènes. » Tu as <b>${H.eclats} éclats</b>.${plein ? ' Ton sac est plein.' : ''}</p>${l.map((a, i) => { const d = this.puis(a.o); return `<div class="lot" style="--c:${coul(a.o)}"><img src="${this.image(a.o)}" alt=""><div><b>${html(a.o.nom)}</b><small>${L.RARETES[a.o.rar].nom}, ${slotNom[a.o.slot].toLowerCase()}, niveau ${a.o.niv} · <i class="${d >= 0 ? 'plus' : 'moins'}">${d >= 0 ? '+' : '−'}${Math.abs(d)} puissance</i></small>${a.o.pouvoir ? `<small>${L.textePouvoir(a.o)}</small>` : ''}</div><button data-a="achat" data-v="${i}" ${a.vendu || H.eclats < a.prix || plein ? 'disabled' : ''}>${a.vendu ? 'Vendu' : a.prix}</button></div>`; }).join('')}</div>`);
  }
  autel(f) {
    const { H, zone: z } = this.j; this.fA = f; const l = L.GARANTIE_MYTHIQUE - H.serie, B = BOSS_NOM[z.boss], T = Object.values(L.POUVOIRS_BOSS).filter((p) => p.de === z.boss);
    this.ouvre(`${this.tete('L’autel')}<div class="defile"><p>${H.cles >= 3 ? `Trois éclats, une clé. ${MAJ(B)} t’entend déjà.` : `Il te faut 3 éclats de clé, tu en as ${H.cles}. Les ennemis d’élite en portent toujours un.`}</p><table><tr><td>Objets laissés</td><td>5</td></tr><tr><td>Trésor de ce boss</td><td>35 %</td></tr><tr><td>Légendaire</td><td>40 % et plus</td></tr><tr><td style="color:#ff8fc4">Mythique</td><td style="color:#ff8fc4">2 %</td></tr></table><p>Ses trésors : ${T.map((p) => p.nom).join(', ')}.</p><p>Mythique garanti au plus tard dans <b>${l}</b> victoire${l > 1 ? 's' : ''}, tous boss des portes confondus.</p></div><div class="bas"><button class="prim" data-a="appel" ${H.cles < 3 ? 'disabled' : ''}>Appeler ${B} (3 éclats de clé)</button></div>`);
  }
  menu() {
    if (this.j.h.mort || !$('#dialogue').hidden) return; const { H, zone: z } = this.j; this.verrou = false;
    this.ouvre(`${this.tete('Menu')}<div class="defile"><div class="barre"><button class="pt" data-a="muet">Son : ${H.muet ? 'coupé' : 'activé'}</button><button class="pt" data-a="quetes">Quêtes</button><button class="pt" data-a="heros">Mes héros</button>${this.j.ADM.on ? '<button class="pt on" data-a="adm">Admin</button>' : ''}<button class="pt ${H.autoRec >= 0 ? 'on' : ''}" data-a="auto">Recyclage automatique : ${['non', 'communs', 'jusqu’aux magiques', 'jusqu’aux rares'][H.autoRec + 1]}</button>${z.nom !== 'hall' ? '<button class="pt" data-a="hall">Rentrer au manoir</button>' : ''}</div>
      <p><b>Commandes.</b> Glisse le pouce à gauche pour marcher, garde le bouton d’attaque appuyé pour enchaîner les coups. Les zones rouges au sol annoncent un coup : sors-en ou esquive au travers.</p><p><b>Fuir.</b> Cours : les ennemis abandonnent au bout de quelques mètres. Le bouton Manoir te ramène en moins de 2 secondes, même en plein combat, avec tout ton butin.</p><p>Au clavier : ZQSD, espace, Maj pour esquiver, 1, 2, 3, F pour la potion, E pour agir, I pour le sac.</p>
      <div class="barre" style="margin-top:14px"><button class="pt" data-a="raz">${this.sur ? 'Vraiment tout effacer ?' : 'Recommencer ce héros à zéro'}</button></div></div>`);
  }
  defaite() { this.verrou = true; this.ouvre(`<div class="fin"><h2>Tu tombes</h2><p>${this.j.lieu.nom === 'histoire' ? 'Le manoir te ramène. Ta progression dans le chapitre et ton butin sont gardés.' : 'Tu gardes tout ton butin et tes éclats de clé.'}</p>${this.j.lieu.nom === 'histoire' && Object.keys(this.j.H.portes).length ? '<p>Trop dur ? Passe une porte du manoir pour t’équiper, puis reviens.</p>' : ''}</div><div class="bas"><button class="prim" data-a="hall">Se réveiller au manoir</button></div>`); }
  finChapitre(c, s) { this.verrou = true; this.ouvre(`<div class="fin"><h2>Chapitre ${c.n} terminé</h2><p>${c.n === 1 ? 'La forêt du manoir gagne des rangs.' : c.gain ? `Une porte du manoir s’ouvre : <b>${PORTES[c.gain].nom}</b>.` : ''} Tu peux monter les portes jusqu’au rang ${1 + 2 * c.n}, et tu gagnes 2 points de talent.</p>${c.n === 2 ? '<p><b>Le grand miroir</b> s’éveille au manoir : défi de la semaine et boss renforcés.</p>' : ''}<p>${{ 1: 'Bastien s’installe au manoir.', 2: 'Odile et Lise s’installent au manoir.', 3: 'Gaspard s’installe au manoir.', 5: 'Aurélien est rentré.', 6: 'Isaure est rentrée.' }[c.n] || ''}</p><p>${s ? `La suite : <b>${s.titre}</b>. ${s.resume}` : '<b>Fin de l’histoire.</b> La maison a de nouveau un seuil, et quelqu’un pour le garder. Les portes et le grand miroir, eux, n’ont pas de fin.'}</p></div><div class="bas"><button class="prim" data-a="ferme">Continuer</button></div>`); }

  action(a, v) {
    const j = this.j, H = j.H, o = this.obj, tous = () => [...H.sac, ...Object.values(H.equip).filter(Boolean)]; if (a !== 'raz') this.sur = false; if (a !== 'rok') this.sur2 = false;
    if (a === 'ferme') { this.verrou = false; this.ferme(); } if (a === 'onglet') { this.onglet = v; this.sac(); } if (a === 'obj') { const x = tous().find((q) => q.id === +v); if (x) { delete x.neuf; this.fiche(x); } } if (a === 'retour') this.sac();
    if (a === 'equipe') { j.equipe(o); this.sac(); } if (a === 'retire') { j.desequipe(o); this.sac(); } if (a === 'am') { j.ameliore(o); this.fiche(o); } if (a === 'rec') { this.prise(`+${j.recycle([o])} éclats`, '#9fd8ff'); this.sac(); }
    if (a === 'tri') { H.sac.sort((x, y) => this.puis(y) - this.puis(x) || y.rar - x.rar); this.sac(); } if (a === 'recycler') this.recycler(); if (a === 'rr') { const n = +v; this.rec.has(n) ? this.rec.delete(n) : this.rec.add(n); this.recycler(); } if (a === 'rtout') { this.rec = new Set(L.RARETES.every((r) => this.rec.has(r.id)) ? [] : [0, 1, 2, 3, 4]); this.recycler(); } if (a === 'rgarde') { this.garde = !this.garde; this.recycler(); }
    if (a === 'rok') { const l = this.aRecycler(); if (l.some((o) => o.rar >= 3) && !this.sur2) { this.sur2 = true; this.recycler(); } else { this.sur2 = false; this.prise(`+${j.recycle(l)} éclats`, '#9fd8ff'); this.sac(); } } if (a === 'ver') { o.ver = o.ver ? 0 : 1; j.sauve(); this.fiche(o); } if (a === 'chap') { this.p.hidden = true; j.entre({ nom: 'histoire', chap: +v }); }
    if (a === 'obs') { H.oo = ((H.oo || 0) + 1) % 7; j.sauve(); this.rangs(); } if (a === 'don') { const d = this.lD[+v]; this.verrou = false; this.ferme(); this.fD(d); } if (a === 'pacte') { const d = this.lP[+v]; this.ferme(); this.fP(d); } if (a === 'achat') { j.achete(this.lM[+v]); this.marchand(this.lM); }
    if (a === 'rm') { this.r--; this.rangs(); } if (a === 'rp') { this.r++; this.rangs(); } if (a === 'partir') { this.p.hidden = true; j.entre({ nom: 'porte', porte: this.po, rang: this.r }); } if (a === 'appel') { this.ferme(); this.fA(); }
    if (a === 'muet') { H.muet = !H.muet; j.audio.muter(H.muet); j.sauve(); this.menu(); } if (a === 'auto') { H.autoRec = H.autoRec >= 2 ? -1 : H.autoRec + 1; j.sauve(); this.menu(); } if (a === 'hall') { this.p.hidden = true; this.verrou = false; j.entre({ nom: 'hall' }); }
    if (a !== 'raz') this.actionE(a, v); if (a === 'raz') { if (!this.sur) { this.sur = true; this.menu(); } else { this.sur = false; this.r = 1; j.effaceHeros(j.actif); this.icones(true); this.classes('guerrier', 0); } }
  }
}
Object.assign(UI.prototype, ecrans);
