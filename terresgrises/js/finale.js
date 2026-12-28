// Version 8.0 : la Dernière Nuit, ses alliés, ses conséquences, et les serments de la partie +
import { CLAN, CK } from './data8.js';
import { EN, IT } from './data.js';
import { ALLIES } from './rencontre.js';
export const SERM = { fer: ['Serment de fer', 'Les ennemis ont 40 % de santé en plus.'], verre: ['Serment de verre', 'Tu encaisses un tiers de dégâts en plus.'], disette: ['Serment de disette', 'La faim et la soif vont presque deux fois plus vite.'], nuit: ['Serment de nuit', 'Les nuits durent deux fois plus longtemps.'] };
export function finale(G) {
  const S = () => G.S, R = Math.random; let F = null;
  const re = () => S().renc || {}, bien = () => re().bien || 0, ser = (k) => (S().ser || []).includes(k), nser = () => (S().ser || []).length;
  /** qui viendra, qui ne viendra pas */
  function camp() { const r = re(), am = Object.keys(r.amis || {}).filter((k) => ALLIES[k] && !(r.enn || {})[k]), en = Object.keys(r.enn || {}).filter((k) => ALLIES[k]), cl = G.ouA('clans') ? CK.filter((k) => G.CL.rg(k) >= 3) : [], ho = G.ouA('clans') ? CK.filter((k) => G.CL.rg(k) === 0) : []; return { am, en, cl, ho }; }
  function vagues() { const { en, ho } = camp(), l = S().lv, n = (k, q) => Array(q).fill(k), { am, cl } = camp(), al = cl.length * 3 + am.reduce((t, k) => t + ALLIES[k].l.length, 0), p = (l > 45 ? 2 : 1) + Math.round(al / 5); return [
    [...n('cendreux', 9 + p * 3), ...n('coureur', 5), 'contre'],
    [...n('ensable', 9 + p * 2), ...n('garde2', 4 + p), 'general', ...n('pillard', Math.min(8, en.filter((k) => ALLIES[k].c).length * 3))],
    [...n('noye', 8 + p * 2), ...n('crabe', 4), ...n('pirate', 4), 'rouille', ...ho.flatMap((k) => n('t' + k, 3))],
    [...n('engivre', 9 + p * 2), ...n('loupb', 6), 'bloc', 'bloc', 'hiverr'],
    [...n('coureur', 8), ...n('hurleur', 3), ...n('colosse', 3 + p), ...n('spectre', EN.spectre ? 5 : 0), 'architecte']].map((v) => v.filter((k) => EN[k])); }
  const dispo = () => S().fin.ok && !S().fin.nuit;
  function lance() { if (!dispo()) return; if (S().zone !== 'base') return G.UI.toast('La Dernière Nuit se joue à la ferme', 1); if (G.horde || G.raid) return G.UI.toast('Pas maintenant : on t’attaque déjà'); G.UI.close(); const c = camp(); F = { c, t: 0, larg: re().amis?.pilote || re().amis?.largue ? 70 : 0, l: [] }; const s = S(); s.hp = G.hpM(); s.faim = s.soif = 100; let i = 0;
    const pose = (look, hp, dmg, arme, k) => { const a = i++ * 2.399, d = 5 + Math.sqrt(i) * 1.5; const f = G.CL.figure(look, Math.sin(a) * d, 3 + Math.cos(a) * d, a, arme, { ami: 1, gu: 1, ray: 6, hp, dmg, c: k, nuit: 1 }); F.l.push(f); };
    for (const k of c.cl) for (let j = 0; j < 3; j++) pose(CLAN[k].look, 260 + s.lv * 9, 9 + s.lv * .8, EN['t' + k].arme, k); for (const k of c.am) for (const [lk, ar] of ALLIES[k].l) pose(lk, 200 + s.lv * 8, 8 + s.lv * .75, ar || 'carabine', null);
    G.siege(vagues()); const nb = F.l.length; G.UI.toast(nb ? `${nb} personnes sont venues tenir la ferme avec toi` : 'Personne n’est venu. Il ne reste que toi', 1); G.save(); }
  function tick(dt) { if (!F) return; F.t += dt; S().tod = .93; for (const e of G.EL) if (e.horde && e.d.boss && !e.fi) { e.fi = 1; e.don = 1; const h = Math.round(e.d.hp * .5); e.d = { ...e.d, hp: h, dmg: e.d.dmg * .85, n: `Ombre : ${e.d.n}` }; e.hp = h; e.st = 'chasse'; }
    if (F.larg > 0 && (F.larg -= dt) <= 0) { G.coffre(...G.libre2(G.P.x + 3, G.P.z + 2), 'Largage d’Yvon', [{ id: 'trousse', n: 5 }, { id: 'bandage', n: 8 }, { id: 'grenade', n: 6 }]); G.UI.toast('Un moteur dans la nuit : Yvon a largué une caisse', 1); G.A.fx('fait'); }
    if ((F.rg = (F.rg || 0) + dt) > 1) { F.rg = 0; for (const a of F.l) if (a.hp > 0 && Math.hypot(a.x, a.z) > 24) { a.but = [R() * 8 - 4, R() * 8]; a.t = 4; } } }
  const libere = () => { for (const a of F?.l || []) { a.gu = 0; a.ami = 0; a.hp = 0; a.h.g.visible = false; } };
  function fin(v) { if (!F) return; const f = F, viv = f.l.filter((a) => a.hp > 0).length; if (!v) { libere(); F = null; return; } S().fin.nuit = { am: f.c.am, en: f.c.en, cl: f.c.cl, b: bien(), viv, tot: f.l.length }; S().tod = .24; libere(); F = null; const a = G.arme3(60); a.r = 3; G.putR(a.id, 1, 3); G.remet('cristal', 30); G.xp(3000); G.stat('nuit'); G.A.fx('niveau'); G.save(); setTimeout(() => G.UI.aube(0), G.TEST ? 0 : 2600); }
  /** l'épilogue se compose de ce que tu as fait */
  function recit() { const q = S().fin.nuit, l = []; if (!q) return l; const voie = q.b >= 8 ? 'main' : q.b <= -4 ? 'fer' : 'seuil';
    l.push(['L’aube', q.tot ? q.viv === q.tot ? `Le jour se lève et tout le monde est debout. ${q.tot} personnes, noires de cendre, qui se comptent deux fois pour être sûres.` : `Le jour se lève. Vous étiez ${q.tot + 1}, vous êtes ${q.viv + 1}. On creuse avant de déjeuner, et personne ne parle fort.` : 'Le jour se lève sur la cour. Tu fais le tour des murs, seul. Le café a le goût du métal, mais il est chaud.']);
    for (const k of q.am) if (ALLIES[k].f) l.push([ALLIES[k].n, ALLIES[k].f]); for (const k of q.en) if (ALLIES[k].g) l.push([ALLIES[k].n, ALLIES[k].g]);
    if (q.cl.length === 3) l.push(['Les trois drapeaux', 'La Garde, les Convoyeurs et les Cendriers ont partagé le même feu. Au matin, quelqu’un a planté les trois drapeaux dans le même trou. Ils y sont encore.']); else if (q.cl.length) l.push([CLAN[q.cl[0]].n, 'Ils sont restés jusqu’au bout, puis ils sont repartis sans rien demander. Leur chef a laissé son drapeau sur ta barrière. C’est leur façon de dire merci.']); else if (G.ouA('clans')) l.push(['Les drapeaux', 'Aucun clan n’est venu. On a vu leurs feux sur les collines, toute la nuit. Ils regardaient qui gagnerait.']);
    l.push(voie === 'main' ? ['La route', 'On dit qu’il existe une ferme où l’on ne ferme pas la barrière. Les gens y arrivent à pied, par trois ou par dix. Il y a toujours une assiette. Personne ne sait plus très bien qui a commencé.'] : voie === 'fer' ? ['Le fer', 'On contourne ta ferme, maintenant. Les morts, les pillards et les autres. La nuit est très calme. Certains soirs, tu laisses la barrière ouverte. Personne n’entre.'] : ['Le seuil', 'Tu n’as sauvé ni tout le monde, ni personne. Le soir tu répares la barrière, tu regardes la route. De temps en temps quelqu’un passe et lève la main. Tu lèves la tienne.']); return l; }
  const bilan = () => { const b = bien(); return b >= 8 ? 'On parle de toi en bien sur toutes les routes.' : b >= 3 ? 'On te fait plutôt confiance.' : b > -4 ? 'On ne sait pas trop quoi penser de toi.' : 'On te craint.'; };
  return { camp, vagues, dispo, lance, tick, fin, recit, bilan, ser, nser, get F() { return F; }, IT };
}
