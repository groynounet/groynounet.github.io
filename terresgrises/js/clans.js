// Version 5.5 : camps, patrouilles, avant-postes, escortes
import { CLAN, CK, rang, TERR, ESC } from './data8.js';
import { ZO, EN } from './data.js';
import { T, MAT, human, rng } from './gfx.js';
import { prop } from './world.js';
export function clans(G) {
  const R = Math.random, S = () => G.S; let AL = [], AP = null, HOS = 0;
  const jour = () => G.jourJ(), hach = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
  function etat() { const s = S(); s.fac ||= {}; for (const k of CK) s.fac[k] = { r: 0, e: 0, b: null, ...s.fac[k] }; s.fac.t ||= Object.fromEntries(TERR.map((z, i) => [z, CK[i % 3]])); if (s.fac.d !== jour()) { const r = rng(hach(jour() + 'c')); if (s.fac.d) { const z = TERR[r() * TERR.length | 0]; s.fac.t[z] = CLAN[s.fac.t[z]].riv; } s.fac.d = jour(); for (const k of CK) { const I = CLAN[k].mis.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); s.fac[k].m = I.map((i) => ({ i, b: s.c[CLAN[k].mis[i][0]] || 0, f: 0 })); s.fac[k].don = s.fac[k].part = 0; } } return s.fac; }
  const rep = (k) => etat()[k].r, rg = (k) => rang(rep(k));
  function gagne(k, n, riv = 1) { const f = etat(), a = rg(k); f[k].r = Math.max(-100, Math.min(100, f[k].r + n)); const b = rg(k); if (n > 0 && riv) { const v = CLAN[k].riv; f[v].r = Math.max(-100, f[v].r - n * .35); } if (b !== a) { G.UI.toast(`${CLAN[k].n} : ${['ennemi', 'méfiance', 'neutre', 'toléré', 'allié', 'frère d’armes'][b]}`, 1); if (b >= 4 && b > a) G.stat('allie'); if (b === 5 && !f[k].ins) { f[k].ins = 1; G.UI.toast(CLAN[k].pas, 1); } } G.save(); }
  const pas = (k) => !!S().fac?.[k]?.ins;
  const soldat = (k, x, z, o = {}) => { const e = G.spawnE((R() < .6 ? 't' : 'm') + k, x, z, o), lv = S().lv, q = e.hp / e.d.hp; e.d = { ...e.d, hp: Math.round((e.d.hp / 210) * (70 + lv * 7.5) * (o.chef ? 5 : 1)), dmg: 7 + lv * .62 }; e.hp = e.d.hp * q; return e; };
  const figure = (L, x, z, face, arme, o = {}) => { const h = human(L); if (arme) h.hold(arme); h.g.position.set(x, 0, z); h.g.rotation.y = face; G.sc.add(h.g); const a = { h, x, z, hx: x, hz: z, face, t: R() * 4, spd: 0, cd: 0, vis: 0, ...o }; AL.push(a); return a; };
  const mat = (k, x, z) => { const m = new T.Mesh(prop('mat' + k), MAT.solid); m.position.set(x, 0, z); m.castShadow = true; G.W.G.add(m); G.W.cols.push({ x, z, r: .3 }); return m; };
  function entre(id) {
    const s = S(), f = etat(), W = G.W; AP = null; HOS = 0; if (id === 'base') { return; }
    const c = ZO[id].clan; if (c) {
      const C = CLAN[c]; G.stat('clan'); if (rg(c) === 0) { HOS = c; const e = soldat(c, 0, -9, { st: 'rode', chef: 1 }); e.d = { ...e.d, n: C.chef }; for (let i = 0; i < 7; i++) soldat(c, Math.cos(i) * 9, -5 + Math.sin(i) * 9, {}); setTimeout(() => G.UI.toast('Ici, on te tire à vue. Un don, depuis Menu puis Clans, peut calmer les choses.', 1), 900); return; }
      figure(C.chefL, 0, -10.6, 0, null, { fixe: 1 }); W.cols.push({ x: 0, z: -10.6, r: .35 }); W.uses.push({ x: 0, z: -10.4, r: .5, n: C.chef, f: 'clan', c, q: 'chef' });
      figure(C.marL, 8.6, -3.4, -1.2, null, { fixe: 1 }); W.cols.push({ x: 8.6, z: -3.4, r: .35 }); W.uses.push({ x: 8.4, z: -3.3, r: .5, n: 'Marchand', f: 'clan', c, q: 'shop' });
      for (const [x, z, a] of [[-3.2, 15, 0], [3.2, 15, 0], [-12, 4, -1.5], [12, 5, 1.5], [-6, -2, .6]]) figure(C.look, x, z, a, EN['t' + c].arme, { ami: 1, ray: 3, dmg: 20 + s.lv * 2 });
      return;
    }
    if (!G.ouA('clans')) return; if (TERR.includes(id)) { const o = f.t[id], r = rng(s.zones[id].seed + 91); let p = [0, 0], b = -1e9; for (let i = 0; i < 40; i++) { const v = G.libre(), n = -Math.abs(Math.hypot(v[0], v[1]) - W.half * .5) - (Math.hypot(v[0] - W.spawn[0], v[1] - W.spawn[1]) < 13 ? 60 : 0) + r() * 4; if (n > b) { b = n; p = v; } } const m = mat(o, p[0], p[1]); W.poi.push({ n: `Avant-poste : ${CLAN[o].n}`, x: p[0], z: p[1], r: 6, k: 'b' }); W.uses.push({ x: p[0], z: p[1] + .5, r: .5, n: 'Drapeau', f: 'clan', q: 'drap', id, m, px: p[0], pz: p[1] }); const h = rg(o); for (let i = 0; i < 3; i++) { const a = i * 2.1, x = p[0] + Math.cos(a) * 2.6, z = p[1] + Math.sin(a) * 2.6; if (h === 0) soldat(o, x, z, {}); else figure(CLAN[o].look, x, z, a, EN['t' + o].arme, { ami: 1, ray: 3, dmg: 16 + s.lv * 1.6, c: o }); } }
    else if (ZO[id].gr && R() < .4) { const c2 = CK[R() * 3 | 0], v = G.libre(), h = rg(c2); if (Math.hypot(v[0] - W.spawn[0], v[1] - W.spawn[1]) > 12) { for (let i = 0; i < 3; i++) if (h === 0) soldat(c2, v[0] + i, v[1], {}); else figure(CLAN[c2].look, v[0] + i * 1.3, v[1] + (i % 2), i, EN['t' + c2].arme, { ami: 1, ray: 11, dmg: 16 + s.lv * 1.6, c: c2 }); if (h > 0) { const a = AL.at(-3); W.uses.push(a.u = { x: a.x, z: a.z, r: .5, n: `Patrouille : ${CLAN[c2].n}`, f: 'clan', q: 'pat', c: c2 }); a.pivot = 1; } } }
    if (f.esc?.n > 0 && !W.closed) { f.esc.n--; for (let i = 0; i < 2; i++) figure(CLAN[f.esc.c].look, G.P.x + (i ? 1.4 : -1.4), G.P.z + 1, 0, EN['t' + f.esc.c].arme, { ami: 1, suit: i ? 1.7 : -1.7, dmg: 26 + s.lv * 2.6, c: f.esc.c }); }
  }
  const cible = (a, d, voit) => { let b = null, bd = d; for (const e of G.EL) if (!e.dead && !e.d.baril && !e.d.flee && e.d.clan !== a.c) { const q = Math.hypot(e.x - a.x, e.z - a.z); if (q < bd && (voit || G.vue(a.x, a.z, e.x, e.z))) { bd = q; b = e; } } return b; };
  function tick(dt) {
    for (const a of AL) {
      if (a.gu && a.hp <= 0) { a.mort = Math.min(1, (a.mort || .01) + dt * 2.4); a.fin = (a.fin || 0) + dt; if (a.fin > 6) a.h.g.visible = false; a.spd = 0; continue; } a.t -= dt; a.cd -= dt; a.vis = Math.max(0, a.vis - dt); let v = 0; if (a.ami) { if ((a.tc = (a.tc || 0) - dt) <= 0) { a.tc = .35; a.e = cible(a, a.suit ? 12 : 10.5); a.loin = a.gu && !a.e ? cible(a, 60, 1) : null; } const e = a.e && !a.e.dead ? a.e : null;
        if (e) { a.face = turn(a.face, Math.atan2(e.x - a.x, e.z - a.z), dt * 9); a.vis = .6; if (a.cd <= 0) { a.cd = .95 + R() * .5; a.tir = .001; G.shoot(a.x + Math.sin(a.face) * .6, a.z + Math.cos(a.face) * .6, a.face, 55, 0, Math.hypot(e.x - a.x, e.z - a.z) / 55); G.strike(e, a.dmg, 1); } }
        const o = a.suit ? [G.P.x + Math.cos(G.P.face) * a.suit - Math.sin(G.P.face) * 1.3, G.P.z - Math.sin(G.P.face) * a.suit - Math.cos(G.P.face) * 1.3] : a.but; if (a.suit) { const d = Math.hypot(o[0] - a.x, o[1] - a.z); if (d > 16) { a.x = o[0]; a.z = o[1]; } else if (d > 1.1 && !(e && d < 7)) v = d > 4 ? 5.4 : 2.6; } else if (!e && a.loin && !a.loin.dead) { a.but = [a.loin.x, a.loin.z]; v = 4; } else if (!e) { if (!o || a.t <= 0) { a.t = 3 + R() * 6; const q = R() * 6.28, l = R() * a.ray; a.but = [a.hx + Math.cos(q) * l, a.hz + Math.sin(q) * l]; a.pau = R() < .5; } else if (!a.pau && Math.hypot(o[0] - a.x, o[1] - a.z) > .3) v = 1.3; }
        if (v) { const w2 = a.suit ? o : a.but || o, q = Math.atan2(w2[0] - a.x, w2[1] - a.z); a.face = turn(a.face, q, dt * 7); a.r = .3; G.solve(a, Math.sin(q) * v * dt, Math.cos(q) * v * dt); } if (a.u) { a.u.x = a.x; a.u.z = a.z; } }
      else if (Math.hypot(G.P.x - a.x, G.P.z - a.z) < 5) a.face = turn(a.face, Math.atan2(G.P.x - a.x, G.P.z - a.z), dt * 5);
      a.spd += (v - a.spd) * Math.min(1, dt * 8); if (a.tir >= 0) { a.tir += dt * 2; if (a.tir > 1) a.tir = -1; }
    }
    for (const e of G.EL) if (e.dead && e.d.clan && !e.cpt) { e.cpt = 1; if (e.ap) continue; gagne(e.d.clan, -3, 0); const v = CK.find((k) => CLAN[k].riv === e.d.clan); gagne(v, 2, 0); }
    if (HOS && !G.EL.some((e) => !e.dead && e.d.clan)) { const C = CLAN[HOS]; HOS = 0; const [x, z] = [0, -7]; G.coffre(x, z, `Réserve : ${C.n}`, [{ id: 'cristal', n: 6 }, ...Object.entries(C.gain).map(([id, n]) => ({ id, n: n * 4 }))]); G.UI.toast('Camp pris. Ils reviendront.', 1); }
    if (AP) { AP.t += dt; const n = AP.l.filter((e) => !e.dead).length; if (G.P.dead) return void (AP = null); if (AP.v < 2 && (!n || AP.t > 26)) { AP.v++; AP.t = 0; G.A.fx('horde'); const k = 3 + AP.v; for (let i = 0; i < k; i++) { const a = R() * 6.28, h = G.W.half - 2; AP.l.push(Object.assign(soldat(AP.o, cl(AP.x + Math.sin(a) * 15, -h, h), cl(AP.z + Math.cos(a) * 15, -h, h), { st: 'chasse', tn: 1 }), { ap: 1 })); } G.UI.toast(AP.v === 1 ? `${CLAN[AP.o].n} défend son drapeau` : 'Deuxième groupe', 1); } else if (AP.v === 2 && !n) { const q = AP; AP = null; prend(q); } }
  }
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b, m) => { let d = (b - a + Math.PI * 3) % (Math.PI * 2) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-m, Math.min(m, d)); };
  function prend(q) { const f = etat(); f.t[q.id] = q.c; q.u.m.geometry = prop('mat' + q.c); gagne(q.c, 16); gagne(q.o, -12, 0); G.stat('relev'); G.stat('avantp_' + q.c); G.xp(300); G.give('cristal', 3); G.FX.onde(q.x, q.z, 6, CLAN[q.c].c); G.A.fx('niveau'); G.UI.toast(`Avant-poste pris pour ${CLAN[q.c].n}. +3 cristaux`, 1); for (const a of AL) if (a.c === q.o && !a.suit) { a.h.g.visible = false; a.ami = 0; a.fixe = 1; } G.save(); }
  return {
    entre, tick, pas, rep, rg, etat, gagne, soldat, figure,
    vide() { for (const a of AL) G.sc.remove(a.h.g); AL = []; AP = null; HOS = 0; },
    dessine(dt, t) { for (const a of AL) if (a.h.g.visible) { a.h.g.position.set(a.x, 0, a.z); a.h.g.rotation.y = a.face; a.h.pose(dt, { dead: a.mort || 0, spd: a.spd, t: t + a.hx, gun: a.vis > 0, at: a.tir > 0 ? a.tir : -1 }); } },
    ombres: () => AL.filter((a) => a.h.g.visible && !a.mort).map((a) => [a.x, a.z, .95]),
    info() { return AP ? `Avant-poste : encore ${AP.l.filter((e) => !e.dead).length}${AP.v < 2 ? ' et un groupe' : ''}` : ''; },
    use(u) { if (u.q === 'pat') { const k = u.c, r = rg(k); if (u.vu) return G.UI.toast('« Bonne route. »'); u.vu = 1; if (r >= 3) { const [i, n] = Object.entries(CLAN[k].gain)[R() * 2 | 0]; G.give(i, n); G.UI.toast(`« Tiens, prends ça. » +${n} ${G.IT[i].n.toLowerCase()}`, 1); } else G.UI.toast('« On ne se connaît pas. Circule. »'); return gagne(k, 1, 0); } if (u.q === 'drap' && G.GU.ici() && !G.GU.B) return G.UI.bataille(); if (u.q === 'drap' && G.GU.B) return G.UI.toast('Bataille en cours'); if (u.q === 'drap') return AP ? G.UI.toast('Attaque en cours') : G.UI.drapeau(u); if (u.q === 'shop') return G.UI.boutique(u.c); return G.UI.chefc(u.c); },
    capture(u, c) { const o = etat().t[u.id]; if (AP || c === o) return; AP = { id: u.id, o, c, x: u.px, z: u.pz, t: 99, v: 0, l: [], u }; for (const a of AL) if (a.c === o && !a.suit) { a.h.g.visible = false; a.ami = 0; } },
    don(k) { const f = etat(), d = CLAN[k].don; if (f[k].don || !G.has(d)) return 0; G.pay(d); f[k].don = 1; gagne(k, rg(k) === 0 ? 12 : 6); return 1; },
    fait: (k, q) => Math.max(0, Math.min(CLAN[k].mis[q.i][1], (S().c[CLAN[k].mis[q.i][0]] || 0) - q.b)),
    etape(k) { const f = etat()[k], q = CLAN[k].ch[f.e]; return q ? { q, ok: f.r >= q[6], fait: f.b === null ? 0 : Math.min(q[1], (S().c[q[0]] || 0) - f.b) } : null; },
    accepte(k) { const f = etat()[k], q = CLAN[k].ch[f.e]; f.b = q[0].startsWith('avantp_') ? 0 : S().c[q[0]] || 0; G.save(); },
    rend(k) { const f = etat()[k]; f.dit = CLAN[k].ch[f.e][5]; f.e++; f.b = null; gagne(k, 14); G.xp(400); },
    postes: (k) => TERR.filter((z) => etat().t[z] === k), part(k) { const f = etat(), n = TERR.filter((z) => f.t[z] === k).length; if (f[k].part || rg(k) < 4 || !n) return null; return Object.fromEntries(Object.entries(CLAN[k].gain).map(([i, v]) => [i, v * n])); }, partOk(k) { etat()[k].part = 1; },
    escorte(k) { if (!G.has(ESC)) return 0; G.pay(ESC); etat().esc = { c: k, n: 3 }; G.save(); return 1; }, get AP() { return AP; }, get AL() { return AL; },
  };
}
