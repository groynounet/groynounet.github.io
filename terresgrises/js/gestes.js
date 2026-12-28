// Version 6.7 : un enchaînement par famille d'arme, exécutions
import { IT } from './data.js';
export const FA = {};
const f = (n, ...k) => k.forEach((q) => { FA[q] = n; });
f('lance', 'lance', 'trident', 'lancep', 'nmepine'); f('masse', 'gourdin', 'batte', 'masse', 'moyeu', 'marteaut', 'nmmasse'); f('hache', 'hachette', 'hachea', 'hachet', 'hachen', 'hachepol', 'pioche', 'piochea', 'piochet', 'piochen'); f('lame', 'machette', 'sabre', 'coutelas'); f('grande', 'katana', 'faux', 'lamen', 'nmfaux', 'nmfoudre'); f('scie', 'tronco', 'scieh');
/** k geste, d durée, m dégâts, r portée, a ouverture (cosinus), n cibles */
export const COMBO = {
  lance: [{ k: 'thrust', d: .92, m: 1, r: .35, a: .88, n: 3 }, { k: 'thrust2', d: .72, m: .85, r: .35, a: .88, n: 3 }, { k: 'balai', d: 1.2, m: 1.45, r: .2, a: -.15, n: 9, pousse: 6 }],
  masse: [{ k: 'swing', d: 1, m: 1, r: 0, a: .4, n: 3 }, { k: 'balai', d: 1, m: .95, r: 0, a: .05, n: 5 }, { k: 'ecrase', d: 1.3, m: 1.55, r: .4, a: -2, n: 12, onde: 1, sonne: 1 }],
  hache: [{ k: 'swing', d: 1, m: 1, r: 0, a: .45, n: 2 }, { k: 'cote', d: .92, m: 1, r: 0, a: .3, n: 3 }, { k: 'fendoir', d: 1.18, m: 1.6, r: .15, a: .6, n: 2, fend: 1 }],
  lame: [{ k: 'cote', d: .95, m: 1, r: 0, a: .45, n: 2 }, { k: 'cote2', d: .82, m: 1, r: 0, a: .45, n: 2 }, { k: 'thrust', d: 1.05, m: 1.6, r: .6, a: .75, n: 3, elan: 7, saigne: 1 }],
  grande: [{ k: 'cote', d: 1, m: 1, r: 0, a: .25, n: 4 }, { k: 'cote2', d: .88, m: 1, r: 0, a: .25, n: 4 }, { k: 'tourbe', d: 1.25, m: 1.4, r: .25, a: -2, n: 14 }],
  scie: [{ k: 'cote', d: 1, m: 1, r: 0, a: .4, n: 3 }, { k: 'cote2', d: .95, m: 1, r: 0, a: .4, n: 3 }, { k: 'fendoir', d: 1.1, m: 1.5, r: .1, a: .5, n: 3, saigne: 1 }],
  poing: [{ k: 'jab', d: .8, m: 1, r: 0, a: .5, n: 1 }, { k: 'jab2', d: .75, m: 1, r: 0, a: .5, n: 1 }, { k: 'upper', d: 1.15, m: 2, r: 0, a: .5, n: 1, pousse: 9 }],
};
export function gestes(G) {
  const P = G.P, S = () => G.S; let X = null, el = null, repos = 0;
  const geste = (id, i) => COMBO[FA[id] || (id ? 'lame' : 'poing')][i];
  const dure = (e) => e.d.boss || e.d.fixe || e.d.nid || e.d.flee || e.d.baril || e.tr5;
  /** ennemi sonné et affaibli, assez près pour être achevé */
  function proie(portee) { if (repos > G.tm) return null; let b = null, bd = portee; for (const e of G.EL) if (!e.dead && e.et > .15 && !dure(e) && e.hp < e.d.hp * .4) { const q = Math.hypot(e.x - P.x, e.z - P.z) - e.r; if (q < bd) { bd = q; b = e; } } return b; }
  function execute(e, id) { const a = Math.atan2(e.x - P.x, e.z - P.z), lourd = ['masse', 'hache', 'scie'].includes(FA[id]); P.face = a; X = { e, t: .95 }; repos = G.tm + 5; e.et = 1.5; e.at = -1; e.kx = e.kz = 0; const d = Math.hypot(e.x - P.x, e.z - P.z) - e.r - .75; if (d > 0) el = { x: Math.sin(a) * d / .2, z: Math.cos(a) * d / .2, t: .2 }; G.swing(.95, lourd ? 'ecrase' : 'execute', () => { if (!X) return; if (!e.dead) { G.strike(e, e.hp * 4 + 60, 1); G.UI.pop('Exécution', e.x, e.h + .3, e.z, 'crit'); G.FX.onde(e.x, e.z, 1.7, 0xffd08a); G.trem(.22); S().hp = Math.min(G.hpM(), S().hp + G.hpM() * .03); G.xp(Math.round((e.d.xp || 10) * .35)); G.stat('exec'); G.ralenti(.32); for (const o of G.EL) if (!o.dead && !o.d.boss && Math.hypot(o.x - e.x, o.z - e.z) < 4) { o.cd = Math.max(o.cd, .8); o.at = -1; } } }); }
  return {
    geste, proie, execute, get X() { return X; },
    frappe(g, touches, dmg) { if (g.elan && !el) el = { x: Math.sin(P.face) * g.elan, z: Math.cos(P.face) * g.elan, t: .14 }; if (g.onde) { G.FX.onde(P.x + Math.sin(P.face), P.z + Math.cos(P.face), 2.9, 0xffc48a); G.trem(.2); G.A.fx('chute'); } for (const e of touches) { if (e.dead) continue; if (g.pousse && !e.d.boss) { const a = Math.atan2(e.x - P.x, e.z - P.z); e.kx = Math.sin(a) * g.pousse; e.kz = Math.cos(a) * g.pousse; } if (g.sonne && !dure(e)) { e.et = Math.max(e.et || 0, .95); e.at = -1; } if (g.fend) { if (!(e.fe > G.tm)) G.UI.pop('Garde fendue', e.x, e.h + .4, e.z, 'petit'); e.fe = G.tm + 5; } if (g.saigne && !e.d.fixe) { e.sg = Math.max(e.sg || 0, 3.5); e.sgd = Math.max(e.sgd || 0, dmg * .16); } } },
    recu: (e, dmg) => e.fe > G.tm ? dmg * 1.2 : dmg,
    ouvert(e) { if (e.d.boss && e.et > .1) { if (e.ov !== 1) { e.ov = 1; G.UI.pop('Ouverture', e.x, e.h + .5, e.z, 'crit'); } return 1.3; } e.ov = 0; return 1; },
    tick(dt) { if (X && (X.t -= dt) <= 0) X = null; if (el) { el.t -= dt; G.solve(P, el.x * dt, el.z * dt); if (el.t <= 0) el = null; } for (const e of G.EL) if (!e.dead && e.et > .3 && !dure(e) && e.hp < e.d.hp * .4 && repos < G.tm) { if (!e.ax) { e.ax = 1; if (Math.hypot(e.x - P.x, e.z - P.z) < 6) G.UI.pop('Achève-le', e.x, e.h + .2, e.z, 'crit'); } } else e.ax = 0; }, vide() { X = el = null; },
  };
}
