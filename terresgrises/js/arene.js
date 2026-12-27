// Version 5.6 : la Fosse et les collections
import { VAG, VBO, REGL, BON, COLL, COLK, MAITRE, PALA, ETAL } from './data9.js';
import { EN, IT } from './data.js';
import { regi } from './data2.js';
import { human, rng } from './gfx.js';
export function arene(G) {
  const R = Math.random, S = () => G.S; let run = null, Bo = 0;
  const etat = () => { const s = S(), w = G.semaine(); s.ar = { best: 0, j: 0, ...s.ar }; if (s.ar.w !== w) { s.ar.w = w; s.ar.wb = 0; s.ar.got = {}; } return s.ar; };
  const regle = () => REGL[G.semaine() % REGL.length], est = (k) => !!run && regle()[0] === k;
  function solde() { if (!run) return null; const a = etat(), n = run.n, g = n + Math.floor(n / 5) * 3, rec = n > a.best; a.j += g; a.best = Math.max(a.best, n); a.wb = Math.max(a.wb, n); if (n >= 10) G.stat('fosse10'); for (const e of G.EL) if (e.ar) e.off = 1; run = null; G.save(); return { n, g, rec }; }
  const vivants = () => G.EL.filter((e) => e.ar && !e.dead).length;
  function lance() { const n = run.n + 1; let L = VAG[0][1]; for (const [a, l] of VAG) if (n >= a) L = l; run.file = Array.from({ length: Math.min(18, 4 + Math.round(n * .8)) }, () => L[R() * L.length | 0]); run.boss = n % 5 === 0 ? VBO[(n / 5 - 1) % VBO.length] : null; run.el = (n > 5 ? 1 : 0) + (est('elite') ? 1 : 0); G.A.fx('horde'); G.UI.toast(run.boss ? `Manche ${n} : ${EN[run.boss].n}` : `Manche ${n}`, 1); }
  function pose1(k, boss) { const a = (R() * 4 | 0) * 1.571 + .785, e = G.spawnE(k, Math.cos(a) * 11.5, Math.sin(a) * 11.5, { st: 'chasse', tn: 1 }), n = run.n + 1, f = Math.max(1, 1 + (n - 15) * .07) * (boss ? Math.min(1, .3 + n * .025) : 1); e.ar = 1; e.d = { ...e.d, hp: Math.round(e.d.hp * f), v: e.d.v * (est('vite') ? 1.33 : 1), det: 40, loot: [], xp: Math.round((e.d.xp || 10) * (boss ? .3 : .6)) }; e.hp = e.d.hp; if (!boss && run.el > 0 && e.d.hum !== 0) { run.el--; G.elite(e); e.hp = e.d.hp; } G.FX.onde(e.x, e.z, 2, 0xff8a3c); }
  return {
    get run() { return run; }, etat, regle, est, solde, Bo: () => Bo,
    entre(id) { if (id !== 'a1') return; const h = human({ ...MAITRE.look }); h.g.position.set(5.2, 0, 17.2); h.g.rotation.y = -.6; G.W.G.add(h.g); (G.W.figs ||= []).push(h); G.W.cols.push({ x: 5.2, z: 17.2, r: .35 }); G.W.uses.push({ x: 5, z: 17.4, r: .5, n: MAITRE.n, f: 'fosse' }); },
    commence() { if (run) return; run = { n: 0, t: 2.5, b: { dmg: 1, def: 1, vol: 0, crit: 0, spd: 1, feu: 0 }, file: [], bt: 4 }; G.P.x = 0; G.P.z = 0; G.S.hp = G.hpM(); G.UI.toast(`${regle()[1]} : ${regle()[2]}`, 1); },
    tick(dt) {
      if (!run) return; const lim = (o) => { const d = Math.hypot(o.x, o.z); if (d > 13.4) { o.x *= 13.4 / d; o.z *= 13.4 / d; } }; lim(G.P); for (const e of G.EL) if (e.ar) { lim(e); if (e.dead) { e.co = 1; e.t ??= G.tm; } }
      if (est('bombes') && (run.bt -= dt) <= 0 && run.file && !run.att) { run.bt = 3.4; G.annonce(G.P.x, G.P.z, 2.1, 1.25, 26 + run.n * 1.5, 0xff8a3c, 0); }
      if (run.t > 0) { run.t -= dt; if (run.t <= 0) { lance(); run.act = 1; } return; }
      if (!run.act) return; if (run.boss) { pose1(run.boss, 1); run.boss = null; run.sp = 1.5; }
      run.sp = (run.sp || 0) - dt; if (run.file.length && run.sp <= 0 && vivants() < 11) { pose1(run.file.pop()); run.sp = .35; }
      if (!run.file.length && !vivants()) { run.n++; run.act = 0; run.t = 3.2; G.stat('manche'); if (run.n === 5) G.stat('fosse5'); G.xp(40 + run.n * 10); G.A.fx('fait'); G.UI.pop('Manche gagnée', G.P.x, 2.6, G.P.z, 'crit'); if (run.n % 3 === 0) { const r = rng(run.n * 31 + G.semaine() * 7 + (S().play | 0)), l = BON.map((b) => [r(), b]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); G.UI.bonusF(l); } }
    },
    prendB(k) { if (!run) return; const b = run.b; if (k === 'dmg') b.dmg *= 1.2; if (k === 'def') b.def *= .85; if (k === 'vol') b.vol += .04; if (k === 'crit') b.crit += .12; if (k === 'spd') b.spd *= .88; if (k === 'feu') b.feu += .25; if (k === 'soin') G.S.hp = Math.min(G.hpM(), G.S.hp + G.hpM() * .75); G.UI.hud(); },
    mort() { const q = solde(); G.S.hp = Math.round(G.hpM() * .6); G.P.x = 0; G.P.z = 16.5; G.P.esq = 0; G.UI.finF(q); },
    vide() { if (run) { const q = solde(); if (q.n) G.UI.toast(`Fosse : ${q.n} manche${q.n > 1 ? 's' : ''}, ${q.g} jetons`, 1); } },
    info: () => run ? (run.t > 0 ? `Manche ${run.n + 1} dans ${Math.ceil(run.t)} s` : `Manche ${run.n + 1} : encore ${vivants() + run.file.length}`) : '',
    arme(d) { if (!run) return 0; if (est('lame') && d.gun) { G.UI.toast('Armes à feu interdites cette semaine'); return 1; } const b = run.b; d.dmg *= b.dmg * (est('verre') ? 2 : 1); d.vol = (d.vol || 0) + b.vol; d.crit = (d.crit || 0) + b.crit; d.spd *= b.spd; d.brul = (d.brul || 0) + b.feu; return 0; },
    recu: () => run ? run.b.def * (est('verre') ? 2 : 1) : 1,
  };
}
export function collections(G) {
  const S = () => G.S, a = (k, i) => S().col?.[`${k}${i}`] || 0, nb = (k) => COLL[k].o.filter((_, i) => a(k, i)).length, ok = (k) => nb(k) === 5;
  return {
    a, nb, ok, statues: () => new Set(Object.values(S().home.st).filter((s) => s.t === 'socle' && s.b).map((s) => s.b)).size,
    chance(p) { if (Math.random() > p) return; const s = S(), z = s.zone, r = regi(z), L = z === 'd1' ? ['dort'] : r === 1 ? ['avant', 'ecole'] : r === 3 ? ['naufr'] : r === 2 ? ['carav'] : ['exped']; const T = L.flatMap((k) => COLL[k].o.map((_, i) => [k, i])), M = T.filter(([k, i]) => !a(k, i)), [k, i] = (M.length && Math.random() < .8 ? M : T)[Math.random() * (M.length && Math.random() < .8 ? M.length : T.length) | 0] || T[0]; s.col ||= {}; const neuf = !a(k, i); s.col[`${k}${i}`] = a(k, i) + 1; if (neuf) { G.stat('coll'); G.UI.trouve(k, i); if (ok(k)) { G.give('cristal', 10); G.xp(600); } } else { G.give('cristal', 1); G.UI.toast(`${COLL[k].o[i][0]} en double : +1 cristal`); } G.save(); },
  };
}
