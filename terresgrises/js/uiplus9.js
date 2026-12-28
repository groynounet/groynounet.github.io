// Panneaux de la 6.6 : fluidité
import { ZO } from './data.js';
export function panneaux9(u) {
  const { G, S, show, X, close } = u;
  const note = (v) => v.med >= 55 && v.bas >= 40 ? 'Très fluide' : v.med >= 40 && v.bas >= 26 ? 'Correct' : v.med >= 28 ? 'Un peu lent' : 'Ça rame';
  function fluide() { const l = S().fps || []; show('fluide', `<header><h2>Fluidité</h2>${X}</header><div class="col"><p style="margin:0 0 9px">Va dans un endroit chargé, lance le test et joue trente secondes normalement. Fais ensuite une capture de cet écran : les chiffres disent quoi alléger.</p><div class="btns" style="justify-content:flex-start;margin-bottom:12px"><button class="go" data-a="fpt">Lancer le test ici</button><button data-a="fpc">Compteur à l’écran : ${S().cfps ? 'oui' : 'non'}</button></div><div class="pl">${l.map((v, i) => `<div class="pc ${i ? '' : 'niv'}"><div><b>${ZO[v.z]?.n || v.z} : ${note(v)}</b><p>${v.med} images par seconde, ${v.bas} dans les pires moments, ${v.long} saccade${v.long > 1 ? 's' : ''}<br>${v.app} appels, ${v.tri} k triangles, ${v.en} ennemis<br>${['Auto', 'Beaux', 'Légers'][v.gfx]}, niveau ${v.ql}, ${v.l} × ${v.h} × ${v.px}</p></div></div>`).join('')}</div></div>`); }
  return { P: { fluide }, K: { fluide, fpt: () => { close(); G.INT.test(); }, fpc: () => { S().cfps = S().cfps ? 0 : 1; G.INT.compteur(S().cfps); fluide(); } } };
}
