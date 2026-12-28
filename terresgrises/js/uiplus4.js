// Version 5.8 : menu en onglets, nouveautés au fil des niveaux
import { DIF } from './data5.js';
import { CLAN, CK } from './data8.js';
import { PALA } from './data9.js';
import { CJ } from './data6.js';
import { TAL } from './data.js';
export const PAS = { contrats: 4, clans: 6, prof: 8, fosse: 10 };
const NOUV = {
  contrats: ['Contrats du jour', 'Trois à cinq petites missions, renouvelées chaque matin, et un boss renforcé chaque semaine.', 'cont'],
  clans: ['Trois clans', 'La Garde, les Convoyeurs et les Cendriers ont ouvert leurs camps sur la carte. Travaille pour eux, ou contre eux. En aider un fâche son rival.', 'clans'],
  prof: ['Les Profondeurs', 'Une faille s’est ouverte à l’ouest de la ferme. Des étages au hasard, de plus en plus durs, et un gardien devant chaque escalier.', 'dprof'],
  fosse: ['La Fosse', 'Une arène, au sud-est de la ferme. Des manches de plus en plus dures, un bonus à choisir en route, et tu n’y perds jamais rien.', 'fosy'],
};
export function panneaux4(u) {
  const { G, S, show, X, toast, close, VER, REG } = u; let on = 'av';
  const ou = (k) => G.ouA(k), pretC = () => ou('contrats') ? G.contrats().l.filter((q) => !q.f && G.faitC(q) >= CJ[q.r][q.i][1]).length : 0;
  const etat = () => { const s = S(), c = pretC(), part = ou('clans') ? CK.filter((k) => G.CL.part(k) || G.CL.etat()[k].m.some((q) => !q.f && G.CL.fait(k, q) >= CLAN[k].mis[q.i][1])).length : 0, a = ou('fosse') ? G.AR.etat() : null, fo = a ? PALA.filter(([n], i) => a.wb >= n && !a.got[i]).length : 0; return { c, part, fo, cad: s.jo && !s.jo.pris ? 1 : 0, tal: s.skp > 0 ? s.skp : 0 }; };
  const carte = (act, n, d, p = 0, verrou = '') => `<button class="mc ${p ? 'pret' : ''}" data-a="${act}" ${verrou ? 'disabled' : ''}><b>${n}</b><small>${verrou || d}</small></button>`, niv = (k) => ou(k) ? '' : `Au niveau ${PAS[k]}`;
  function menu() {
    const s = S(), e = etat(), ONG = [['av', 'Aventure', e.c + e.part + e.fo + e.cad], ['fe', 'Ferme', 0], ['pe', 'Personnage', e.tal], ['re', 'Réglages', 0]], sv = s.surv.length, P = {
      av: () => [carte('jour', 'Journal', 'Histoire, missions, boss, pages'), carte('cont', 'Contrats du jour', e.c ? `${e.c} à encaisser` : ou('contrats') ? `${G.contrats().l.filter((q) => q.f).length} sur ${G.contrats().l.length} remplis` : '', e.c, niv('contrats')), carte('clans', 'Clans', e.part ? 'Une récompense t’attend' : CK.map((k) => `${CLAN[k].n.replace(/^L(a|es) /, '')} ${ou('clans') ? Math.round(G.CL.rep(k)) : 0}`).join(', '), e.part, niv('clans')), carte('dprof', 'Les Profondeurs', `Record : étage ${s.don.best}`, 0, niv('prof')), carte('fosy', 'La Fosse', e.fo ? 'Un palier à prendre' : ou('fosse') ? `Record : ${G.AR.etat().best} manche${G.AR.etat().best > 1 ? 's' : ''}` : '', e.fo, niv('fosse')), carte('cauch', 'Cauchemars', s.cau?.max ? `Record : palier ${s.cau.max}` : 'Trois lieux par semaine', 0, s.lv < 22 && !s.adm.on ? 'Au niveau 22' : ''), carte('caves', 'Caveaux', `${Object.keys(s.rel || {}).length} relique${Object.keys(s.rel || {}).length > 1 ? 's' : ''} sur 4`, 0, s.lv < 10 && !s.adm.on ? 'Au niveau 10' : ''), carte('cado', 'Cadeau du jour', e.cad ? 'À prendre' : 'Reçu, à demain', e.cad), carte('sais', 'Saison', 'Récompenses du mois'), G.chap() || s.fin.ok || Object.keys(s.fin.r).length ? carte('chap', 'Dernier chapitre', s.fin.ok ? 'Terminé' : `${Object.keys(s.fin.r).length} relais sur 4`) : ''],
      fe: () => [carte('maferme', 'Ma ferme', `Charme ${G.FER.charme()}, animaux et décoration`), carte('surv', 'Survivants', `${sv} à la ferme`), carte('hord', 'Hordes', `${s.horde.n} repoussée${s.horde.n > 1 ? 's' : ''}`), carte('livre', 'Livre de cuisine', `${Object.keys(s.liv || {}).length} sur 16`)],
      pe: () => [carte('tal', 'Talents', e.tal ? `${e.tal} à choisir` : 'Un choix à chaque palier de niveau', e.tal), carte('collec', 'Collections', `${Object.keys(s.col || {}).length} sur 30`), carte('ten', 'Tenues', 'Apparence du personnage')],
      re: () => [carte('gfx', 'Graphismes', { 0: 'Automatiques', 1: 'Beaux', 2: 'Légers, plus fluides' }[s.gfx || 0]), carte('fluide', 'Fluidité', s.fps?.[0] ? `${s.fps[0].med} images par seconde` : 'Mesurer sur ton téléphone'), carte('camz', 'Caméra', ['Proche', 'Normale', 'Éloignée'][s.cam ?? 1]), carte('vit', 'Vitesse', ['Normale', 'Rapide', 'Très rapide'][s.vit]), carte('difi', 'Difficulté', DIF[s.dif][0]), carte('tp', 'Téléportation', s.tp === false ? 'Non' : 'Oui'), carte('clim', 'Climat', { auto: 'Selon la date', automne: 'Automne', hiver: 'Hiver' }[s.clim]), carte('son', 'Son', G.A.on ? 'Activé' : 'Coupé'), carte('aide', 'Aide', 'Les gestes et le clavier'), carte('adm', 'Admin', 'Avec le code'), carte('rz', 'Recommencer à zéro', 'Efface la partie')],
    };
    show('menu', `<header><h2 data-a="tit">Menu</h2><p>Version ${VER}</p>${X}</header><div class="tabs ong">${ONG.map(([k, n, p]) => `<button data-a="mong" data-i="${k}" aria-pressed="${k === on}">${n}${p ? `<em>${p}</em>` : ''}</button>`).join('')}</div><div class="col"><div class="mg">${P[on]().join('')}</div></div>`);
  }
  function aide() { show('aide', `<header><h2>Aide</h2><button data-a="menu">Retour</button>${X}</header><div class="col"><div class="aid"><p><b>Agir et Frapper.</b> Reste appuyé pour enchaîner.</p><p><b>Coup chargé.</b> Glisse le doigt vers le haut sur Frapper.</p><p><b>Esquive.</b> Juste avant d’être touché, le coup suivant fait deux fois plus mal.</p><p><b>Accroupi.</b> On te repère de moins loin, et le premier coup fait trois fois plus de dégâts.</p><p><b>Quitter une zone.</b> Marche jusqu’à sa limite.</p><p><b>Clavier.</b> Flèches ou ZQSD, Espace frappe, F maintenu charge, Maj esquive, E agit, C accroupi, R auto, I sac, P plans, B bâtir.</p></div></div>`); }
  function nouveau(k) { const [n, d, a] = NOUV[k]; show('nouv', `<div class="box"><p class="pt">Nouveau</p><h2>${n}</h2><p>${d}</p><div class="btns"><button data-a="x">Plus tard</button><button class="go" data-a="${a}">Voir</button></div></div>`); }
  function point() { const b = document.querySelector('#nav [data-a="menu"]'); if (!b) return; const e = etat(); b.classList.toggle('pret', e.c + e.part + e.fo + e.cad + e.tal > 0); }
  return { P: { menu, nouveau, point }, K: { mong: (d) => { on = d.i; menu(); }, aide, dprof: () => G.UI.profond(), fosy: () => u.K.yal({ i: 'a1' }) } };
}
