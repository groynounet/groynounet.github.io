// Petits outils d'interface.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function el(balise, props = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(props)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list' && k !== 'form') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...enfants.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e;
}
export const mmss = (t, d = 1) => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - 60 * m; return m + ':' + (s < 9.95 || (d === 0 && s < 10) ? '0' : '') + (d ? s.toFixed(d).replace('.', ',') : Math.floor(s)); };
export const duree = (s) => s < 60 ? Math.max(1, Math.round(s)) + ' s' : Math.floor(s / 60) + ' min ' + String(Math.round(s % 60)).padStart(2, '0');
export function dire(texte, erreur) { const p = el('p', { class: erreur ? 'erreur' : '', textContent: texte }); $('#messages').append(p); setTimeout(() => p.remove(), erreur ? 11000 : 5000); if (erreur) console.warn(texte); }
export function curseur(nom, { min, max, pas = 1, val, fmt = (v) => v, sur, fin, defaut = 0 }) {
  const o = el('output', { textContent: fmt(val) }), i = el('input', { type: 'range', min, max, step: pas, 'aria-label': nom, oninput: () => { o.textContent = fmt(+i.value); sur?.(+i.value); }, onchange: () => fin?.(+i.value), ondblclick: () => { i.value = defaut; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); }, title: 'Double-clic pour remettre à zéro' });
  i.value = val; return el('div', { class: 'curseur' }, el('span', { textContent: nom }), i, o);
}
export function boite(titre, contenu, actions = []) {
  const d = $('#boite'); if (d.open) d.close();
  d.replaceChildren(el('h2', { textContent: titre }), el('div', { class: 'pile' }, contenu), el('div', { class: 'pied' }, actions.map(([t, f, plein]) => el('button', { class: plein ? 'plein' : '', textContent: t, onclick: async () => { if (await f?.() !== false) d.close(); } }))));
  d.showModal(); return d;
}
export const choix = (nom, opts, val) => el('div', { class: 'choix' }, opts.map(([v, t, s]) => el('label', {}, el('input', { type: 'radio', name: nom, value: v, checked: v === val }), el('b', { textContent: t }), s ? el('small', { textContent: s }) : null)));
export const coche = (nom) => $(`input[name=${nom}]:checked`)?.value;
export const tache = {
  stop: null,
  debut(nom, stop) { $('#tache').hidden = false; $('#tache-nom').textContent = nom; $('#tache-detail').textContent = ''; $('#tache-p').removeAttribute('value'); this.stop = stop; $('#tache-stop').hidden = !stop; },
  etape(detail, p) { $('#tache-detail').textContent = detail; if (p === undefined) $('#tache-p').removeAttribute('value'); else $('#tache-p').value = p; },
  fin() { $('#tache').hidden = true; this.stop = null; },
};
