// Gemmes et runes : trouver, fusionner, sertir. Deux runes dans la même pièce forment un mot.
import * as THREE from 'three';
const { sin, cos, min, max, hypot, random, round, floor } = Math;
export const CHASSES = { arme: 2, armure: 2, casque: 1, gants: 1, bottes: 1, cape: 1, anneau: 1, talisman: 1 };
export const chasses = (o) => (o.rar ? CHASSES[o.slot] : 0);
export const NIV_G = 5, TAILLE = ['', 'fêlé', 'brut', 'taillé', 'pur', 'royal'], TAILLEF = ['', 'fêlée', 'brute', 'taillée', 'pure', 'royale'], FORCE = [0, 0.2, 0.4, 0.6, 0.8, 1], COUT_F = [0, 15, 45, 130, 350];
const genre = (s) => (s === 'arme' ? 'a' : s === 'anneau' || s === 'talisman' ? 'b' : 'p');
export const GEMMES = {
  rubis: { nom: 'Rubis', c: '#ff4a52', a: ['deg', 12], p: ['vieP', 6], b: ['potion', 20] },
  saphir: { nom: 'Saphir', c: '#4a8aff', a: ['dcrit', 30], p: ['resi', 2.5], b: ['rech', 5] },
  emeraude: { nom: 'Émeraude', f: 1, c: '#3ada7a', a: ['crit', 6], p: ['esq', 6], b: ['chance', 15] },
  topaze: { nom: 'Topaze', f: 1, c: '#ffc23a', a: ['boss', 18], p: ['armP', 12], b: ['vitatt', 7] },
  amethyste: { nom: 'Améthyste', f: 1, c: '#b46aff', a: ['comp', 18], p: ['dep', 3], b: ['comp', 10] },
  onyx: { nom: 'Onyx', c: '#c8c4d8', a: ['elite', 18], p: ['potion', 12], b: ['deg', 8] },
};
const TXT = { deg: 'de dégâts', vieP: 'de vie', potion: 'de soins reçus', dcrit: 'de dégâts critiques', resi: 'de résistance', rech: 'de recharge', crit: 'de chance de critique', esq: 'de recharge d’esquive', chance: 'de chance de butin', boss: 'de dégâts aux boss', armP: 'd’armure', vitatt: 'de vitesse d’attaque', comp: 'de dégâts des compétences', dep: 'de déplacement', elite: 'de dégâts aux élites' };
// Rites : ils remplissent la jauge. Appels : ils la vident.
export const RITES = {
  mor: { nom: 'Mor', txt: 'Vaincre un ennemi', v: 14, d: 'M8 3V21M8 5L15 9L8 13' }, tak: { nom: 'Tak', txt: 'Porter un coup critique', v: 8, d: 'M12 3V21M6 8L12 3L18 8' }, eli: { nom: 'Éli', txt: 'Esquiver', v: 30, d: 'M7 21L12 3L17 21M9 14H15' }, sol: { nom: 'Sol', txt: 'Utiliser une compétence', v: 28, d: 'M16 4L8 10L16 14L8 20' },
  oum: { nom: 'Oum', txt: 'Encaisser un coup', v: 50, d: 'M6 4V20M18 4V20M6 12H18' }, bo: { nom: 'Bô', txt: 'Boire une potion', v: 100, d: 'M8 3V21M8 4L16 8L8 12L16 16L8 20' }, ven: { nom: 'Ven', txt: 'Chaque seconde de combat', v: 9, d: 'M6 4L12 20L18 4M12 4V12' },
};
export const APPELS = {
  igna: { nom: 'Igna', txt: 'une météorite s’abat sur l’ennemi', cout: 100, c: '#ff8a3a', d: 'M12 3L5 14H19ZM12 14V21' }, nive: { nom: 'Nive', txt: 'une onde de givre fige tout autour de toi', cout: 120, c: '#9fe4ff', d: 'M12 3V21M5 7L19 17M19 7L5 17' }, fulg: { nom: 'Fulg', txt: 'la foudre frappe quatre ennemis', cout: 90, c: '#ffe25a', d: 'M14 3L7 13H16L9 21' }, seve: { nom: 'Sève', txt: 'tu récupères 10 % de ta vie', cout: 120, c: '#8ff0a4', d: 'M12 21V8M12 8L6 3M12 8L18 3M12 14L7 11M12 14L17 11' },
  ombe: { nom: 'Ombe', txt: 'rien ne te touche pendant 1,5 s', cout: 200, c: '#b48aff', d: 'M5 5H19V13L12 21L5 13Z' }, lupa: { nom: 'Lupa', txt: 'deux loups fantômes se battent 8 s', cout: 160, c: '#8affc0', d: 'M4 4L9 9H15L20 4M9 9L12 20L15 9' }, ore: { nom: 'Oré', txt: 'une compétence se recharge aussitôt', cout: 170, c: '#ffd98a', d: 'M7 3H17L7 21H17Z' }, ire: { nom: 'Ire', txt: 'tes dégâts montent de 30 % pendant 5 s', cout: 160, c: '#ff5a6a', d: 'M12 3V21M12 9L5 3M12 9L19 3M6 15H18' },
};
export const estRune = (k) => k && k.startsWith('r_');
export const infoRune = (k) => RITES[k.slice(2)] || APPELS[k.slice(2)];
export const estRite = (k) => !!RITES[k.slice(2)];
const dec = (k) => ({ t: k.slice(0, -1), n: +k.slice(-1) });
export const nomG = (k) => { if (estRune(k)) return 'Rune ' + infoRune(k).nom; const { t, n } = dec(k), G = GEMMES[t]; return `${G.nom} ${(G.f ? TAILLEF : TAILLE)[n]}`; };
export const coulG = (k) => (estRune(k) ? infoRune(k).c || '#ffb070' : GEMMES[dec(k).t].c);
export const effetG = (k, slot) => { if (estRune(k)) { const R = infoRune(k); return estRite(k) ? `${R.txt} : +${R.v} d’offrande` : `Coûte ${R.cout} d’offrande : ${R.txt}`; } const { t, n } = dec(k), [q, v] = GEMMES[t][genre(slot)]; return `+${String(+(v * FORCE[n]).toFixed(1)).replace('.', ',')} % ${TXT[q]}`; };
export const gemmes = (H) => (H.ge = H.ge || {});
export const mot = (o) => (o && o.ge && estRune(o.ge[0]) && estRune(o.ge[1]) && estRite(o.ge[0]) !== estRite(o.ge[1]) ? (estRite(o.ge[0]) ? [o.ge[0], o.ge[1]] : [o.ge[1], o.ge[0]]) : null);
export const texteMot = (o) => { const m = mot(o); if (!m) return ''; const a = infoRune(m[0]), b = infoRune(m[1]); return { n: a.nom + b.nom.toLowerCase(), t: `${a.txt} remplit la jauge (${a.v} sur ${b.cout}). Pleine : ${b.txt}.` }; };
export function bonusGemmes(H, S) { for (const s in H.equip) { const o = H.equip[s]; if (!o || !o.ge) continue; for (const k of o.ge) if (k && !estRune(k)) { const { t, n } = dec(k), [q, v] = GEMMES[t][genre(s)]; S[q] = (S[q] || 0) + v * FORCE[n]; } } }
export const rends = (H, o) => { if (!o.ge) return; const g = gemmes(H); for (const k of o.ge) if (k) g[k] = (g[k] || 0) + 1; delete o.ge; };
// Un nouvel objet sans gemme reprend celles de l'ancien
export const passe = (H, de, a) => { if (!de || !de.ge || (a.ge && a.ge.some(Boolean)) || !chasses(a)) return; const l = de.ge, n = chasses(a), g = gemmes(H); a.ge = l.slice(0, n); for (const k of l.slice(n)) if (k) g[k] = (g[k] || 0) + 1; delete de.ge; };
export function sertis(H, o, i, k) { const g = gemmes(H); if (k && !(g[k] > 0)) return false; o.ge = o.ge || Array(chasses(o)).fill(null); const v = o.ge[i]; if (v) g[v] = (g[v] || 0) + 1; o.ge[i] = k || null; if (k) g[k]--; if (!o.ge.some(Boolean)) delete o.ge; return true; }
export const peutFusion = (H, k) => (gemmes(H)[k] || 0) >= 3 && (estRune(k) || (dec(k).n < NIV_G && H.eclats >= COUT_F[dec(k).n]));
export function fusionne(H, k) { if (!peutFusion(H, k)) return null; const g = gemmes(H); g[k] -= 3; let q; if (estRune(k)) { const l = Object.keys(estRite(k) ? RITES : APPELS).filter((x) => x !== k.slice(2)); q = 'r_' + l[floor(random() * l.length)]; } else { const { t, n } = dec(k); H.eclats -= COUT_F[n]; q = t + (n + 1); } g[q] = (g[q] || 0) + 1; return q; }
export function toutFusionner(H) { let n = 0; for (let v = 1; v < NIV_G; v++) for (const t in GEMMES) while (peutFusion(H, t + v)) { fusionne(H, t + v); n++; } return n; }
export const gemmeAuHasard = (niv) => { const T = Object.keys(GEMMES), m = 1 + min(2, floor(niv / 14)); let n = m; while (n > 1 && random() < 0.55) n--; return T[floor(random() * T.length)] + n; };
export const runeAuHasard = (rite = random() < 0.5) => { const l = Object.keys(rite ? RITES : APPELS); return 'r_' + l[floor(random() * l.length)]; };
export const image = (k, t = 34) => (estRune(k) ? `<svg width="${t}" height="${t}" viewBox="0 0 24 24"><path d="M12 .8L21.5 6V18L12 23.2L2.5 18V6Z" fill="#241c22" stroke="${coulG(k)}" stroke-width="1"/><path d="${infoRune(k).d}" transform="translate(4.6 4.6) scale(.617)" fill="none" stroke="${coulG(k)}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : (() => { const c = coulG(k), n = dec(k).n, r = [0, 6, 7.4, 8.8, 10, 11][n], q = 12, p = (a, m = 1) => `${(q + sin(a) * r * m).toFixed(1)} ${(q - cos(a) * r * m).toFixed(1)}`, N = n < 3 ? 6 : 8, L = (m, o = 0) => [...Array(N)].map((_, i) => p((i + 0.5) * 6.2832 / N + o, m)).join('L'); return `<svg width="${t}" height="${t}" viewBox="0 0 24 24"><path d="M${L(1)}Z" fill="${c}" stroke="#000" stroke-opacity=".5" stroke-width=".7"/><path d="M${L(0.55)}Z" fill="#fff" fill-opacity=".34"/><path d="M${p(6.2832 / N * -0.5)}L${p(6.2832 / N * 0.5)}L${p(6.2832 / N * 0.5, 0.55)}L${p(6.2832 / N * -0.5, 0.55)}Z" fill="#fff" fill-opacity=".55"/>${n === 5 ? `<circle cx="12" cy="12" r="11.4" fill="none" stroke="#ffe2a0" stroke-width=".9"/>` : ''}</svg>`; })());

/* ---------- En jeu ---------- */
export function creeRunes(G) {
  const { h, fx, son } = G, J = { arme: 0, armure: 0 }, repos = { arme: 0, armure: 0 }; let sec = 0;
  const A = {
    igna(e) { G.meteore(e ? e.x : h.x + sin(h.ang) * 3, e ? e.z : h.z + cos(h.ang) * 3, G.S.att * 4); }, nive() { fx.anneau(h.x, h.z, 5.2, '#9fe4ff', 0.6); fx.part(h.x, 0.6, h.z, { n: 40, c: '#cfeaff', v: 7, vy: 2, r: 0.4, d: 0.7 }); son.givre(); G.zoneDeg(h.x, h.z, 5, G.S.att * 1.6, { stun: 1.6, petit: 1, muet: 1, pasCrit: 1, el: 'g' }); },
    fulg() { G.vivants().filter((e) => hypot(e.x - h.x, e.z - h.z) < 11).slice(0, 4).forEach((e, i) => G.planifie(i * 0.08, () => { if (!e.mort) G.foudre(e, G.S.att * 1.5); })); }, seve() { G.soigne(G.S.vieMax * 0.1); fx.part(h.x, 0.6, h.z, { n: 24, c: '#8ff0a4', v: 1, vy: 3, r: 0.6, d: 0.9 }); },
    ombe() { h.dome = max(h.dome, 1.5); fx.anneau(h.x, h.z, 2.4, '#b48aff', 0.5); }, lupa() { G.invoque('loup', 2, 8, 0.7); }, ore() { let b = -1, t = 0.2; h.cd.forEach((c, i) => { if (c > t) { t = c; b = i; } }); if (b >= 0) h.cd[b] = 0; }, ire() { h.ireT = G.temps + 5; fx.anneau(h.x, h.z, 2.2, '#ff5a6a', 0.5); fx.part(h.x, 0.8, h.z, { n: 26, c: '#ff5a6a', v: 2, vy: 4, r: 0.5, d: 0.8 }); },
  };
  return {
    don(r) { if (h.mort) return; for (const s of ['arme', 'armure']) { const m = mot(G.H.equip[s]); if (!m) { J[s] = 0; continue; } if (m[0] !== 'r_' + r) continue; const B = APPELS[m[1].slice(2)]; J[s] = min(B.cout * 1.5, J[s] + RITES[r].v); } },
    pas(dt) { repos.arme -= dt; repos.armure -= dt; if (G.enCombat && (sec += dt) >= 1) { sec = 0; this.don('ven'); } if (h.mort) return; for (const s of ['arme', 'armure']) { const m = mot(G.H.equip[s]); if (!m || repos[s] > 0) continue; const k = m[1].slice(2), B = APPELS[k]; if (J[s] < B.cout || !G.enCombat || (k === 'seve' && h.pv > G.S.vieMax * 0.95) || (k === 'ore' && !h.cd.some((c) => c > 0.5))) continue; J[s] -= B.cout; repos[s] = 0.8; fx.texte(h.x, 2.7, h.z, texteMot(G.H.equip[s]).n, { c: B.c, d: 1.1, e: 1.05 }); A[k](G.proche(h.x, h.z, 12)); } },
    zero() { J.arme = J.armure = 0; h.ireT = 0; }, J,
  };
}
export const GEO = { gem: new THREE.OctahedronGeometry(0.2), rune: new THREE.CylinderGeometry(0.2, 0.2, 0.08, 6) };

/* ---------- Écrans ---------- */
export const ecransGemmes = {
  gemmes(m) {
    const { H } = this.j, g = gemmes(H), G = Object.keys(GEMMES), aG = G.some((t) => [1, 2, 3, 4, 5].some((n) => g[t + n] > 0)), nF = G.reduce((a, t) => a + [1, 2, 3, 4].filter((n) => peutFusion(H, t + n)).length, 0), L = Object.keys({ ...RITES, ...APPELS }).map((k) => 'r_' + k), run = (l) => l.filter((k) => g[k] > 0).map((k) => `<div class="gl"><i>${image(k, 40)}</i><div><b style="color:${coulG(k)}">${nomG(k)}</b> × ${g[k]}<br>${effetG(k)}</div>${g[k] >= 3 ? `<button class="pt" data-a="gfus" data-v="${k}">3 contre 1</button>` : ''}</div>`).join('');
    this.ouvre(`<div class="tete"><button class="ferme" data-a="retour">Retour</button><h2>Gemmes et runes</h2></div><div class="defile">${m ? `<p style="color:#ffd98a"><b>${m}</b></p>` : ''}
    <h3 class="sst">Gemmes</h3><p>Ouvre un objet et touche un emplacement vide pour sertir. Trois gemmes identiques en donnent une plus belle. Tu as <b>${H.eclats} éclats</b>.</p>
    ${aG ? `<div class="gg">${G.flatMap((t) => [1, 2, 3, 4, 5].filter((n) => g[t + n] > 0).map((n) => { const k = t + n, f = peutFusion(H, k); return `<button class="${f ? 'on' : ''}" style="--c:${GEMMES[t].c}" data-a="gfus" data-v="${k}" ${f ? '' : 'disabled'}>${image(k, 38)}<span>${nomG(k)}</span><b>× ${g[k]}</b><small>${n < NIV_G ? (g[k] >= 3 ? `Fusionner (${COUT_F[n]})` : `${3 - g[k]} de plus`) : 'La plus belle'}</small></button>`; })).join('')}</div>` : '<p>Les élites, les coffres et les boss en laissent.</p>'}
    <h3 class="sst">Runes</h3><p>Dans une arme ou une armure, sertis un rite et un appel : ils forment un mot. Le rite remplit une jauge, l’appel la vide et agit tout seul.</p>${L.some((k) => g[k] > 0) ? `${run(L.slice(0, 7)) ? '<h4 class="gt">Rites</h4>' + run(L.slice(0, 7)) : ''}${run(L.slice(7)) ? '<h4 class="gt">Appels</h4>' + run(L.slice(7)) : ''}` : '<p>Les boss et les élites en laissent à partir du niveau 10.</p>'}</div>
    <div class="bas"><button class="prim" data-a="gtout" ${nF ? '' : 'disabled'}>Fusionner toutes les gemmes</button></div>`, 'sac', true);
  },
  chassesHtml(o) { const n = chasses(o); if (!n) return ''; const m = texteMot(o); return `<div class="chs">${[...Array(n)].map((_, i) => { const k = (o.ge || [])[i]; return `<button data-a="gchoix" data-v="${i}" style="--c:${k ? coulG(k) : '#ffffff40'}">${k ? image(k, 34) : '<i></i>'}<span>${k ? `<b>${nomG(k)}</b>${effetG(k, o.slot)}` : '<b>Emplacement vide</b>Toucher pour sertir'}</span></button>`; }).join('')}</div>${m ? `<div class="pouv" style="--c:#ffd98a"><b>${m.n}</b> : ${m.t}</div>` : ''}`; },
  sertir(o, i) {
    this.obj = o; this.gi = i; const { H } = this.j, g = gemmes(H), v = (o.ge || [])[i], l = Object.keys(g).filter((k) => g[k] > 0 && (!estRune(k) || CHASSES[o.slot] === 2)).sort((a, b) => estRune(a) - estRune(b) || (estRune(a) ? estRite(b) - estRite(a) : +b.slice(-1) - +a.slice(-1)));
    this.ouvre(`<div class="tete"><button class="ferme" data-a="fret">Retour</button><h2>Sertir</h2></div><div class="defile"><p>Retirer une gemme est gratuit. Si tu changes d’objet, tes gemmes suivent.</p>${v ? `<button class="don" data-a="gsert" data-v="" style="--c:#ff9a90"><b>Retirer</b><span>${nomG(v)} retourne dans ta réserve.</span></button>` : ''}${l.map((k) => `<button class="don gs" data-a="gsert" data-v="${k}" style="--c:${coulG(k)}">${image(k, 40)}<span><b>${nomG(k)} × ${g[k]}</b>${effetG(k, o.slot)}</span></button>`).join('') || '<p>Ta réserve est vide. Les élites, les coffres et les boss laissent des gemmes.</p>'}</div>`, 'sac', true);
  },
  actionG(a, v) {
    const j = this.j, H = j.H; if (a === 'gemmes') this.gemmes(); if (a === 'gchoix') this.sertir(this.obj, +v); if (a === 'gsert') { const o = this.obj; if (sertis(H, o, this.gi, v)) { j.son.equipe(); j.maj(); } this.fiche(o); }
    if (a === 'gfus') { const q = fusionne(H, v); if (q) { if (!estRune(v)) j.evt('fusion'); j.son.niveau(); j.sauve(); this.gemmes('Tu obtiens : ' + nomG(q)); } } if (a === 'gtout') { const n = toutFusionner(H); for (let i = 0; i < n; i++) j.evt('fusion'); j.son.niveau(); j.sauve(); this.gemmes(`${n} fusion${n > 1 ? 's' : ''} réussie${n > 1 ? 's' : ''}`); }
  },
};
