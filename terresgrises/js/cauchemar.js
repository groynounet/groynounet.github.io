// Version 6.5 : cauchemars (déroulé, règles, armes uniques)
import { ARC, ZC, RG, PEUP, BC } from './data14.js';
import { ZO, EN, IT } from './data.js';
export function cauchemars(G) {
  const S = () => G.S, P = G.P, R = Math.random, H = Math.hypot; let B = null, coups = 0, der = 0;
  const hach = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
  const etat = () => { const s = S(), w = G.semaine(); s.cau ||= { ecl: 0, max: 0, arm: {} }; if (s.cau.w !== w) Object.assign(s.cau, { w, b: [0, 0, 0], got: {}, bas: Math.max(0, Math.min(4, Math.floor((s.cau.max || 0) / 2) - 1)) }); return s.cau; };
  /** les trois cauchemars tirés cette semaine */
  const liste = () => { const w = G.semaine(), o = ZC.filter((z) => G.ouvert(z)), rk = Object.keys(RG), l = []; for (let i = 0; i < 3; i++) { let k = hach(`${w}z${i}`) % o.length; while (l.some((q) => q.z === o[k])) k = (k + 1) % o.length; const r = []; for (let j = 0; r.length < 3; j++) { const q = rk[hach(`${w}r${i}${j}`) % rk.length]; if (!r.includes(q) && !(q === 'tita' && r.includes('essa')) && !(q === 'essa' && r.includes('tita'))) r.push(q); } l.push({ z: o[k], r, a: ARC[(w * 3 + i) % ARC.length] }); } return l; };
  const regles = (q, p) => q.r.slice(0, p >= 5 ? 3 : p >= 2 ? 2 : 1), ou = (t) => { const l = S().lv; return t.filter(([n]) => l >= n).pop()[1]; }, a = (r) => B && B.rg.includes(r);
  const libre = (x, z) => { const h = G.W.half - 3; if (Math.abs(x) > h || Math.abs(z) > h) return 0; if (G.W.mer && G.W.mer(x, z) > -3) return 0; return !G.W.rects.some((c) => x > c.x0 - .6 && x < c.x1 + .6 && z > c.z0 - .6 && z < c.z1 + .6) && !G.W.cols.some((c) => H(c.x - x, c.z - z) < c.r + .6); };
  const place = (d0, d1) => { for (let i = 0; i < 90; i++) { const q = R() * 6.28, d = d0 + R() * (d1 - d0), x = P.x + Math.sin(q) * d, z = P.z + Math.cos(q) * d; if (libre(x, z)) return [x, z]; } return G.libre2(P.x + d0 * .6, P.z); };
  const vieux = (z) => { const q = S().zones[z]; if (q) q.t = 0; };
  function lance(i, p) { const s = S(), e = etat(), q = liste()[i]; if (!q || p > e.b[i] + 1 + e.bas) return; s.cau.run = { i, p, z: q.z }; B = null; vieux(q.z); G.warp(q.z); }
  function entre(id) {
    const s = S(), e = s.cau, r = e?.run; if (!r) { B = null; return; } if (r.z !== id || B) { e.run = null; vieux(r.z); B = null; if (r.z === id) return; G.UI.toast('Tu as quitté le cauchemar'); return; }
    const q = liste()[r.i]; if (!q || q.z !== id) { e.run = null; return; } B = { q, p: r.p, rg: regles(q, r.p), t: 0, n: 0, tot: 0, vag: 0, boss: null, ci: 0 }; B.tot = B.rg.includes('essa') ? 60 : B.rg.includes('tita') ? 20 : 36; for (const o of G.EL) o.parti = 1; for (let i = 0; i < 80; i++) { const g = R() * 6.28, d = i * .25, x = Math.sin(g) * d, z = Math.cos(g) * d; if (libre(x, z)) { P.x = x; P.z = z; break; } } if (P.mont) G.use({ f: 'rien' });
    if (B.rg.includes('ombre')) { const [x, z] = place(14, 18), o = G.spawnE('traque', x, z, { st: 'chasse', tn: 1 }); o.tr5 = 1; o.d = { ...o.d, dmg: 22 + s.lv }; o.rig.g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color?.setHex(0x1a1026); m.material.transparent = true; m.material.opacity = .8; } }); B.om = o; }
    setTimeout(() => { if (B) G.UI.toast(`Cauchemar, palier ${B.p} : ${B.rg.map((k) => RG[k][0]).join(', ')}`, 1); }, G.TEST ? 0 : 900);
  }
  function monstre() { const l = ou(PEUP), k = l[Math.floor(R() * l.length)], [x, z] = place(11, 17), e = G.spawnE(k, x, z, { st: 'chasse', tn: 1 }), f = (1 + .3 * (B.p - 1)) * (a('tita') ? 2.3 : a('essa') ? .6 : 1); e.d = { ...e.d, hp: Math.round(e.d.hp * f), dmg: e.d.dmg * (1 + .13 * (B.p - 1)) * (a('tita') ? 1.35 : 1), v: e.d.v * (a('vite') ? 1.33 : 1) * (a('tita') ? .85 : 1), det: 60 }; e.hp = e.d.hp; e.nm = 1; if (a('tita')) { e.rig.g.scale.multiplyScalar(1.35); e.h *= 1.35; e.r *= 1.25; } if (a('bouc')) e.bou = 1; if (R() < .05 + B.p * .015) G.elite(e); return e; }
  function tick(dt) {
    if (!B) return; if (P.dead) return; B.t += dt; if ((B.vag -= dt) <= 0) { B.vag = .8; const v = G.EL.filter((e) => e.nm && !e.dead).length, m = a('essa') ? 15 : a('tita') ? 5 : 9; if (!B.boss && B.n < B.tot) for (let i = v; i < Math.min(m, B.tot - B.n); i++) monstre(); else if (B.boss && !B.fin && v < 3 && B.p >= 4) monstre(); for (const e of G.EL) if (e.nm && !e.dead && H(e.x - P.x, e.z - P.z) > 26) { const [x, z] = place(11, 16); e.x = x; e.z = z; } }
    if (!B.boss && B.n >= B.tot) { const l = ou(BC), k = l[hach(`${G.semaine()}b${S().cau.run?.i}`) % l.length], [x, z] = place(8, 11), e = G.spawnE(k, x, z, { st: 'chasse', tn: 1 }); e.d = { ...e.d, n: `${e.d.n}, cauchemar`, hp: Math.round(e.d.hp * (.8 + .3 * (B.p - 1))), dmg: e.d.dmg * (1 + .1 * (B.p - 1)), det: 60, v: e.d.v * (a('vite') ? 1.15 : 1) }; e.hp = e.d.hp; e.cau = 1; B.boss = e; G.UI.toast('Il s’est réveillé', 1); G.A.fx('horde'); G.trem(.3); }
    if (a('cend') && !B.fin && (B.ci -= dt) <= 0) { B.ci = 3.4; for (let i = 0; i < 3; i++) { const q = R() * 6.28, d = i ? 1.5 + R() * 3 : 0; G.annonce(P.x + Math.cos(q) * d, P.z + Math.sin(q) * d, 1.6, 1.1 + i * .2, 14 + S().lv * .7, 0xff6a2a); } }
    if (a('fievre') && !B.fin && !(S().adm.on && S().adm.inv)) G.ronge(dt * (1.1 + G.hpM() * .006));
    if (B.om && !B.fin) { const o = B.om; o.st = 'chasse'; if (H(o.x - P.x, o.z - P.z) > 30) [o.x, o.z] = place(14, 18); }
  }
  /** un ennemi vient de tomber */
  function tue(e) {
    const w = S().eq.arme?.id; if (w === 'nmfaux' && !e.clone) { S().hp = Math.min(G.hpM(), S().hp + G.hpM() * .06); G.UI.hud(); } if (!B) return;
    if (e.nm) { if (!B.boss) B.n++; if (a('explo')) G.annonce(e.x, e.z, 2, .9, 16 + S().lv * .8, 0xff8a3a); if (a('fievre')) S().hp = Math.min(G.hpM(), S().hp + G.hpM() * .05); }
    if (e === B.boss && !B.fin) gagne(e);
  }
  function gagne(e) {
    const s = S(), c = etat(), i = c.run?.i ?? 0, vite = B.t < 420, neuf = B.p > c.b[i], n = Math.round((3 + 2 * B.p) * (vite ? 1.5 : 1)) + (neuf ? 5 : 0); B.fin = 1; for (const o of G.EL) if ((o.nm || o === B.om) && !o.dead) { o.dead = 1; o.parti = 1; }
    if (neuf) c.b[i] = B.p; c.max = Math.max(c.max || 0, B.p); G.stat('cau'); G.xp(1500 + 500 * B.p); const l = [{ id: 'eclat', n }, { id: 'cristal', n: 4 + B.p * 2 }], cle = `${i}`; if (B.p >= 3 && !c.got[cle]) { c.got[cle] = 1; l.push({ id: B.q.a, n: 1, r: B.p >= 6 ? 3 : 2, d: IT[B.q.a].dur * 2 }); c.arm[B.q.a] = 1; } if (B.p >= 5) l.push(G.arme3(30)); G.coffre(e.x, e.z + 1.6, 'Coffre du cauchemar', l); B.res = `${Math.floor(B.t / 60)} min ${String(Math.floor(B.t % 60)).padStart(2, '0')}`; G.UI.toast(`Cauchemar vaincu en ${B.res}${vite ? '' : ' : sept minutes dépassées, pas de prime'}`, 1); G.A.fx('niveau'); G.save();
  }
  /** mourir dans un cauchemar ne coûte rien */
  function mort() { const s = S(), r = s.cau.run; s.hp = Math.round(G.hpM() * .6); P.esq = .9; const n = B.n, t = B.tot, p = B.p, b = !!B.boss, f = B.fin; s.cau.run = null; vieux(r?.z); B = null; G.warp('base'); if (!f) setTimeout(() => G.UI.cauPerdu(p, n, t, b), G.TEST ? 0 : 1400); }
  // ---------- armes uniques
  const proches = (x, z, d, sauf) => G.EL.filter((o) => o !== sauf && !o.dead && !o.d.flee && !o.d.baril && !o.tr5 && H(o.x - x, o.z - z) < d + o.r);
  function coup(e, dmg, sec) {
    if (e.tr5) { G.UI.pop('Insensible', e.x, e.h, e.z, 'petit'); return -1; } if (e.bou && !sec) { e.bou = 0; G.UI.pop('Carapace brisée', e.x, e.h, e.z, 'petit'); G.FX.onde(e.x, e.z, 1.2, 0x9fd8ff); return -1; } if (a('verre')) dmg *= 1.6; const w = S().eq.arme; if (sec || !w || !IT[w.id].cau) return dmg; coups++;
    if (w.id === 'nmfoudre' && coups % 4 === 0) { let o = e; G.A.fx('tir'); for (const q of proches(e.x, e.z, 6.5, e).slice(0, 4)) { for (let i = 1; i < 5; i++) G.AMB.fumee(o.x + (q.x - o.x) * i / 5, 1.2, o.z + (q.z - o.z) * i / 5, 0x8fd8ff, 1, .5, .35, .95); G.strike(q, dmg * .8, 1); o = q; } }
    if (w.id === 'nmmasse' && coups % 3 === 0) { G.FX.onde(e.x, e.z, 4.2, 0xffb060); G.trem(.3); G.A.fx('chute'); for (const q of proches(e.x, e.z, 4, e)) { G.strike(q, dmg * .55, 1); if (!q.d.boss) q.et = Math.max(q.et || 0, 1.1); } }
    if (w.id === 'nmepine') { e.mq = (e.mq || 0) + 1; if (e.mq >= 5) { e.mq = 0; G.FX.onde(e.x, e.z, 1.8, 0xa05aff); G.UI.pop('Éclate', e.x, e.h + .4, e.z, 'crit'); dmg *= 3; } }
    if (w.id === 'nminsom') { const t = G.tm; B5 = t - der < .9 ? Math.min(1, B5 + .025) : 0; der = t; dmg *= 1 + .6 * B5; }
    if (w.id === 'nmmot') { const k = e.hp / e.d.hp; if (k < .2 && !e.d.boss) { G.UI.pop('Dernier mot', e.x, e.h + .4, e.z, 'crit'); dmg = e.hp * 1.3 + 5; } else if (e.d.boss && k < .2) dmg *= 1.5; }
    if (w.id === 'nmarc') for (const q of [e, ...proches(e.x, e.z, 3, e).slice(0, 5)]) { q.sg = 5; q.sgd = Math.max(q.sgd || 0, dmg * .13); }
    if (w.id === 'nmgueule' && !e.d.boss) { const t = Math.atan2(e.x - P.x, e.z - P.z); setTimeout(() => { e.kx = Math.sin(t) * 15; e.kz = Math.cos(t) * 15; }, 0); e.gl = 2.5; }
    return dmg;
  }
  let B5 = 0;
  const forge = (id) => { const c = etat(); if (!G.has({ eclat: 40 })) return; G.pay({ eclat: 40 }); c.arm[id] = 1; G.remet(id, 1, 2); G.A.fx('niveau'); G.save(); }, prix = (n) => 12 + n * 8;
  return {
    entre, tick, tue, coup, lance, liste, etat, regles, forge, prix, get B() { return B; },
    vide() {}, mort, monte() { const w = S().eq.arme; if (!w || !IT[w.id].cau || (w.nv || 0) >= 8) return; const c = { eclat: prix(w.nv || 0) }; if (!G.has(c)) return; G.pay(c); w.nv = (w.nv || 0) + 1; G.A.fx('niveau'); G.save(); G.UI.hud(); },
    recu(d) { if (!B) return d; if (a('sang')) for (const e of G.EL) if (e.nm && !e.dead && H(e.x - P.x, e.z - P.z) < 4) e.hp = Math.min(e.d.hp, e.hp + e.d.hp * .12); return a('verre') ? d * 1.6 : d; },
    ciel(sc, hemi, sun) { if (!B) return; if (a('nuit')) { sc.fog.near *= .87; sc.fog.far *= .56; sc.fog.color.setHex(0x05060a); hemi.intensity *= .62; sun.intensity *= .4; } else { sc.fog.color.lerp({ r: .1, g: .02, b: .13, isColor: 1 }, .75); sc.fog.near *= .95; sc.fog.far *= .75; hemi.color.lerp({ r: .62, g: .4, b: .85 }, .6); sun.color.lerp({ r: 1, g: .42, b: .5 }, .55); hemi.intensity *= .9; sun.intensity *= .72; } sc.background.copy(sc.fog.color); },
    info() { if (!B) return ''; const t = `${Math.floor(B.t / 60)}:${String(Math.floor(B.t % 60)).padStart(2, '0')}`; return B.fin ? `Vaincu en ${B.res}` : B.boss ? `Cauchemar ${B.p} : abats-le, ${t} sur 7:00` : `Cauchemar ${B.p} : ${B.n} sur ${B.tot}, ${t} sur 7:00`; },
  };
}
