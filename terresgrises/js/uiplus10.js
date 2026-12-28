// Panneaux de la 6.9 : rencontres sur la route
import { IT } from './data.js';
import { portrait } from './gfx.js';
export function panneaux10(u) {
  const { G, show, ico, close } = u, im = {}; const visage = (q) => { if (!q.look) return ''; const k = q.t; im[k] ||= portrait({ a: { ...q.look, buste: 1 } }).a; return `<img src="${im[k]}" alt="">`; };
  const cout = (c) => c ? Object.entries(c).map(([k, n]) => `<span class="${G.count(k) >= n || G.gratis() ? '' : 'non'}"><img src="${ico[k]}" alt="">${G.count(k)}/${n}</span>`).join('') : '';
  /** premier regard, depuis la route */
  function rencA() { const q = G.ROU.E.q; show('rencA', `<div class="dial scn">${visage(q)}<div><h2>${q.t}</h2><p>${q.d}</p><div class="btns"><button class="go" data-a="rcv">S’arrêter</button>${/Un péage|frères|prime/.test(q.t) ? '<button data-a="rcd">Faire demi-tour</button>' : '<button data-a="rcp">Passer son chemin</button>'}</div></div></div>`); }
  function renc() { const E = G.ROU.E, q = E.q; show('renc', `<div class="dial">${visage(q)}<div><h2>${q.qui || q.t}</h2><p>${E.note || q.dit}</p><div class="chx">${q.ch.map(([t, n, c], i) => `<button data-a="rcc" data-i="${i}" ${c && !G.has(c) ? 'disabled' : ''}><b>${t}</b><small>${n}</small>${c ? `<i>${cout(c)}</i>` : ''}</button>`).join('')}<button data-a="x"><b>${E.tours ? 'S’arrêter là' : 'Réfléchir encore'}</b></button></div></div></div>`); }
  function rencF(t, g, q) { show('rencF', `<div class="dial">${visage(q)}<div><h2>${q.t}</h2><p>${t}</p>${g.length ? `<div class="gn">${g.map((o) => `<span><img src="${ico[o.id]}" alt="">${IT[o.id].n} × ${o.n}</span>`).join('')}</div>` : ''}<div class="btns"><button class="go" data-a="rcp">Reprendre la route</button><button data-a="x">Rester un peu</button></div></div></div>`); }
  return { P: { rencA, renc, rencF }, K: { rcv: () => close(), rcp: () => { const c = G.ROU.cur; close(); G.repart(c?.dest || 'base'); }, rcd: () => { const c = G.ROU.cur; close(); G.repart(c?.de || 'base'); }, rcc: (d) => G.ROU.choisis(+d.i) } };
}
