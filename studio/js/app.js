import { $, $$, el, mmss, duree, dire, curseur, boite, choix, coche, tache } from './ui.js';
import * as M from './projet.js';
import { TYPES, FX0, uid, nouvellePiste, nouveauClip, finClip, finProjet, mesure } from './projet.js';
import { Lecteur, rendre, finir, audible, couleur, SR } from './audio.js';
import * as A from './analyse.js';
import * as B from './banque.js';
import * as stock from './stock.js';
import * as X from './export.js';
import * as IA from './ia.js';
import { enLignes, calerTexte, partComprise, recalerSurVoix } from './paroles.js';
import { Toile, H } from './toile.js';

const sons = new Map(), derives = new Map();   // id → AudioBuffer ; « id|vitesse|demi-tons » → AudioBuffer
const etat = { P: null, ligne: null, volet: 'piste', original: false };
const passe = [], futur = [];
const cleDerive = (src, type, P = etat.P) => { const s = type === 'batterie' ? 0 : P.semis; return P.vitesse === 1 && !s ? null : `${src}|${P.vitesse}|${s}|${type === 'voix' ? 1 : 0}`; };
const son = (src, type) => { const k = cleDerive(src, type); return k ? derives.get(k) : sons.get(src); };
const lecteur = new Lecteur(son);
lecteur.surFin = () => { $('#lecture').textContent = 'Lecture'; toile.dessiner(); };

const S = {
  get P() { return etat.P; }, get ligne() { return etat.ligne; }, get enBoucle() { return !!lecteur.boucle; },
  temps: () => lecteur.temps(), aller: (t) => { lecteur.aller(t); afficherTemps(); toile.dessiner(); }, brut: (id) => sons.get(id), longueur: (id) => sons.get(id)?.duration || 0,
  choisirPiste(id, clip) { const c = toile.piste !== id; toile.piste = id; toile.clip = clip || null; if (c) { tetes(); if (etat.volet === 'piste') volet(); } toile.dessiner(); },
  choisirLigne(id, voir) { etat.ligne = id; const l = etat.P.paroles.find((x) => x.id === id); if (l && !lecteur.joue) S.aller(Math.max(0, l.t0 - 0.05)); if (voir) ouvrirVolet('paroles'); else volet(); toile.dessiner(); $('.vers.choisi')?.scrollIntoView({ block: 'nearest' }); },
  surSelection() { const s = toile.sel; const op = $('#ou-poser'); if (op) op.textContent = s ? 'Le son remplira le passage sélectionné.' : 'Le son se pose au curseur. Tu peux aussi le glisser sur la frise.'; $('#info-selection').textContent = s ? `${mmss(s[0])} à ${mmss(s[1])} · ${((s[1] - s[0]) / mesure(etat.P)).toFixed(1).replace('.0', '').replace('.', ',')} mesures` : ''; if (lecteur.boucle) { lecteur.boucle = s ? [...s] : null; $('#boucler').setAttribute('aria-pressed', !!s); lecteur.relancer(etat.P); } },
  photo: () => JSON.stringify(etat.P),
  valider(avant, nom) { passe.push({ p: avant, nom }); if (passe.length > 120) passe.shift(); futur.length = 0; apres(); },
};
const toile = new Toile(S);

/* ---------- Modifications, annulation, sauvegarde ---------- */
function modifier(nom, f) { const avant = S.photo(); const r = f(etat.P); S.valider(avant, nom); return r; }
function apres(relance = true) { $('#annuler').disabled = !passe.length; $('#refaire').disabled = !futur.length; $('#annuler').title = passe.length ? `Annuler : ${passe.at(-1).nom} (Ctrl+Z)` : 'Rien à annuler'; if (!etat.P.pistes.some((t) => t.id === toile.piste)) toile.piste = etat.P.pistes[0]?.id || null; tetes(); volet(); toile.etendre(); toile.dessiner(); if (relance) relancer(); sauver(); }
async function voyager(de, vers) { const e = de.pop(); if (!e) return; vers.push({ p: S.photo(), nom: e.nom }); etat.P = JSON.parse(e.p); await assurer(); apres(); $('#titre').value = etat.P.nom; }
let minuteurSauve; function sauver() { clearTimeout(minuteurSauve); minuteurSauve = setTimeout(sauverMaintenant, 500); }
async function sauverMaintenant() { if (!etat.P) return; etat.P.modifie = Date.now(); try { await stock.ecrire('projets', JSON.parse(S.photo())); } catch (e) { dire('La sauvegarde a échoué : ' + e.message, true); } }
async function ajouterSon(buf) { const id = uid(); sons.set(id, buf); try { await stock.ecrire('sons', { id, projet: etat.P.id, ...stock.coder(buf) }); } catch (e) { dire('Ce son n’a pas pu être enregistré sur le disque (espace insuffisant ?). Exporte ton travail avant de fermer.', true); } return id; }
const jouable = () => etat.original && etat.P.original ? { ...etat.P, vitesse: 1, semis: 0, pistes: [{ ...nouvellePiste('mix'), clips: [nouveauClip(etat.P.original, 0, 0, sons.get(etat.P.original).duration)] }] } : etat.P;
const relancer = () => lecteur.relancer(jouable());

/* ---------- Tempo et hauteur : sons dérivés calculés à la demande ---------- */
async function assurer(P = etat.P) {
  const besoin = new Map(); for (const t of P.pistes) for (const c of t.clips) { const k = cleDerive(c.src, t.type, P); if (k && !derives.has(k)) besoin.set(k, [c.src, t.type]); }
  const garde = new Set(P.pistes.flatMap((t) => t.clips.map((c) => cleDerive(c.src, t.type, P)))); for (const k of derives.keys()) if (!garde.has(k)) derives.delete(k);
  if (!besoin.size) return; const { etirer } = await import('./etirer.js'); let i = 0; tache.debut('Nouveau tempo et nouvelle hauteur');
  try { for (const [k, [src, type]] of besoin) { tache.etape(`${++i} sur ${besoin.size}`, (i - 1) / besoin.size); if (sons.get(src)) derives.set(k, await etirer(sons.get(src), P.vitesse, type === 'batterie' ? 0 : P.semis, type === 'voix')); } } finally { tache.fin(); }
}

/* ---------- Séparation et transcription ---------- */
const etapes = { telechargement: (d) => [`Téléchargement de l’IA, une seule fois : ${Math.round(d.recu / 1e6)} sur ${Math.round(d.total / 1e6)} Mo`, d.recu / d.total], chargement: () => ['Préparation'], separation: (d) => [(d.appareil === 'wasm' ? 'Sur le processeur (plus lent) ' : '') + (d.reste ? `encore ${duree(d.reste)}` : ''), d.p], transcription: (d) => ['Écoute de la voix', d.p] };
let ouvrierSep, ouvrierMots;
const sansCarte = new Set();
// preparer() refabrique le message à chaque essai : si la carte graphique échoue, on repart sur le processeur dans un module neuf.
async function demander(qui, url, preparer, nom) {
  const essai = () => { const [msg, transfert] = preparer(); return unEssai(qui, url, sansCarte.has(qui) ? { ...msg, forcer: 'wasm' } : msg, transfert, nom); };
  try { return await essai(); } catch (e) { if (!e.gpu) throw e; console.warn('Carte graphique en échec :', e); sansCarte.add(qui); dire('La carte graphique n’a pas pu faire ce calcul. Je continue sur le processeur, plus lentement.'); return essai(); }
}
function unEssai(qui, url, msg, transfert, nom) {
  return new Promise((ok, ko) => {
    const w = qui === 'sep' ? (ouvrierSep ??= new Worker(url, { type: 'module' })) : (ouvrierMots ??= new Worker(url, { type: 'module' })), id = uid();
    const clore = () => { w.onmessage = w.onerror = null; tache.fin(); }, jeter = () => { w.terminate(); if (qui === 'sep') ouvrierSep = null; else ouvrierMots = null; };
    tache.debut(nom, () => { clore(); jeter(); ko(new DOMException('Arrêté', 'AbortError')); });
    w.onmessage = ({ data: d }) => { if (d.type === 'etape') { const [t, p] = etapes[d.nom](d); tache.etape(t, p); } else if (d.id === id) { clore(); if (d.type === 'fini') ok(d); else { jeter(); ko(Object.assign(new Error(d.message), { gpu: d.gpu })); } } };
    w.onerror = (e) => { clore(); jeter(); ko(new Error(e.message || 'Le module n’a pas pu se charger. Vérifie ta connexion.')); };
    w.postMessage({ id, ...msg, forcer: msg.forcer || new URLSearchParams(location.search).get('calcul') || undefined }, transfert);
  });
}
const stereo = (b) => [b.getChannelData(0).slice(), (b.numberOfChannels > 1 ? b.getChannelData(1) : b.getChannelData(0)).slice()];
const enSon = (L, R) => { const b = new AudioBuffer({ numberOfChannels: 2, length: L.length, sampleRate: SR }); b.copyToChannel(L, 0); b.copyToChannel(R, 1); return b; };
async function separer(buf, modele, garder, nom = 'Séparation des pistes') { const r = await demander('sep', new URL('./separation.worker.js', import.meta.url), () => { const [L, R] = stereo(buf); return [{ modele, L, R, garder }, [L.buffer, R.buffer]]; }, nom); return r.pistes.map((p) => ({ type: p.nom, buf: enSon(p.L, p.R) })); }
const decoder = async (f) => { const o = new OfflineAudioContext(2, 1, SR); try { return await o.decodeAudioData(await (f instanceof ArrayBuffer ? f : f.arrayBuffer())); } catch { throw new Error(`« ${f.name || 'Ce fichier'} » n’est pas un son lisible.`); } };
const proteger = (f) => async (...a) => { try { return await f(...a); } catch (e) { if (e.name !== 'AbortError') dire(e.message || String(e), true); else dire('Opération arrêtée.'); } };

/* ---------- Création et ouverture d'un projet ---------- */
const deviner = (n) => { n = n.toLowerCase(); for (const [r, t] of [[/backing|choeur|chœur/, 'voix'], [/vocal|voix|voice|lead v/, 'voix'], [/drum|batterie|percu/, 'batterie'], [/bass/, 'basse'], [/guitar|guitare/, 'guitare'], [/piano|keys|keyboard/, 'piano'], [/synth|other|instru|string|fx|brass/, 'instruments']]) if (r.test(n)) return t; return null; };
const importer = proteger(async (fichiers) => {
  fichiers = [...fichiers].filter((f) => f.type.startsWith('audio') || /\.(mp3|wav|m4a|flac|ogg|aac|opus)$/i.test(f.name)); if (!fichiers.length) return dire('Choisis un fichier audio (MP3, WAV, M4A, FLAC ou OGG).', true);
  tache.debut('Lecture du morceau'); let bufs; try { bufs = []; for (const f of fichiers) bufs.push(await decoder(f)); } finally { tache.fin(); }
  passe.length = futur.length = 0; const nom = fichiers[0].name.replace(/\.[^.]+$/, '');
  etat.P = { id: uid(), nom: fichiers.length > 1 ? nom.replace(/[\s_-]*\(?(vocals?|drums?|bass|guitar|synth|other|keyboard|piano|fx|backing.*)\)?$/i, '') || nom : nom, cree: Date.now(), bpm: 120, decalage: 0, ton: null, accords: [], vitesse: 1, semis: 0, pistes: [], paroles: [], original: null };
  tache.debut('Écoute du tempo et de la tonalité'); await new Promise((r) => setTimeout(r, 30));
  let mix = bufs[0]; if (bufs.length > 1) { const n = Math.max(...bufs.map((b) => b.length)), L = new Float32Array(n), R = new Float32Array(n); for (const b of bufs) { const [l, r] = stereo(b); for (let i = 0; i < l.length; i++) { L[i] += l[i]; R[i] += r[i]; } } mix = enSon(L, R); }
  try { analyser(mix); } finally { tache.fin(); }
  etat.P.original = await ajouterSon(mix);
  if (bufs.length === 1) { const t = nouvellePiste('mix'); t.clips.push(nouveauClip(etat.P.original, 0, 0, mix.duration)); etat.P.pistes.push(t); }
  else for (const [i, b] of bufs.entries()) { const n = fichiers[i].name.replace(/\.[^.]+$/, ''), type = deviner(n), t = nouvellePiste(type || 'ajout', type && !etat.P.pistes.some((p) => p.type === type) ? undefined : n); t.clips.push(nouveauClip(await ajouterSon(b), 0, 0, b.duration)); etat.P.pistes.push(t); }
  await sauverMaintenant(); montrerStudio(); if (bufs.length === 1) dialogueSeparation();
});
function analyser(b) { const x = A.mono(b), t = A.tempo(x, b.sampleRate); etat.P.bpm = t.bpm; etat.P.decalage = t.decalage; const h = A.harmonie(x, b.sampleRate, t.bpm, t.decalage); etat.P.ton = h.ton; etat.P.accords = h.accords; }
function montrerStudio() { $('#accueil').hidden = true; $('#studio').hidden = false; $('#titre').value = etat.P.nom; document.title = etat.P.nom + ' – Studio ResoniX'; lecteur.boucle = null; lecteur.pos = 0; etat.ligne = null; etat.original = false; $('#ab').setAttribute('aria-pressed', false); $('#ab').hidden = !etat.P.original; if (etat.P.vierge) etat.volet = 'instruments'; toile.sel = null; toile.piste = etat.P.pistes[0]?.id; S.surSelection(); toile.tailler(); toile.toutVoir(); apres(false); afficherTemps(); }
const ouvrir = proteger(async (id) => { tache.debut('Ouverture du projet'); try { const p = await stock.lire('projets', id), l = await stock.duProjet('sons', id); sons.clear(); derives.clear(); for (const s of l) sons.set(s.id, stock.decoder(s)); etat.P = p; passe.length = futur.length = 0; } finally { tache.fin(); } await assurer(); montrerStudio(); });
async function accueil() { arreterEcoute(); if (etat.P) { lecteur.arreter(); $('#lecture').textContent = 'Lecture'; clearTimeout(minuteurSauve); await sauverMaintenant(); await menage(); etat.P = null; sons.clear(); derives.clear(); } document.title = 'Studio ResoniX'; $('#studio').hidden = true; $('#accueil').hidden = false; const l = (await stock.tout('projets')).sort((a, b) => (b.modifie || 0) - (a.modifie || 0)); $('#mes-projets').hidden = !l.length;
  $('#liste-projets').replaceChildren(...l.map((p) => el('li', {}, el('button', { class: 'ouvrir', textContent: p.nom, onclick: () => ouvrir(p.id) }), el('span', { textContent: new Date(p.modifie || p.cree).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' · ' + mmss(finProjet(p), 0) }), el('button', { class: 'discret danger', textContent: 'Supprimer', onclick: () => boite('Supprimer ce projet ?', el('p', { textContent: `« ${p.nom} », ses pistes et ses versions seront effacés de cet ordinateur. Les fichiers que tu as exportés restent intacts.` }), [['Garder'], ['Supprimer le projet', async () => { await stock.effacerProjet(p.id); accueil(); }]]) })))); }
// Les sons qui ne servent plus ni au projet ni à une version sont effacés à la fermeture
async function menage() { purgerRecettes(); await sauverMaintenant(); const v = await stock.duProjet('versions', etat.P.id), txt = S.photo() + v.map((x) => x.donnees).join(''); for (const id of sons.keys()) if (!txt.includes(id)) await stock.effacer('sons', id); }

const ua = navigator.userAgent, TEL = /iPhone|iPod|Android.*Mobile/.test(ua), TABLETTE = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
function dialogueSeparation() {
  if (TEL) return boite('À faire sur le PC', [el('p', { textContent: 'Les 6 pistes demandent la carte graphique du PC. Un téléphone n’a pas assez de mémoire pour ce calcul.' }), el('p', { textContent: 'Sur le PC, ouvre cette même adresse dans Chrome ou Edge et dépose le morceau. Les projets restent sur l’appareil où ils sont créés : celui-ci n’y apparaîtra pas.' }), el('p', { class: 'note', textContent: 'Tu peux tenter 4 pistes ici (181 Mo à télécharger). C’est lent, il faut garder l’écran allumé, et le téléphone peut couper le calcul.' })], [['Fermer'], ['Tenter 4 pistes ici', () => { setTimeout(() => lancerSeparation('quatre')); }]]);
  const gpu = !!navigator.gpu;
  boite('Séparer les pistes', [el('p', { textContent: 'Le morceau va être découpé en pistes réglables une par une.' }), choix('mod', [['six', 'Détaillé : 6 pistes', 'Voix, batterie, basse, guitare, piano, autres instruments. Le plus net, demande une bonne carte graphique. 353 Mo la première fois.'], ['quatre', 'Rapide : 4 pistes', 'Voix, batterie, basse, instruments. 181 Mo la première fois.']], gpu && !TABLETTE ? 'six' : 'quatre'), TABLETTE ? el('p', { class: 'note', textContent: 'Sur une tablette, commence par 4 pistes : les 6 pistes peuvent dépasser sa mémoire. Le PC reste le plus sûr.' }) : gpu ? null : el('p', { class: 'note', textContent: 'Ce navigateur n’utilise pas la carte graphique : ce sera lent. Chrome ou Edge à jour sur le PC iront bien plus vite.' })],
    [['Plus tard'], ['Séparer', () => { const m = coche('mod'); setTimeout(() => lancerSeparation(m)); }, true]]);
}
// Si l'appareil tue la page en plein calcul, ce témoin permet de l'expliquer à la réouverture.
const temoin = { poser(v) { try { v ? localStorage.setItem('studio-separation', v) : localStorage.removeItem('studio-separation'); } catch {} }, lire() { try { return localStorage.getItem('studio-separation'); } catch { return null; } } };
async function separerSuivi(buf, modele) {
  temoin.poser(etat.P.nom); await sauverMaintenant();
  try { return await separer(buf, modele); }
  catch (e) { if (e.name !== 'AbortError') { boite('La séparation n’a pas abouti', [el('p', { textContent: 'Le morceau est toujours là, en une seule piste.' }), el('p', { class: 'note', textContent: 'Détail : ' + (e.message || e) })], [['Fermer'], ['Réessayer…', () => { setTimeout(dialogueSeparation); }, true]]); e = new DOMException('', 'AbortError'); } throw e; }
  finally { temoin.poser(null); }
}
function signalerInterruption() { const n = temoin.lire(); if (!n) return; temoin.poser(null); boite('La séparation a été interrompue', [el('p', { textContent: `L’appareil a coupé le calcul de « ${n} », sans doute par manque de mémoire. Ton projet est conservé, en une seule piste.` }), el('p', { textContent: TEL || TABLETTE ? 'Fais la séparation sur le PC, dans Chrome ou Edge.' : 'Ferme les jeux et les autres onglets, puis réessaie, ou choisis 4 pistes.' })], [['Compris', null, true]]); }
const ORDRE = ['voix', 'batterie', 'basse', 'guitare', 'piano', 'instruments'];
const lancerSeparation = proteger(async (modele, pisteId) => {
  const t = etat.P.pistes.find((p) => p.id === pisteId) || etat.P.pistes.find((p) => p.type === 'mix') || etat.P.pistes[0], src = t.clips[0]?.src; if (!src) return;
  const r = (await separerSuivi(sons.get(src), modele)).sort((a, b) => ORDRE.indexOf(a.type) - ORDRE.indexOf(b.type)), ids = [];
  for (const p of r) { let m = 0; const x = p.buf.getChannelData(0); for (let i = 0; i < x.length; i += 7) m = Math.max(m, Math.abs(x[i])); ids.push(m > 0.012 ? await ajouterSon(p.buf) : null); }
  const absent = r.filter((_, i) => !ids[i]).map((p) => TYPES[p.type].nom.toLowerCase());
  modifier('Séparation', (P) => { const i = P.pistes.findIndex((p) => p.id === t.id), n = r.map((p, k) => ids[k] && { ...nouvellePiste(p.type), clips: t.clips.map((c) => ({ ...c, id: uid(), src: c.src === src ? ids[k] : c.src })) }).filter(Boolean); P.pistes.splice(i, 1, ...n); toile.piste = n[0].id; });
  dire('Pistes séparées.' + (absent.length ? ` Rien à garder pour : ${absent.join(', ')}.` : ''));
});

/* ---------- Têtes de piste ---------- */
const db = (v) => v <= -40 ? 'muet' : (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' dB';
function tetes() {
  $('#liste-tetes').replaceChildren(...etat.P.pistes.map((t) => {
    const o = el('span', { class: 'db', textContent: db(t.vol) }); let avant;
    return el('div', { class: `tete${t.id === toile.piste ? ' choisie' : ''}${audible(etat.P, t) ? '' : ' sourde'}`, style: `--c:${couleur(t)}`, onclick: (e) => { if (!e.target.closest('button,input')) S.choisirPiste(t.id); } },
      el('div', { class: 'ligne' }, el('span', { class: 'nom', textContent: t.nom }), o),
      el('input', { type: 'range', min: -40, max: 12, step: 0.5, 'aria-label': 'Volume ' + t.nom, value: t.vol, oninput: (e) => { avant ??= S.photo(); t.vol = +e.target.value <= -40 ? -90 : +e.target.value; o.textContent = db(t.vol); lecteur.niveaux(jouable()); }, onchange: () => { if (avant) { const a = avant; avant = null; passe.push({ p: a, nom: 'Volume' }); futur.length = 0; apres(false); } }, ondblclick: () => { modifier('Volume', () => { t.vol = 0; }); } }),
      el('div', { class: 'ligne' }, el('button', { textContent: 'Muet', 'aria-pressed': String(t.muet), onclick: () => basculer(t.id, 'muet') }), el('button', { textContent: 'Solo', 'aria-pressed': String(t.solo), onclick: () => basculer(t.id, 'solo') })));
  }));
}
function basculer(id, c) { const avant = S.photo(), t = etat.P.pistes.find((p) => p.id === id); t[c] = !t[c]; passe.push({ p: avant, nom: c === 'muet' ? 'Muet' : 'Solo' }); futur.length = 0; apres(false); lecteur.niveaux(jouable()); }

/* ---------- Volets ---------- */
function ouvrirVolet(v) { etat.volet = v; volet(); }
function volet() { if (!etat.P) return; $$('.onglets button').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === etat.volet)); const c = $('#contenu'), y = c.scrollTop, n = c.dataset.v; c.replaceChildren(...volets[etat.volet]().filter(Boolean)); c.dataset.v = etat.volet; c.scrollTop = n === etat.volet ? y : 0; }
const section = (titre, ...e) => el('section', {}, titre ? el('h3', { textContent: titre }) : null, ...e);
const bouton = (t, f, plus = {}) => el('button', { textContent: t, onclick: f, ...plus });
const AMBIANCES = { 'Au naturel': {}, 'Voix de radio': { coupe: 62, medium: 5, aigu: -6, comp: 70 }, 'Grand écho': { echo: 60, reverb: 25, comp: 30 }, 'Cathédrale': { reverb: 75, aigu: -2 }, 'Voix doublée': { double: 75, comp: 35, reverb: 12 }, 'Robot': { robot: 100, reverb: 14, echo: 16 } };
const volets = {
  piste() {
    const t = etat.P.pistes.find((p) => p.id === toile.piste); if (!t) return [el('p', { class: 'note', textContent: 'Choisis une piste à gauche.' })];
    const c = t.clips.find((x) => x.id === toile.clip); let avant = null;
    const regler = (cle, v) => { avant ??= S.photo(); t.fx[cle] = v; }, finReg = () => { if (avant) { const a = avant; avant = null; S.valider(a, 'Réglage de ' + t.nom); } };
    const fx = (nom, cle, min = 0, max = 100, u = ' %') => curseur(nom, { min, max, pas: min < 0 ? 0.5 : 1, val: t.fx[cle], fmt: (v) => (min < 0 && v > 0 ? '+' : '') + String(v).replace('.', ',') + u, sur: (v) => regler(cle, v), fin: finReg });
    return [
      t.type === 'mix' ? section('Morceau non séparé', el('p', { class: 'note', textContent: 'Tout est encore sur une seule piste.' }), bouton('Séparer les pistes…', dialogueSeparation, { class: 'plein' })) : null,
      section('', el('input', { type: 'text', value: t.nom, 'aria-label': 'Nom de la piste', onchange: (e) => modifier('Nom', () => { t.nom = e.target.value.trim() || t.nom; }) }),
        curseur('Gauche / droite', { min: -1, max: 1, pas: 0.05, val: t.pan, fmt: (v) => Math.abs(v) < 0.03 ? 'centre' : (v < 0 ? 'G ' : 'D ') + Math.round(Math.abs(v) * 100), sur: (v) => { avant ??= S.photo(); t.pan = v; lecteur.niveaux(jouable()); }, fin: () => { if (avant) { passe.push({ p: avant, nom: 'Panoramique' }); avant = null; futur.length = 0; apres(false); } } })),
      section('Ambiance', el('div', { class: 'rangee' }, Object.entries(AMBIANCES).map(([n, f]) => bouton(n, () => modifier(n, () => { t.fx = { ...FX0, ...f }; }), { 'aria-pressed': String(JSON.stringify({ ...FX0, ...f }) === JSON.stringify(t.fx)) })))),
      section('Effets', fx('Écho', 'echo'), fx('Réverbération', 'reverb'), fx('Doublage', 'double'), fx('Robot', 'robot'), fx('Compression', 'comp')),
      section('Couleur du son', fx('Graves', 'grave', -18, 12, ' dB'), fx('Médiums', 'medium', -18, 12, ' dB'), fx('Aigus', 'aigu', -18, 12, ' dB'), fx('Coupe-bas', 'coupe')),
      c ? section('Clip choisi', curseur('Niveau', { min: -24, max: 12, pas: 0.5, val: c.gain, fmt: db, sur: (v) => { avant ??= S.photo(); c.gain = v; toile.dessiner(); }, fin: finReg }), curseur('Fondu d’entrée', { min: 0, max: Math.min(12, c.duree / 2), pas: 0.05, val: c.fi, fmt: (v) => v.toFixed(1).replace('.', ',') + ' s', sur: (v) => { avant ??= S.photo(); c.fi = v; toile.dessiner(); }, fin: finReg }), curseur('Fondu de sortie', { min: 0, max: Math.min(12, c.duree / 2), pas: 0.05, val: c.fo, fmt: (v) => v.toFixed(1).replace('.', ',') + ' s', sur: (v) => { avant ??= S.photo(); c.fo = v; toile.dessiner(); }, fin: finReg }), t.sample ? null : bouton('Caler ce son sur le tempo du morceau', () => calerAuTempo(t.id, c.id))) : null,
      t.clips.length ? section('Réutiliser', bouton(toile.sel ? 'Garder la sélection dans « Mes sons »…' : c ? 'Garder ce clip dans « Mes sons »…' : 'Garder cette piste dans « Mes sons »…', () => garderSon(t, c)), el('p', { class: 'note', textContent: 'Pratique pour reprendre ailleurs un bout de voix ou de batterie.' })) : null,
      section('Cette piste', el('div', { class: 'rangee' }, bouton('Monter', () => bouger(t.id, -1)), bouton('Descendre', () => bouger(t.id, 1)), bouton('Copier la piste', () => modifier('Copie de piste', (P) => { const q = JSON.parse(JSON.stringify(t)); q.id = uid(); q.nom += ' (copie)'; q.clips.forEach((x) => { x.id = uid(); }); P.pistes.splice(P.pistes.indexOf(t) + 1, 0, q); })), bouton('Supprimer', () => modifier('Suppression de ' + t.nom, (P) => { P.pistes = P.pistes.filter((p) => p !== t); }), { class: 'danger' })), !t.sample && (t.type === 'instruments' || t.type === 'ajout') ? bouton('Séparer cette piste…', () => lancerSeparation(TEL || TABLETTE ? 'quatre' : 'six', t.id)) : null),
    ];
  },
  paroles() {
    const P = etat.P, l = P.paroles;
    if (!l.length) return [section('Paroles', el('p', { textContent: 'Le studio écoute la voix, écrit les paroles et les cale au mot près. Tu pourras ensuite changer une phrase.' }), el('label', { class: 'champ' }, 'Langue du chant', langues()), bouton('Écrire les paroles', () => transcrire(), { class: 'plein' })), section('Tu as déjà le texte ?', el('p', { class: 'note', textContent: 'Colle les paroles de Suno : le calage sera le même, mais le texte sera exact.' }), el('textarea', { id: 'texte-suno', rows: 8, 'aria-label': 'Paroles de Suno' }), bouton('Caler ce texte', () => transcrire($('#texte-suno').value)))];
    const reste = aChanter(), n = reste.length;
    return [n ? el('section', { class: 'rappel' }, el('b', { textContent: n > 1 ? `${n} phrases réécrites, pas encore chantées` : '1 phrase réécrite, pas encore chantée' }), el('p', { class: 'note', textContent: 'La voix est toujours celle d’origine. Une seule version Suno suffit pour toutes tes phrases.' }), bouton('Faire chanter par Suno…', () => exigerVoix() && dialogueSuno(), { class: 'plein' })) : null,
      section('', el('p', { class: 'note', textContent: 'Touche une phrase pour la changer.' }), el('div', { class: 'liste' }, l.flatMap((v) => { const r = v.nouveau && v.nouveau !== v.texte; return [el('button', { class: `vers${v.id === etat.ligne ? ' choisi' : ''}${r ? ' change' : ''}`, 'data-id': v.id, onclick: () => S.choisirLigne(v.id === etat.ligne ? null : v.id) }, el('time', { textContent: mmss(v.t0 / P.vitesse, 0) }), el('span', {}, v.nouveau || v.texte, r ? el('small', { class: 'etiquette' + (v.active ? ' ok' : ''), textContent: v.active ? 'chantée' : 'à faire chanter' }) : null)), v.id === etat.ligne ? edition(v) : null]; }))),
      section('', el('div', { class: 'rangee' }, bouton('Copier toutes les paroles', () => { navigator.clipboard.writeText(texteComplet()); dire('Paroles copiées.'); }), bouton('Recommencer…', () => boite('Refaire les paroles ?', el('p', { textContent: 'Les phrases et leurs prises seront oubliées. Le son de la voix ne change pas, et tu peux annuler.' }), [['Garder'], ['Refaire', () => { modifier('Paroles effacées', (p) => { p.paroles = []; }); }]])))) ];
  },
  instruments() {
    const P = etat.P, v = vueSons, q = el('input', { type: 'text', placeholder: 'Chercher : piano, pluie, claire…', 'aria-label': 'Chercher un son', value: v.q, oninput: () => { v.q = q.value; remplirSons(); } });
    const puce = (id, nom) => bouton(nom, () => { v.theme = id; v.q = ''; volet(); }, { class: 'puce', 'aria-pressed': String(v.theme === id) });
    const sel = el('select', { 'aria-label': 'Longueur posée', onchange: () => { v.duree = sel.value; } }, [['auto', 'Une boucle'], ['4', '4 mesures'], ['8', '8 mesures'], ['16', '16 mesures'], ['tout', 'Jusqu’à la fin du morceau']].map(([x, n]) => el('option', { value: x, textContent: n, selected: v.duree === x })));
    setTimeout(remplirSons);
    return [
      section('', q, el('div', { class: 'puces' }, puce('favoris', 'Favoris'), puce('moi', 'Mes sons'), B.THEMES.map(([id, n]) => puce(id, n))), el('label', { class: 'curseur', style: 'grid-template-columns:auto 1fr' }, el('span', { textContent: 'Longueur posée' }), sel), el('p', { class: 'note', id: 'ou-poser' }), el('div', { class: 'liste', id: 'liste-sons' })),
      section('Tes propres sons', el('div', { class: 'rangee' }, bouton('Ranger des sons…', () => choisirFichiers(rangerSons)), bouton(enr ? 'Arrêter l’enregistrement' : 'Enregistrer au micro', () => enr ? enr.stop() : enregistrer(), enr ? { 'aria-pressed': 'true' } : {}), bouton('Poser un fichier…', () => choisirFichiers(ajouterFichiers))), el('p', { class: 'note', textContent: 'Les sons rangés restent disponibles dans tous tes projets. Au micro, mets un casque.' })),
      section('Instrument joué par l’IA', etatMoteur(), el('p', { class: 'note', textContent: 'Une IA écoute le passage sélectionné et joue une piste en plus.' }), el('label', { class: 'champ' }, 'Instrument', el('select', { id: 'ia-inst' }, IA.INSTRUMENTS.map(([x, n]) => el('option', { value: x, textContent: n })))), el('label', { class: 'champ' }, 'Style (en anglais de préférence)', el('input', { type: 'text', id: 'ia-style', placeholder: 'warm analog synth lead, 80s, dark' })), bouton('Jouer cette piste', () => IA.etat.vu ? instrumentIA() : dialogueMoteur())),
    ];
  },
  morceau() {
    const P = etat.P, voix = P.pistes.find((t) => t.type === 'voix'), bpm = el('input', { type: 'number', min: 40, max: 240, step: 0.1, value: +(P.bpm * P.vitesse).toFixed(1) }), dem = el('input', { type: 'number', min: -12, max: 12, step: 1, value: P.semis });
    const intro = voix && debutVoix(), cible = el('input', { type: 'number', min: 5, max: 90, value: 22 });
    const ton = P.ton && { ...P.ton, tonique: (P.ton.tonique + P.semis + 120) % 12 };
    if (P.vierge) return [reglagesVierge(), section('Niveau sonore', el('p', { class: 'note', id: 'niveau', textContent: 'La finition pour le streaming se règle dans Exporter.' }))];
    return [
      section('Tempo et tonalité', el('p', { textContent: `${String(+(P.bpm * P.vitesse).toFixed(1)).replace('.', ',')} battements par minute, ${A.nomTon(ton)}.` }), el('div', { class: 'deux' }, el('label', { class: 'champ' }, 'Tempo voulu', bpm), el('label', { class: 'champ' }, 'Hauteur (demi-tons)', dem)), el('div', { class: 'rangee' }, bouton('Appliquer', () => { const v = +bpm.value / P.bpm, s = Math.round(+dem.value); if (!(v > 0.5 && v < 2)) return dire('Choisis un tempo entre la moitié et le double de l’original.', true); if (s < -12 || s > 12) return dire('La hauteur va de −12 à +12 demi-tons.', true); changerTempo(Math.abs(v - 1) < 0.0006 ? 1 : v, s); }, { class: 'plein' }), P.vitesse !== 1 || P.semis ? bouton('Revenir à l’original', () => changerTempo(1, 0)) : null), el('p', { class: 'note', textContent: 'Les deux sont indépendants : accélérer ne rend pas la voix plus aiguë. La batterie garde toujours sa hauteur.' })),
      section('Corriger l’analyse', el('div', { class: 'rangee' }, bouton('Tempo ÷ 2', () => recaler(P.bpm / 2)), bouton('Tempo × 2', () => recaler(P.bpm * 2)), bouton('Le temps 1 est au curseur', () => recaler(P.bpm, S.temps()))), el('p', { class: 'note', textContent: 'Utile si les numéros de mesure ne tombent pas au bon endroit. Le son ne change pas.' })),
      section('Allonger l’intro', !voix ? el('p', { class: 'note', textContent: 'Sépare d’abord les pistes : il faut savoir où commence la voix.' }) : el('div', { class: 'pile', style: 'display:grid;gap:9px' }, el('p', { textContent: intro === null ? 'Aucune voix trouvée.' : `La voix entre à ${mmss(intro / P.vitesse)}.` }), el('label', { class: 'champ' }, 'Durée voulue, en secondes', cible), el('label', { class: 'bascule' }, el('input', { type: 'checkbox', id: 'progressive', checked: true }), ' Faire entrer la batterie à la fin seulement'), bouton('Allonger l’intro', () => allonger(+cible.value * P.vitesse, $('#progressive').checked), { disabled: intro === null }))),
      section('Niveau sonore', el('p', { class: 'note', id: 'niveau', textContent: 'La finition pour le streaming se règle dans Exporter.' }), bouton('Mesurer le niveau actuel', proteger(async () => { tache.debut('Mesure du niveau'); try { const b = await rendre(P, son); const v = A.lufs([b.getChannelData(0), b.getChannelData(1)], SR); $('#niveau').textContent = isFinite(v) ? `${v.toFixed(1).replace('.', ',')} LUFS. Les plateformes ramènent autour de −14.` : 'Le mix est silencieux.'; } finally { tache.fin(); } }))),
    ];
  },
};
const langues = () => el('select', { id: 'langue' }, [['french', 'Français'], ['english', 'Anglais'], ['spanish', 'Espagnol'], ['italian', 'Italien'], ['german', 'Allemand']].map(([v, n]) => el('option', { value: v, textContent: n, selected: (etat.P.langue || 'french') === v })));
function bouger(id, d) { modifier('Ordre des pistes', (P) => { const i = P.pistes.findIndex((p) => p.id === id), j = i + d; if (j >= 0 && j < P.pistes.length) [P.pistes[i], P.pistes[j]] = [P.pistes[j], P.pistes[i]]; }); }

/* ---------- Morceau ---------- */
const changerTempo = proteger(async (v, s) => { const av = S.photo(), P = JSON.parse(av); P.vitesse = v; P.semis = s; const joue = lecteur.joue; if (joue) lecteur.arreter(); await assurer(P); etat.P = P; S.valider(av, 'Tempo et hauteur'); if (joue) lecteur.jouer(jouable()); });
function recaler(bpm, zero) { modifier('Repères du tempo', (P) => { P.bpm = Math.round(bpm * 100) / 100; if (zero !== undefined) P.decalage = zero; P.decalage = ((P.decalage % mesure(P)) + mesure(P)) % mesure(P); if (P.original) P.accords = A.harmonie(A.mono(sons.get(P.original)), SR, P.bpm, P.decalage).accords; }); }
function zonesVoix() { const t = etat.P.pistes.find((p) => p.type === 'voix'); if (!t) return []; const vus = new Map(), r = []; for (const c of t.clips) { if (!vus.has(c.src)) vus.set(c.src, A.activite(A.mono(sons.get(c.src)), SR)); for (const z of vus.get(c.src)) { const a = Math.max(z.t0, c.dans), b = Math.min(z.t1, c.dans + c.duree); if (b - a > 0.1) r.push({ t0: a - c.dans + c.debut, t1: b - c.dans + c.debut }); } } return r.sort((a, b) => a.t0 - b.t0); }
const memo = { cle: null, v: null };
function debutVoix() { const t = etat.P.pistes.find((p) => p.type === 'voix'), k = JSON.stringify(t?.clips); if (memo.cle !== k) { memo.cle = k; memo.v = etat.P.paroles[0]?.t0 ?? zonesVoix().find((z) => z.t1 - z.t0 > 0.35)?.t0 ?? null; } return memo.v; }
const allonger = proteger(async (cible, progressive) => {
  const plan = M.planIntro(etat.P, debutVoix(), cible); if (!plan) return dire('L’intro dure moins d’une mesure : il n’y a rien à répéter proprement.', true); if (!plan.mesures) return dire(`L’intro dure déjà ${mmss(plan.actuel / etat.P.vitesse)}. Demande une durée plus longue.`, true);
  await version('Avant l’intro allongée', true);
  modifier('Intro allongée', (P) => {
    M.repeter(P, plan.a, plan.b, plan.fois);
    if (progressive) { const m = mesure(P), entree = Math.max(P.decalage, plan.nouveau - Math.max(m, Math.min(4 * m, plan.mesures * m / 2))); for (const t of P.pistes) if (t.type === 'batterie') { M.extraire(t, 0, entree); M.souder(t, entree); } }
  });
  toile.toutVoir(); S.aller(0); dire(`Intro portée à ${mmss(plan.nouveau / etat.P.vitesse)} : ${plan.mesures} mesures ajoutées.`);
});

/* ---------- Paroles ---------- */
const transcrire = proteger(async (texte) => {
  const voix = etat.P.pistes.find((t) => t.type === 'voix') || etat.P.pistes.find((t) => t.type === 'mix'); if (!voix) return dire('Il faut une piste de voix. Sépare d’abord le morceau.', true);
  if (texte !== undefined && !texte.trim()) return dire('Colle d’abord les paroles dans le cadre.', true);
  const langue = $('#langue')?.value || 'french', P = etat.P; tache.debut('Paroles'); await new Promise((r) => setTimeout(r, 30)); const b = await rendre({ ...P, vitesse: 1, semis: 0 }, (s) => sons.get(s), { filtre: (t) => t.id === voix.id, sec: true }), zones = voix.type === 'voix' ? zonesVoix() : [{ t0: 0, t1: b.duration }]; if (!zones.length) { tache.fin(); return dire('Aucune voix trouvée sur cette piste.', true); }
  const o = new OfflineAudioContext(1, Math.ceil(b.duration * 16000), 16000), s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start(); const x = (await o.startRendering()).getChannelData(0).slice();
  let { mots } = await demander('mots', new URL('./paroles.worker.js', import.meta.url), () => [{ x, langue, zones }, []], 'Paroles'); if (voix.type === 'voix') mots = recalerSurVoix(mots, zones); if (!mots.length) return dire('Aucun mot compris. Essaie avec le texte collé ou une autre langue.', true);
  modifier('Paroles', (p) => { p.langue = langue; p.paroles = texte ? calerTexte(texte, mots, b.duration) : enLignes(mots); }); dire(`${etat.P.paroles.length} phrases calées sur la voix.`);
});
const syllabes = (s) => (s.toLowerCase().replace(/(?<=[a-zà-ÿ])es?\b(?=\s+[^aeiouyhà-ÿ]|[,.!?]|$)/g, '').match(/[aeiouyàâäéèêëîïôöùûüœæ]+/g) || []).length;
const texteComplet = () => etat.P.paroles.map((l) => l.nouveau || l.texte).join('\n');
// Zone à remplacer : la phrase et un peu d'air, sans mordre sur les voisines
function zone(l) { const P = etat.P.paroles, i = P.indexOf(l), a = P[i - 1], b = P[i + 1]; return [Math.max(0, a ? Math.max(l.t0 - 0.15, (a.t1 + l.t0) / 2) : l.t0 - 0.15), b ? Math.min(l.t1 + 0.35, Math.max(l.t1, (l.t1 + b.t0) / 2)) : l.t1 + 0.35]; }
const brouillons = new Map();
const aChanter = () => etat.P.paroles.filter((l) => l.nouveau && l.nouveau !== l.texte && !l.active);
const voixPrete = () => etat.P.pistes.some((t) => t.type === 'voix' && !t.sample);
function exigerVoix() { if (voixPrete()) return true; boite('Il faut d’abord séparer la voix', [el('p', { textContent: 'Pour remplacer une phrase sans toucher à la musique, la voix doit être sur sa propre piste. Ton morceau est encore en un seul bloc.' }), TEL ? el('p', { class: 'note', textContent: 'Fais cette étape sur le PC : un téléphone manque de mémoire.' }) : null].filter(Boolean), [['Plus tard'], ['Séparer les pistes…', () => { setTimeout(dialogueSeparation); }, true]]); return false; }
const etape = (n, titre, fait, ...e) => el('div', { class: 'etape' + (fait ? ' faite' : '') }, el('b', { textContent: `${n}. ${titre}` }), ...e);
function edition(l) {
  // Le texte en cours de frappe est gardé à part : aucun clic n'est perdu, rien n'est validé par accident
  const t = el('textarea', { value: brouillons.get(l.id) ?? l.nouveau ?? l.texte, rows: 2, 'aria-label': 'Nouvelle phrase', spellcheck: true }), n0 = syllabes(l.texte), s = el('p', { class: 'syll' }), val = bouton('Valider la phrase', () => garder(true), { class: 'plein' });
  const propre = () => t.value.trim().replace(/\s+/g, ' '), compter = () => { const n = syllabes(t.value), d = n - n0, ch = propre() !== (l.nouveau ?? l.texte); s.textContent = `${n} syllabes, ${n0} à l’origine` + (Math.abs(d) > 2 ? (d > 0 ? ' : trop long, le chanteur va se presser.' : ' : court, il va étirer des mots.') : '.'); s.className = 'syll' + (Math.abs(d) > 2 ? ' trop' : ''); val.disabled = !ch || !propre(); val.textContent = ch || !l.nouveau ? 'Valider la phrase' : 'Phrase validée'; }; compter();
  t.oninput = () => { brouillons.set(l.id, t.value); compter(); };
  const garder = (msg) => { const v = propre(); brouillons.delete(l.id); if (v && v !== (l.nouveau ?? l.texte)) { if (l.active) activer(l.id, null); modifier('Phrase réécrite', (P) => { const x = P.paroles.find((q) => q.id === l.id); x.nouveau = v === x.texte ? null : v; x.prises = []; delete x.portee; }); if (msg) dire(v === l.texte ? 'Phrase d’origine rétablie.' : 'Texte validé. Étape 2 : fais-la chanter pour que la voix change.'); } else if (msg) volet(); return etat.P.paroles.find((x) => x.id === l.id); };
  const pret = (f) => () => { const x = garder(); if (!x.nouveau) return dire('Réécris d’abord la phrase à l’étape 1.', true); if (exigerVoix()) f(x.id); };
  const reecrite = !!l.nouveau && l.nouveau !== l.texte, d = reecrite ? difference(l) : null, deja = d && voixPrete() ? dejaChantes(l) : [], por = portee(l);
  const choixPortee = d ? el('div', { class: 'pile-portee' }, el('span', { class: 'syll', textContent: 'Ce qui sera remplacé dans la voix :' }), el('div', { class: 'prises' }, [['mots', `Seulement « ${d.avant.map((m) => m.m).join(' ')} »`], ['phrase', 'Toute la phrase']].map(([v, n]) => bouton(n, () => { const a = l.active; modifier('Étendue du remplacement', (P) => { P.paroles.find((q) => q.id === l.id).portee = v; }); if (a) activer(l.id, a); }, { 'aria-pressed': String(por === v) })))) : null;
  return el('div', { class: 'edition' },
    etape(1, 'Réécris la phrase', reecrite, reecrite ? el('p', { class: 'syll', textContent: 'À l’origine : ' + l.texte }) : null, t, s, el('div', { class: 'rangee' }, val, reecrite ? bouton('Remettre l’origine', () => { brouillons.delete(l.id); if (l.active) activer(l.id, null); modifier('Phrase d’origine', (P) => { P.paroles.find((q) => q.id === l.id).nouveau = null; }); }, { class: 'discret' }) : bouton('Réécouter', () => ecouterLigne(l), { class: 'discret' }))),
    etape(2, 'Fais-la chanter', l.prises.length > 0, el('p', { class: 'syll', textContent: 'Valider le texte ne change pas encore la voix. Choisis qui chante :' }), choixPortee, el('div', { class: 'qui' }, deja.map((m) => bouton(`Reprendre « ${d.mots.join(' ')} » déjà chanté à ${mmss(m.t0 / etat.P.vitesse, 0)}`, () => reprendreMot(l.id, m))), bouton('Suno, même chanteur (conseillé)', pret(dialogueSuno)), bouton('Moi, au micro', pret((id) => enregistrer(id))), bouton('L’IA du PC, timbre variable', pret((id) => IA.etat.vu ? prisesIA(id) : dialogueMoteur()))), IA.etat.vu ? el('label', { class: 'champ' }, 'Méthode de l’IA', el('select', { id: 'methode' }, el('option', { value: 'repaint', textContent: 'Phrase rechantée' }), el('option', { value: 'flow', textContent: 'Même mélodie (essai)' }))) : null),
    etape(3, 'Choisis la version', !!l.active, l.prises.length ? el('div', { class: 'prises' }, bouton('Voix d’origine', () => activer(l.id, null), { 'aria-pressed': String(!l.active) }), l.prises.map((p) => bouton(p.nom + (p.note != null ? ` · ${Math.round(p.note * 100)} % compris` : ''), () => activer(l.id, p.id), { 'aria-pressed': String(l.active === p.id) }))) : el('p', { class: 'syll', textContent: 'Les versions chantées apparaîtront ici, à comparer avec l’origine.' }), l.prises.length ? bouton('Écouter', () => ecouterLigne(l)) : null,
      l.active ? curseur('Décalage', { min: -300, max: 300, pas: 5, val: Math.round((l.prises.find((p) => p.id === l.active)?.glisse || 0) * 1000), fmt: (v) => v + ' ms', fin: (v) => { const p = etat.P.paroles.find((x) => x.id === l.id).prises.find((q) => q.id === l.active); activer(l.id, p.id, v / 1000); } }) : null));
}
function ecouterLigne(l) { const [a, b] = zone(l); lecteur.boucle = [Math.max(0, a - 0.4), b + 0.4]; toile.sel = [...lecteur.boucle]; $('#boucler').setAttribute('aria-pressed', true); S.surSelection(); jouer(lecteur.boucle[0]); }
const normal = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
// Mots réellement changés : indices dans la phrase d'origine et nouveau texte
function difference(l) { if (!l.nouveau || !l.mots?.length) return null; const o = l.mots.map((m) => normal(m.m)), t = l.nouveau.split(/\s+/).filter((x) => normal(x)), n = t.map(normal); let p = 0, q = 0; while (p < Math.min(o.length, n.length) && o[p] === n[p]) p++; while (q < Math.min(o.length, n.length) - p && o[o.length - 1 - q] === n[n.length - 1 - q]) q++; if (p + q === 0) return null; if (o.length - p - q === 0) { if (p) p--; else q--; } if (o.length === p + q) return null; return { p, q, mots: t.slice(p, n.length - q), avant: l.mots.slice(p, o.length - q) }; }
const portee = (l) => { const d = difference(l); return !d ? 'phrase' : l.portee || (d.avant.length <= Math.max(1, l.mots.length * 0.6) ? 'mots' : 'phrase'); };
// Creux de la voix le plus proche, pour couper entre deux mots et non dedans
function creux(t, de, a) { const v = etat.P.pistes.find((p) => p.type === 'voix' && !p.sample), h = 0.012; let best = t, mini = Infinity; for (let x = Math.max(0, t - de); x <= t + a; x += 0.004) { const c = v?.clips.find((q) => x >= q.debut && x < finClip(q)), b = c && sons.get(c.src); let e = 0; if (b) { const d = b.getChannelData(0), i = Math.round((c.dans + x - c.debut - h) * SR), f = Math.round(2 * h * SR); for (let k = Math.max(0, i); k < i + f && k < d.length; k++) e += d[k] * d[k]; } e = Math.sqrt(e) * (1 + Math.abs(x - t) * 2) + 1e-6 * Math.abs(x - t); if (e < mini) { mini = e; best = x; } } return best; }
function zoneMots(l) { const d = difference(l), [a, b] = zone(l); if (!d) return [a, b]; const n = l.mots.length, x = d.p ? creux(l.mots[d.p].t0, 0.1, 0.05) : a, y = d.q ? creux(l.mots[n - d.q].t0, 0.1, 0.05) : b; return y - x > 0.06 ? [x, y] : [a, b]; }
function activer(ligneId, priseId, glisse) {
  modifier(priseId ? 'Version choisie' : 'Voix d’origine', (P) => {
    const l = P.paroles.find((x) => x.id === ligneId), t = P.pistes.find((p) => p.type === 'voix' && !p.sample); if (!t) return;
    // On repart toujours de la voix d'origine : les essais ne s'empilent pas
    if (l.base) { const a = l.t0 + l.zone[0], b = l.t0 + l.zone[1]; M.extraire(t, a, b); t.clips = t.clips.filter((c) => !(l.prises.some((x) => x.src === c.src) && c.debut > a - 0.06 && finClip(c) < b + 0.06)); t.clips.push(...l.base.map((x) => ({ ...x, id: uid(), debut: x.debut + l.t0 }))); M.souder(t, a); M.souder(t, b); delete l.base; delete l.zone; }
    l.active = priseId || null; if (!priseId) return; const p = l.prises.find((x) => x.id === priseId); if (glisse !== undefined) p.glisse = glisse;
    const [a, b] = p.mots || portee(l) === 'mots' ? zoneMots(l) : zone(l); l.base = M.extraire(JSON.parse(JSON.stringify(t)), a, b).map((x) => ({ ...x, debut: x.debut - l.t0 })); l.zone = [a - l.t0, b - l.t0];
    M.poser(t, a, b, p.src, Math.max(0, p.dans + (a - l.t0) - (p.glisse || 0)), { nom: p.nom, gain: p.gain || 0 });
  });
}
// Le mot voulu est-il déjà chanté ailleurs ? Alors c'est la vraie voix, sans IA.
function dejaChantes(l) { const d = difference(l); if (!d?.mots.length) return []; const n = d.mots.map(normal), r = []; for (const x of etat.P.paroles) if (x.mots) for (let i = 0; i + n.length <= x.mots.length; i++) if (n.every((m, k) => normal(x.mots[i + k].m) === m) && !(x.id === l.id && i >= d.p && i < d.p + d.avant.length) && !(x.active && x.id !== l.id)) r.push({ t0: x.mots[i].t0, t1: x.mots[i + n.length - 1].t1 }); return r.slice(0, 3); }
const reprendreMot = proteger(async (id, m) => {
  const l = etat.P.paroles.find((x) => x.id === id); if (l.active) activer(id, null); const k = etat.P.paroles.find((x) => x.id === id), [a, b] = zoneMots(k), t = etat.P.pistes.find((p) => p.type === 'voix' && !p.sample), de = creux(m.t0, 0.08, 0.03), fi = creux(m.t1, 0.03, 0.12);
  let x = await rendre(brutP(), (s) => sons.get(s), { filtre: (p) => p.id === t.id, sec: true, de, a: Math.max(fi, de + 0.08) }); const v = x.duration / (b - a), w = Math.max(0.7, Math.min(1.45, v)); if (Math.abs(w - 1) > 0.03) { const { etirer } = await import('./etirer.js'); x = await etirer(x, w, 0); }
  const src = await ajouterSon(x), pid = uid(); modifier('Mot repris', (P) => { P.paroles.find((q) => q.id === id).prises.push({ id: pid, nom: `Repris à ${mmss(m.t0 / P.vitesse, 0)}`, src, dans: k.t0 - a, gain: 0, glisse: 0, mots: true }); }); activer(id, pid); ecouterLigne(etat.P.paroles.find((q) => q.id === id)); dire('Mot repris dans la voix d’origine. Écoute le raccord.');
});
const rms = (b, a, z) => { const x = b.getChannelData(0), i0 = Math.max(0, Math.round(a * SR)), i1 = Math.min(x.length, Math.round(z * SR)); let s = 0; for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, i1 - i0)); };
// dans = instant de la prise qui correspond au début de la phrase
async function ajouterPrise(ligneId, nom, buf, dans, niveler = true) {
  const src = await ajouterSon(buf), l = etat.P.paroles.find((x) => x.id === ligneId), t = etat.P.pistes.find((p) => p.type === 'voix'), [a, b] = zone(l); let gain = 0;
  if (niveler && t) { const o = await rendre({ ...etat.P, vitesse: 1, semis: 0 }, (s) => sons.get(s), { filtre: (p) => p.id === t.id, sec: true, de: a, a: b }), r = rms(o, 0, b - a) / Math.max(1e-5, rms(buf, dans + a - l.t0, dans + b - l.t0)); gain = Math.max(-12, Math.min(12, 20 * Math.log10(Math.max(1e-3, r)))); }
  const id = uid(); modifier('Nouvelle prise', (P) => { P.paroles.find((x) => x.id === ligneId).prises.push({ id, nom, src, dans, gain, glisse: 0 }); }); activer(ligneId, id); return id;
}
const fenetre = (a, b, marge, mini) => { const f = finProjet(etat.P); let s = Math.max(0, a - marge), e = Math.min(f, b + marge); if (e - s < mini) { e = Math.min(f, s + mini); s = Math.max(0, e - mini); } return [s, e]; };
const brutP = () => ({ ...etat.P, vitesse: 1, semis: 0 });
const LANG = { french: 'fr', english: 'en', spanish: 'es', italian: 'it', german: 'de' };
const prisesIA = proteger(async (id) => {
  const l = etat.P.paroles.find((x) => x.id === id); if (!l?.nouveau) return dire('Réécris d’abord la phrase.', true); if (!etat.P.pistes.some((p) => p.type === 'voix')) return dire('Sépare d’abord les pistes : seule la voix doit être remplacée.', true);
  const meth = $('#methode')?.value || 'repaint', [a, b] = zone(l), [s, e] = fenetre(a, b, 25, 60), P = etat.P, audio = X.wav(await rendre(brutP(), (x) => sons.get(x), { de: s, a: e }), 16), lg = P.paroles.filter((x) => x.t1 > s + 0.3 && x.t0 < e - 0.3);
  const avant = '[Verse]\n' + lg.map((x) => (x.active && x.nouveau && x !== l ? x.nouveau : x.texte)).join('\n'), apres_ = '[Verse]\n' + lg.map((x) => x === l ? l.nouveau : (x.active && x.nouveau ? x.nouveau : x.texte)).join('\n'), style = P.style || 'song with clear lead vocals, same singer, same arrangement';
  const c = { prompt: style, lyrics: apres_, vocal_language: LANG[P.langue || 'french'], bpm: Math.round(P.bpm), key_scale: A.tonAnglais(P.ton), time_signature: 4, audio_duration: +(e - s).toFixed(2), model: 'acestep-v15-turbo' }, ctl = new AbortController(), total = +(new URLSearchParams(location.search).get('prises') || 4), notes = [];
  for (let n = 1; n <= total; n++) {
    tache.debut(`Prise ${n}, ${total} au plus`, () => { ctl.abort(); }); let r;
    try { r = await IA.generer(audio, meth === 'flow' ? { ...c, task_type: 'text2music' } : { ...c, task_type: 'repaint', chunk_mask_mode: 'explicit', repainting_start: +(a - s).toFixed(2), repainting_end: +(b - s).toFixed(2) }, meth === 'flow' ? { flow_edit_morph: true, flow_edit_source_caption: style, flow_edit_source_lyrics: avant } : { repaint_mode: 'balanced', repaint_strength: 0.7 }, (t) => tache.etape(`le chanteur travaille depuis ${duree(t)}`), ctl.signal); } finally { tache.fin(); }
    const [v] = await separer(await decoder(r), 'quatre', ['voix'], 'Extraction de la voix'), k = etat.P.paroles.find((x) => x.id === id), pid = await ajouterPrise(id, `IA ${k.prises.filter((p) => p.nom.startsWith('IA')).length + 1}`, v.buf, k.t0 - s);
    notes.push({ pid, note: await verifierMots(v.buf, a - s, b - s, l.nouveau, P.langue) });
    if (n >= Math.min(2, total) && notes.some((x) => x.note >= 0.85)) break;   // une bonne prise et une de rechange suffisent
  }
  // La prise dont les mots sont le mieux compris passe devant
  notes.sort((x, y) => (y.note ?? 0) - (x.note ?? 0)); const best = notes[0]; modifier('Contrôle des mots', (Q) => { for (const { pid, note } of notes) { const p = Q.paroles.find((x) => x.id === id).prises.find((q) => q.id === pid); p.note = note; } });
  if (etat.P.paroles.find((x) => x.id === id).active !== best.pid) activer(id, best.pid); ecouterLigne(etat.P.paroles.find((x) => x.id === id));
  if (best.note !== null && best.note < 0.6) dire('Le chanteur n’a pas bien dit la phrase. Relance, raccourcis-la ou passe par Suno.', true); else dire('Prise posée : compare-la avec l’origine.');
});
// Réécoute la prise et compte la part des mots voulus réellement compris
async function verifierMots(buf, a, b, texte, langue) {
  try { const de = Math.max(0, a - 0.2), n = Math.ceil((b - a + 0.5) * 16000), o = new OfflineAudioContext(1, n, 16000), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(0, de); const x = (await o.startRendering()).getChannelData(0).slice(); const { mots } = await demander('mots', new URL('./paroles.worker.js', import.meta.url), () => [{ x, langue: langue || 'french', zones: [{ t0: 0, t1: n / 16000 }] }, []], 'Contrôle des mots chantés'); return partComprise(texte, mots); }
  catch (e) { if (e.name === 'AbortError') throw e; console.warn('Contrôle des mots impossible', e); return null; }
}
function dialogueSuno() {
  navigator.clipboard?.writeText(texteComplet()).catch(() => {});
  boite('Faire chanter par Suno', [el('p', { textContent: 'C’est la voie la plus fidèle pour un morceau né sur Suno : la mélodie et le timbre restent les mêmes.' }), el('ol', {}, el('li', { textContent: 'Ouvre ton morceau sur Suno : les trois points, puis Edit Lyrics.' }), el('li', { textContent: 'Colle les nouvelles paroles. Elles sont déjà copiées. Pense à remettre les repères [Verse] et [Chorus] si tu en avais.' }), el('li', { textContent: 'Télécharge la version obtenue, puis dépose-la ici.' })), el('p', { class: 'note', textContent: 'Le studio en extrait la voix et ne remplace que les mots changés. Tes pistes et tes réglages restent en place.' }), el('div', { class: 'rangee' }, bouton('Ouvrir Suno', () => window.open('https://suno.com/me', '_blank', 'noopener')), bouton('Recopier les paroles', () => { navigator.clipboard.writeText(texteComplet()); dire('Paroles copiées.'); }))], [['Fermer'], ['Choisir la version de Suno…', () => { choisirFichiers((f) => versionSuno(f[0])); }, true]]);
}
const versionSuno = proteger(async (f) => {
  if (!exigerVoix()) return;
  const lignes = etat.P.paroles.filter((l) => l.nouveau && l.nouveau !== l.texte).map((l) => l.id); if (!lignes.length) return dire('Réécris d’abord au moins une phrase.', true);
  tache.debut('Lecture de la version Suno'); let b; try { b = await decoder(f); } finally { tache.fin(); }
  const [v] = await separer(b, 'quatre', ['voix'], 'Extraction de la voix'), x = A.mono(b), nom = 'Suno ' + (Math.max(0, ...etat.P.paroles.flatMap((l) => l.prises.filter((p) => p.nom.startsWith('Suno')).map((p) => +p.nom.slice(5)))) + 1); let flou = 0;
  for (const id of lignes) { const l = etat.P.paroles.find((q) => q.id === id), [s, e] = fenetre(l.t0, l.t1, 6, 12), r = A.mono(await rendre(brutP(), (q) => sons.get(q), { de: s, a: e })), c = A.caler(x, r, SR, b.duration); if (c.confiance < 0.2) flou++; await ajouterPrise(id, nom, v.buf, l.t0 - s + c.decalage, false); }
  if (flou) dire(`${flou} phrase(s) difficile(s) à caler : écoute-les et ajuste avec « Décalage ».`, true); else dire('Nouvelles phrases posées sur ta piste de voix.'); ecouterLigne(etat.P.paroles.find((q) => q.id === lignes[0]));
});

/* ---------- Moteur IA local ---------- */
function etatMoteur() { const v = IA.etat.vu; return el('div', { class: 'rangee' }, el('span', { class: 'etat' + (v ? ' oui' : ''), textContent: v ? 'Moteur IA du PC : en marche' : 'Moteur IA du PC : arrêté' }), v ? null : bouton('Comment faire ?', dialogueMoteur, { class: 'discret' })); }
function dialogueMoteur() { boite('Le moteur IA de ton PC', [el('p', { textContent: 'C’est un programme gratuit (ACE-Step 1.5) qui chante et joue sur ta carte graphique. Il ne sert que pour deux choses : faire chanter une phrase réécrite et faire jouer un instrument par l’IA. Tout le reste marche sans lui.' }), el('ol', {}, el('li', { textContent: 'Télécharge le fichier ci-dessous et ouvre-le. Windows peut afficher un avertissement, car le fichier n’est pas signé : « Informations complémentaires », puis « Exécuter quand même ».' }), el('li', { textContent: 'La première fois, l’installation est longue : prévois environ 25 Go libres.' }), el('li', { textContent: 'Ensuite, rouvre ce même fichier à chaque séance et laisse la fenêtre noire ouverte.' }), el('li', { textContent: 'Si le navigateur demande l’accès aux appareils ou applications locales, accepte : c’est ce qui relie cette page au moteur.' }))], [['Fermer'], ['Vérifier maintenant', async () => { await IA.sonder(); dire(IA.etat.vu ? 'Moteur trouvé.' : 'Moteur introuvable pour l’instant.', !IA.etat.vu); volet(); return IA.etat.vu; }], ['Télécharger le moteur', () => { const a = el('a', { href: 'moteur/Moteur-IA.bat', download: 'Moteur-IA.bat' }); document.body.append(a); a.click(); a.remove(); return false; }, true]]); }
const instrumentIA = proteger(async () => {
  const inst = $('#ia-inst').value, style = $('#ia-style').value.trim(), P = etat.P; if (!toile.sel) return dire('Sélectionne un passage sur la frise (de 10 secondes à 4 minutes).', true);
  const [a, b] = toile.sel; if (b - a < 8 || b - a > 240) return dire('Le passage doit durer entre 8 secondes et 4 minutes.', true);
  const nom = IA.INSTRUMENTS.find((i) => i[0] === inst)[1], audio = X.wav(await rendre(brutP(), (x) => sons.get(x), { de: a, a: b }), 16), ctl = new AbortController(); tache.debut(`${nom} par l’IA`, () => ctl.abort()); let r;
  try { r = await IA.generer(audio, { task_type: 'lego', track_name: inst, model: 'acestep-v15-base', prompt: style || nom, lyrics: '[Instrumental]', bpm: Math.round(P.bpm), key_scale: A.tonAnglais(P.ton), time_signature: 4, audio_duration: +(b - a).toFixed(2), repainting_start: 0, repainting_end: +(b - a).toFixed(2), inference_steps: 40, guidance_scale: 7 }, null, (t) => tache.etape(`le musicien joue depuis ${duree(t)}`), ctl.signal); } finally { tache.fin(); }
  const src = await ajouterSon(await decoder(r)); modifier(nom + ' par l’IA', (p) => { const t = nouvellePiste('ajout', nom + ' IA'); t.vol = -3; t.clips.push(nouveauClip(src, a, 0, Math.min(b - a, S.longueur(src)), { fi: 0.01, fo: 0.03 })); p.pistes.push(t); toile.piste = t.id; });
});

/* ---------- Ajout de sons ---------- */
const vueSons = { theme: 'synthwave', q: '', duree: 'auto' };
const favoris = new Set((() => { try { return JSON.parse(localStorage.getItem('studio-favoris') || '[]'); } catch { return []; } })());
let perso = []; const lirePerso = async () => { perso = (await stock.tout('banque')).sort((a, b) => b.date - a.date); };
const TYPE_PISTE = { Batterie: 'batterie', Percussion: 'batterie', Basse: 'basse', Clavier: 'piano', Guitare: 'guitare', Synthé: 'instruments', Nappe: 'instruments', Mélodie: 'instruments' };
const sansAccent = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function remplirSons() {
  const L = $('#liste-sons'); if (!L) return; const v = vueSons, q = sansAccent(v.q.trim()), th = new Map(B.THEMES);
  const tous = [...perso.map((p) => ({ ...p, info: 'À toi', type: 'Perso', perso: true })), ...B.SAMPLES], l = tous.filter((d) => q ? q.split(/\s+/).every((m) => sansAccent(`${d.nom} ${d.info} ${d.type} ${th.get(d.theme) || ''}`).includes(m)) : v.theme === 'favoris' ? favoris.has(d.id) : v.theme === 'moi' ? d.perso : d.theme === v.theme);
  $('#ou-poser').textContent = toile.sel ? 'Le son remplira le passage sélectionné.' : 'Le son se pose au curseur. Tu peux aussi le glisser sur la frise.';
  L.replaceChildren(...(l.length ? l.map((d) => { const f = favoris.has(d.id);
    return el('div', { class: 'son', draggable: true, ondragstart: (e) => { e.dataTransfer.setData('text/x-son', d.id); e.dataTransfer.effectAllowed = 'copy'; toile.duree = d.coup ? d.coup : d.perso ? d.duree : mesure(etat.P) * Math.max(d.mesures, d.ton && !d.unique ? 4 : 1); } },
      bouton(ecoute?.id === d.id ? 'Stop' : 'Écouter', () => ecouter(d), { class: 'ecoute', 'data-son': d.id, 'aria-pressed': String(ecoute?.id === d.id) }),
      el('div', { class: 'son-nom' }, el('b', { textContent: d.nom }), el('small', { textContent: d.perso ? `À toi · ${mmss(d.duree)}` : `${d.type} · ${d.info}` })),
      bouton(f ? '★' : '☆', () => { f ? favoris.delete(d.id) : favoris.add(d.id); try { localStorage.setItem('studio-favoris', JSON.stringify([...favoris])); } catch {} remplirSons(); }, { class: 'discret etoile', 'aria-label': f ? 'Retirer des favoris' : 'Mettre en favori', 'aria-pressed': String(f) }),
      d.perso ? bouton('×', () => boite('Retirer ce son ?', el('p', { textContent: `« ${d.nom} » quittera ta banque. Les projets qui l’utilisent le gardent.` }), [['Garder'], ['Retirer', async () => { await stock.effacer('banque', d.id); await lirePerso(); remplirSons(); }]]), { class: 'discret danger etoile', 'aria-label': 'Retirer de mes sons' }) : null,
      bouton('Ajouter', () => poserSon(d.id), { class: 'ajout' })); }) : [el('p', { class: 'note', textContent: q ? 'Aucun son ne correspond.' : v.theme === 'favoris' ? 'Touche l’étoile d’un son pour le retrouver ici.' : 'Rien ici pour l’instant. « Ranger des sons… » ajoute tes fichiers à ta banque.' })]));
}
const tonDe = (P) => P.ton || { tonique: 9, mineur: true };
// Accords joués à partir de la mesure i0 : suite choisie sur une page vierge, accords détectés sinon
function accordsDes(i0, n) { const P = etat.P, t = tonDe(P), base = P.accords.length ? P.accords : [{ r: t.tonique, min: t.mineur }]; if (P.vierge) return Array.from({ length: n }, (_, i) => base[(((i0 + i) % base.length) + base.length) % base.length]); const vers = carteAccords(), m = mesure(P); return Array.from({ length: n }, (_, i) => base[Math.max(0, Math.min(base.length - 1, vers(P.decalage + (i0 + i + 0.5) * m)))]); }
const ppcm = (a, b) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return a / x * b; };
// Une boucle couvre la suite d'accords entière ; sur un morceau importé, les instruments suivent ses accords mesure par mesure
function recette(d, i0, total) { const P = etat.P; if (d.coup) return { id: d.id, mesures: 1, accords: accordsDes(i0, 1), tours: 1 }; if (d.unique) return { id: d.id, mesures: d.mesures, accords: accordsDes(i0, d.mesures), tours: 1 }; if (!d.ton) return { id: d.id, mesures: d.mesures, accords: [tonDe(P)].map((t) => ({ r: t.tonique, min: t.mineur })), tours: 2 }; if (P.vierge) { const m = ppcm(d.mesures, Math.max(1, P.accords.length)); return { id: d.id, mesures: m, accords: accordsDes(0, m), tours: 2 }; } return { id: d.id, mesures: total, accords: accordsDes(i0, total), tours: 1, suivi: true }; }
const rendus = new Map();
async function calculer(r, bpm, ton) { const k = JSON.stringify([r, bpm, ton]); let x = rendus.get(k); if (!x) { x = B.rendre(r.id, { ...r, bpm, ton }); rendus.set(k, x); x.catch(() => rendus.delete(k)); if (rendus.size > 14) rendus.delete(rendus.keys().next().value); } return x; }
const purgerRecettes = () => { const P = etat.P; if (!P?.recettes) return; const u = new Set(P.pistes.flatMap((t) => t.clips.map((c) => c.src))); for (const k of Object.keys(P.recettes)) if (!u.has(k)) delete P.recettes[k]; };

// ---- écoute avant d'ajouter, en phase avec la lecture
let ecoute = null;
function arreterEcoute() { if (!ecoute) return; const e = ecoute; ecoute = null; try { e.g?.gain.setTargetAtTime(0, lecteur.ctx.currentTime, 0.015); e.s?.stop(lecteur.ctx.currentTime + 0.1); } catch {} $$('.ecoute').forEach((b) => { b.textContent = 'Écouter'; b.setAttribute('aria-pressed', 'false'); }); }
const ecouter = proteger(async (d) => {
  const meme = ecoute?.id === d.id; arreterEcoute(); if (meme) return; lecteur.ouvrir(); lecteur.ctx.resume(); const e = ecoute = { id: d.id }, b = $(`.ecoute[data-son="${d.id}"]`); if (b) { b.textContent = '…'; b.setAttribute('aria-pressed', 'true'); }
  try {
    const P = etat.P, c = lecteur.ctx, s = c.createBufferSource(), g = c.createGain(); let x;
    if (d.perso) x = { buf: stock.decoder(d.son), tours: 1 }; else { const m = mesure(P), i0 = Math.max(0, Math.round((S.temps() - P.decalage) / m)), r = recette(d, i0, 4); r.accords = r.accords.map((a) => ({ ...a, r: (a.r + P.semis + 120) % 12 })); x = await calculer(r, P.bpm * P.vitesse, { ...tonDe(P), tonique: (tonDe(P).tonique + P.semis + 120) % 12 }); }
    if (ecoute !== e) return; s.buffer = x.buf; g.gain.value = 0.6; s.connect(g).connect(lecteur.maitre); let de = 0;
    if (x.tours > 1) { s.loop = true; s.loopStart = x.tour; s.loopEnd = 2 * x.tour; if (lecteur.joue) de = ((((S.temps() - P.decalage) / P.vitesse + 0.05) % x.tour) + x.tour) % x.tour; }
    s.onended = () => { if (ecoute === e) arreterEcoute(); }; s.start(c.currentTime + 0.05, de); Object.assign(e, { s, g }); const b2 = $(`.ecoute[data-son="${d.id}"]`); if (b2) b2.textContent = 'Stop';
  } catch (err) { if (ecoute === e) arreterEcoute(); throw err; }
});

// ---- pose sur la frise
const libre = (t, a, b) => !t.clips.some((c) => c.debut < b - 0.02 && finClip(c) > a + 0.02);
const poserSon = proteger(async (id, ou) => {
  const P = etat.P, d = B.parId.get(id) || perso.find((p) => p.id === id); if (!d) return; arreterEcoute(); const m = mesure(P), s = ou === undefined ? toile.sel : null, t0 = ou ?? s?.[0] ?? S.temps();
  if (!B.parId.has(id)) { const buf = stock.decoder(d.son), src = await ajouterSon(buf), av = S.photo(), a = M.aimanter(P, t0, 4); let t = etat.P.pistes.find((x) => x.sample === id && libre(x, a, a + buf.duration)); if (!t) { t = nouvellePiste('ajout', d.nom); t.sample = id; etat.P.pistes.push(t); } t.clips.push(nouveauClip(src, a, 0, buf.duration, { fi: 0.003, fo: 0.01 })); toile.piste = t.id; await assurer(); S.valider(av, d.nom); return; }
  const pas = d.coup ? m / 4 : m; let a = s ? s[0] : Math.max(0, P.decalage + Math.round((t0 - P.decalage) / pas) * pas);
  const boucle = !d.coup && !d.unique, nat = d.coup || (d.unique ? d.mesures * m : m * Math.max(d.mesures, d.ton ? (P.vierge ? ppcm(d.mesures, P.accords.length || 1) : 4) : d.mesures)), fin = finProjet(P), v = vueSons.duree;
  let lg = s && !d.coup ? s[1] - s[0] : boucle && v !== 'auto' ? (v === 'tout' ? Math.max(nat, fin - a) : +v * m) : nat;
  // Même son déjà posé : on prolonge sa piste au lieu d'en créer une autre
  let pid = null; const memes = P.pistes.filter((x) => x.sample === id); for (const x of memes) if (libre(x, a, a + lg)) { pid = x.id; break; } if (!pid && memes.length && !s && ou === undefined) { const x = memes[0]; a = Math.max(...x.clips.map(finClip)); if (d.coup) a = Math.max(0, P.decalage + Math.ceil((a - P.decalage) / pas - 1e-6) * pas); pid = x.id; if (v === 'tout' && boucle) lg = fin - a > m / 2 ? fin - a : nat; }
  const i0 = Math.floor((a - P.decalage) / m + 1e-4), total = Math.ceil((a + lg - P.decalage) / m - 1e-4) - i0, r = recette(d, i0, total), cle = JSON.stringify(r); P.recettes ??= {};
  tache.debut(d.nom); let src = Object.keys(P.recettes).find((k) => P.recettes[k].cle === cle && sons.has(k)), x; try { if (!src) { x = await calculer(r, P.bpm, tonDe(P)); src = await ajouterSon(x.buf); } } finally { tache.fin(); }
  const av = S.photo(), Q = etat.P; (Q.recettes ??= {})[src] ??= { cle, ...r }; let t = Q.pistes.find((q) => q.id === pid); if (!t) { t = nouvellePiste(TYPE_PISTE[d.type] || 'ajout', d.nom); t.sample = id; t.vol = -5; Q.pistes.push(t); }
  const bord = { fi: 0.002, fo: Math.min(0.02, lg / 4) };
  if (r.tours === 1) t.clips.push(nouveauClip(src, a, r.suivi ? Math.max(0, a - P.decalage - i0 * m) : 0, Math.min(lg, S.longueur(src)), bord));
  else { const L = r.mesures * m; let pos = a, dans = (((a - P.decalage) % L) + L) % L; if (L - dans < 1e-4) dans = 0; const f = a + lg; while (f - pos > 1e-3) { const q = Math.min(f - pos, 2 * L - dans); t.clips.push(nouveauClip(src, pos, dans, q, { fi: pos === a ? bord.fi : 0, fo: f - pos - q < 1e-3 ? bord.fo : 0 })); pos += q; dans = L; } }
  toile.piste = t.id; await assurer(); S.valider(av, d.nom); if (Q.pistes.length === 1 && Q.vierge) toile.toutVoir(); toile.montrer(a);
});

// ---- mes sons
const champTheme = () => el('label', { class: 'champ' }, 'Thème', el('select', { id: 'theme-son' }, B.THEMES.map(([v, n]) => el('option', { value: v, textContent: n, selected: v === vueSons.theme }))));
async function ranger(nom, buf, theme) { await stock.ecrire('banque', { id: 'p' + uid(), nom, theme, date: Date.now(), duree: buf.duration, son: stock.coder(buf) }); }
const rangerSons = (fs) => boite(fs.length > 1 ? `Ranger ${fs.length} sons` : 'Ranger ce son', [champTheme()], [['Annuler'], ['Ranger', () => { const th = $('#theme-son').value; setTimeout(proteger(async () => { for (const f of fs) { tache.debut('Rangement de ' + f.name); try { await ranger(f.name.replace(/\.[^.]+$/, ''), await decoder(f), th); } finally { tache.fin(); } } await lirePerso(); vueSons.theme = 'moi'; vueSons.q = ''; volet(); dire(fs.length > 1 ? `${fs.length} sons rangés dans ta banque.` : 'Son rangé dans ta banque.'); })); }, true]]);
function garderSon(t, c) { const [de, a] = toile.sel || (c ? [c.debut, finClip(c)] : [0, Math.max(...t.clips.map(finClip))]), n = el('input', { type: 'text', value: t.nom, 'aria-label': 'Nom du son' }); boite('Garder dans « Mes sons »', [el('label', { class: 'champ' }, 'Nom', n), champTheme(), el('p', { class: 'note', textContent: `${mmss((a - de) / etat.P.vitesse)} de « ${t.nom} », sans ses effets.` })], [['Annuler'], ['Garder', () => { const nom = n.value.trim() || t.nom, th = $('#theme-son').value; setTimeout(proteger(async () => { await ranger(nom, await rendre(etat.P, son, { filtre: (p) => p.id === t.id, sec: true, de, a }), th); await lirePerso(); dire('Son gardé : onglet Sons, puis Mes sons.'); if (etat.volet === 'instruments') remplirSons(); })); }, true]]); }

// ---- page vierge
const nomAccord = (a) => A.NOTES[a.r] + (a.min ? ' m' : '');
function champsHarmonie(ton, suite) {
  const n = el('select', { id: 'v-note', 'aria-label': 'Note' }, A.NOTES.map((x, i) => el('option', { value: i, textContent: x, selected: i === ton.tonique }))), g = el('select', { id: 'v-mode', 'aria-label': 'Mode' }, [['1', 'mineur (sombre)'], ['0', 'majeur (lumineux)']].map(([v, x]) => el('option', { value: v, textContent: x, selected: (v === '1') === ton.mineur }))), su = el('select', { id: 'v-suite' });
  const maj = (garde) => { const t = { tonique: +n.value, mineur: g.value === '1' }, i = garde ?? Math.max(0, su.selectedIndex); su.replaceChildren(...B.SUITES[t.mineur ? 'mineur' : 'majeur'].map(([nom], k) => el('option', { value: k, textContent: `${nom} : ${B.accordsDe(t, k).map(nomAccord).join(', ')}` }))); su.selectedIndex = Math.min(i, su.options.length - 1); }; n.onchange = g.onchange = () => maj(); maj(suite);
  return { noeuds: [el('div', { class: 'deux' }, el('label', { class: 'champ' }, 'Tonalité', n), el('label', { class: 'champ' }, 'Couleur', g)), el('label', { class: 'champ' }, 'Suite d’accords', su)], poser: (t, i) => { n.value = t.tonique; g.value = t.mineur ? '1' : '0'; maj(i); }, lire: () => ({ ton: { tonique: +n.value, mineur: g.value === '1' }, suite: su.selectedIndex }) };
}
function dialogueVierge() {
  const nom = el('input', { type: 'text', placeholder: 'Sans titre', 'aria-label': 'Nom' }), bpm = el('input', { type: 'number', min: 50, max: 200, step: 1, value: 112 }), h = champsHarmonie({ tonique: 9, mineur: true }, 0), base = el('input', { type: 'checkbox' }), ligneBase = el('label', { class: 'bascule', hidden: true }, base, ' Poser une première base de ce style');
  const st = el('select', { onchange: () => { const x = B.STYLES.find((q) => q[0] === st.value); bpm.value = x[2]; h.poser({ tonique: x[3], mineur: x[4] }, x[5]); ligneBase.hidden = !x[6].length; } }, B.STYLES.map(([v, n]) => el('option', { value: v, textContent: n })));
  boite('Nouveau morceau', [el('label', { class: 'champ' }, 'Nom', nom), el('div', { class: 'deux' }, el('label', { class: 'champ' }, 'Style', st), el('label', { class: 'champ' }, 'Tempo', bpm)), ...h.noeuds, ligneBase, el('p', { class: 'note', textContent: 'Tout reste modifiable ensuite dans l’onglet Morceau.' })], [['Annuler'], ['Créer', () => { const b = Math.round(+bpm.value); if (!(b >= 50 && b <= 200)) { dire('Choisis un tempo entre 50 et 200.', true); return false; } const x = { nom: nom.value.trim() || 'Sans titre', bpm: b, ...h.lire(), style: st.value, base: base.checked && !ligneBase.hidden }; setTimeout(() => creerVierge(x)); }, true]]);
}
const creerVierge = proteger(async ({ nom, bpm, ton, suite, style, base }) => {
  passe.length = futur.length = 0; sons.clear(); derives.clear(); etat.P = { id: uid(), nom, cree: Date.now(), vierge: true, bpm, decalage: 0, ton, suite, accords: B.accordsDe(ton, suite), vitesse: 1, semis: 0, pistes: [], paroles: [], original: null, recettes: {} };
  const s = B.STYLES.find((x) => x[0] === style); vueSons.theme = style === 'libre' ? vueSons.theme : style; vueSons.q = ''; await sauverMaintenant(); montrerStudio(); if (base) { for (const id of s[6]) await poserSon(id, 0); S.aller(0); toile.toutVoir(); }
});
// Sur une page vierge, les sons de la banque sont rejoués au nouveau tempo et sur les nouveaux accords, sans étirement
function reglagesVierge() {
  const P = etat.P, bpm = el('input', { type: 'number', min: 50, max: 200, step: 1, value: P.bpm }), h = champsHarmonie(tonDe(P), P.suite || 0);
  return section('Tempo et accords', el('label', { class: 'champ' }, 'Tempo', bpm), ...h.noeuds, bouton('Appliquer', () => { const b = Math.round(+bpm.value); if (!(b >= 50 && b <= 200)) return dire('Choisis un tempo entre 50 et 200.', true); changerVierge(b, h.lire()); }, { class: 'plein' }), el('p', { class: 'note', textContent: 'Les sons de la banque sont rejoués avec ces réglages. Tes propres sons et enregistrements gardent leur vitesse et leur hauteur.' }));
}
const changerVierge = proteger(async (bpm, { ton, suite }) => {
  const av = S.photo(), P = JSON.parse(av), k = P.bpm / bpm, accords = B.accordsDe(ton, suite), n0 = P.accords.length; P.ton = ton; P.suite = suite; P.accords = accords; P.bpm = bpm; const vers = {}, rec = {}; const joue = lecteur.joue; if (joue) lecteur.arreter();
  const utiles = new Set(P.pistes.flatMap((t) => t.clips.map((c) => c.src)).filter((s) => P.recettes?.[s])); let i = 0; tache.debut('Nouveaux réglages');
  try { for (const s of utiles) { tache.etape(`${++i} sur ${utiles.size}`, (i - 1) / utiles.size); const { cle, ...r } = P.recettes[s], d = B.parId.get(r.id); if (d.ton) r.accords = Array.from({ length: r.accords.length }, (_, j) => accords[j % accords.length]); if (d.ton && !d.coup && !d.unique && accords.length !== n0) { const m = ppcm(d.mesures, accords.length); r.ancien = r.mesures; r.mesures = m; r.accords = Array.from({ length: m }, (_, j) => accords[j % accords.length]); } const anc = r.ancien; delete r.ancien; const x = await calculer(r, bpm, ton), id = await ajouterSon(x.buf); vers[s] = { id, anc, n: r.mesures }; rec[id] = { cle: JSON.stringify(r), ...r }; } } finally { tache.fin(); }
  const M0 = 240 / bpm; for (const t of P.pistes) t.clips = t.clips.flatMap((c) => { const v = vers[c.src], d = c.debut * k; if (!v) return [{ ...c, debut: d }]; const x = { ...c, src: v.id, debut: d, dans: c.dans * k, duree: c.duree * k }; if (!v.anc || v.anc === v.n) return [x];
    // La suite d'accords a changé de longueur : on redécoupe le clip sur la nouvelle boucle
    const L = v.n * M0, r = []; let pos = d, dans = ((d % L) + L) % L, f = d + x.duree; if (L - dans < 1e-4) dans = 0; while (f - pos > 1e-3) { const q = Math.min(f - pos, 2 * L - dans); r.push({ ...x, id: uid(), debut: pos, dans, duree: q, fi: r.length ? 0 : x.fi, fo: f - pos - q < 1e-3 ? x.fo : 0 }); pos += q; dans = L; } return r; });
  for (const l of P.paroles) { l.t0 *= k; l.t1 *= k; l.mots = l.mots?.map((m) => ({ ...m, t0: m.t0 * k, t1: m.t1 * k })); }
  P.recettes = { ...P.recettes, ...rec }; toile.sel = null; etat.P = P; S.valider(av, 'Tempo et accords'); S.surSelection(); toile.toutVoir(); if (joue) lecteur.jouer(jouable(), lecteur.pos * k); dire('Réglages appliqués.');
});
// Après un montage, retrouve quelle mesure du morceau d'origine joue à l'instant t
function carteAccords() { const P = etat.P, m = mesure(P), t = P.pistes.find((p) => !p.sample && ['basse', 'instruments', 'mix', 'piano', 'guitare'].includes(p.type) && p.clips.length); return (x) => { const c = t?.clips.find((q) => x >= q.debut && x < finClip(q)); return Math.floor(((c ? c.dans + x - c.debut : x) - P.decalage) / m); }; }
const ajouterFichiers = proteger(async (f) => { for (const x of f) { tache.debut('Lecture de ' + x.name); let b; try { b = await decoder(x); } finally { tache.fin(); } const src = await ajouterSon(b), av = S.photo(), t = nouvellePiste('ajout', x.name.replace(/\.[^.]+$/, '')); t.clips.push(nouveauClip(src, toile.sel?.[0] ?? S.temps(), 0, b.duration)); etat.P.pistes.push(t); toile.piste = t.id; toile.clip = t.clips[0].id; await assurer(); S.valider(av, 'Import de ' + t.nom); } });
const calerAuTempo = proteger(async (pid, cid) => { const c0 = etat.P.pistes.find((p) => p.id === pid)?.clips.find((c) => c.id === cid), b = sons.get(c0.src), x = A.mono(b, 120), t = A.tempo(x, SR); if (t.confiance < 2.2) return dire('Pas de tempo net dans ce son : impossible de le caler automatiquement.', true); let v = etat.P.bpm / t.bpm; while (v > 1.42) v /= 2; while (v < 0.71) v *= 2; const { etirer } = await import('./etirer.js'); tache.debut('Calage sur le tempo'); let src; try { src = await ajouterSon(await etirer(b, v, 0)); } finally { tache.fin(); } const av = S.photo(), c = etat.P.pistes.find((p) => p.id === pid).clips.find((q) => q.id === cid), m = mesure(etat.P); c.src = src; c.dans = 0; c.duree = S.longueur(src); const p1 = t.decalage / v; c.debut = Math.max(0, etat.P.decalage + Math.round((c.debut - etat.P.decalage) / m) * m); c.dans = p1; c.duree -= p1; await assurer(); S.valider(av, 'Calage au tempo'); dire(`${String(t.bpm).replace('.', ',')} ramené à ${String(etat.P.bpm).replace('.', ',')}.`); });
function choisirFichiers(f) { const i = $('#fichier'); i.value = ''; i.onchange = () => i.files.length && f([...i.files]); i.click(); }

let enr = null;
const enregistrer = proteger(async (ligneId) => {
  lecteur.ouvrir(); const ctx = lecteur.ctx; await ctx.resume(); let flux; try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { return dire('Le micro n’est pas accessible. Autorise-le dans le navigateur.', true); }
  if (!ctx.prise) { await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([`registerProcessor('prise',class extends AudioWorkletProcessor{process(e){if(e[0][0])this.port.postMessage([currentTime,e[0][0].slice()]);return true}})`], { type: 'text/javascript' }))); ctx.prise = true; }
  const l = etat.P.paroles.find((x) => x.id === ligneId), v = etat.P.vitesse, debut = l ? Math.max(0, zone(l)[0] - Math.max(2, mesure(etat.P))) : S.temps(), fin = l ? zone(l)[1] + 0.6 : toile.sel?.[1] ?? Infinity, src = ctx.createMediaStreamSource(flux), n = new AudioWorkletNode(ctx, 'prise'), morceaux = []; let t0 = null;
  n.port.onmessage = ({ data: [t, x] }) => { t0 ??= t; morceaux.push(x); }; src.connect(n); const z = ctx.createGain(); z.gain.value = 0; n.connect(z).connect(ctx.destination);
  lecteur.boucle = null; $('#boucler').setAttribute('aria-pressed', false); const j = jouable(); await lecteur.jouer(l ? { ...j, pistes: j.pistes.map((p) => p.type === 'voix' ? { ...p, vol: p.vol - 60 } : p) } : j, debut); $('#lecture').textContent = 'Pause';
  const depart = lecteur.t0, lat = (ctx.outputLatency || 0) + (ctx.baseLatency || 0) + 0.012; let min;
  enr = { async stop() { if (!enr) return; enr = null; clearInterval(min); tache.fin(); n.disconnect(); src.disconnect(); flux.getTracks().forEach((t) => t.stop()); lecteur.arreter(); $('#lecture').textContent = 'Lecture'; volet();
    const N = morceaux.reduce((s, x) => s + x.length, 0); if (N < SR * 0.3) return dire('Rien n’a été enregistré.', true); const x = new Float32Array(N); let o = 0; for (const m of morceaux) { x.set(m, o); o += m.length; } let b = enSon(x, x); const avance = Math.max(0, depart + lat - t0);   // position, dans la prise, de l'instant « debut »
    if (v !== 1) { const { etirer } = await import('./etirer.js'); b = await etirer(b, 1 / v, 0); }
    if (l) { await ajouterPrise(l.id, 'Moi ' + (l.prises.filter((p) => p.nom.startsWith('Moi')).length + 1), b, avance * v + l.t0 - debut); ecouterLigne(etat.P.paroles.find((q) => q.id === l.id)); }
    else { const id = await ajouterSon(b), av = S.photo(), t = nouvellePiste('ajout', 'Micro'); t.clips.push(nouveauClip(id, debut, avance * v, b.duration - avance * v, { fi: 0.01, fo: 0.02 })); etat.P.pistes.push(t); toile.piste = t.id; await assurer(); S.valider(av, 'Enregistrement'); } } };
  tache.debut(l ? 'Chante la phrase quand elle arrive' : 'Enregistrement en cours', () => enr?.stop()); $('#tache-stop').textContent = 'Terminer'; volet();
  min = setInterval(() => { tache.etape(mmss(S.temps() / v)); if (S.temps() >= fin || !lecteur.joue) enr?.stop(); }, 80);
});

/* ---------- Versions et export ---------- */
async function version(nom, auto) { await stock.ecrire('versions', { id: uid(), projet: etat.P.id, nom, auto: !!auto, date: Date.now(), donnees: S.photo() }); }
const dialogueVersions = proteger(async () => {
  const l = (await stock.duProjet('versions', etat.P.id)).sort((a, b) => b.date - a.date), n = el('input', { type: 'text', placeholder: 'Refrain plus fort', 'aria-label': 'Nom de la version' });
  boite('Versions', [el('p', { class: 'note', textContent: 'Une version garde tout le montage tel quel. Le morceau d’origine, lui, n’est jamais modifié.' }), el('div', { class: 'rangee' }, el('div', { class: 'etire' }, n), bouton('Enregistrer cette version', async () => { await version(n.value.trim() || 'Version du ' + new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })); dialogueVersions(); }, { class: 'plein' })),
    el('div', { class: 'liste' }, l.map((v) => el('div', { class: 'boucle' }, el('span', { textContent: v.nom }), el('small', { textContent: new Date(v.date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) + (v.auto ? ' · automatique' : '') }), el('div', { class: 'rangee', style: 'grid-row:1/3;grid-column:2' }, bouton('Reprendre', async () => { const av = S.photo(); etat.P = { ...JSON.parse(v.donnees), nom: etat.P.nom }; $('#boite').close(); await assurer(); S.valider(av, 'Retour à « ' + v.nom + ' »'); dire('Version reprise. Annuler te ramène où tu étais.'); }), bouton('Effacer', async () => { await stock.effacer('versions', v.id); dialogueVersions(); }, { class: 'discret danger' }))))), l.length ? null : el('p', { class: 'note', textContent: 'Aucune version enregistrée.' })], [['Fermer']]);
});
function dialogueExport() {
  const s = toile.sel, voix = etat.P.pistes.some((t) => t.type === 'voix');
  boite('Exporter', [choix('quoi', [['mix', 'Morceau complet', 'Ce que tu entends, avec tes réglages.'], ...(voix ? [['instru', 'Instrumental', 'Tout sauf la voix.'], ['acap', 'A cappella', 'La voix seule, avec ses effets.']] : []), ['pistes', 'Pistes séparées', 'Une archive ZIP avec un fichier WAV par piste.']], 'mix'), el('div', { class: 'deux' }, el('label', { class: 'champ' }, 'Format', el('select', { id: 'format' }, el('option', { value: 'mp3', textContent: 'MP3 320 kbit/s' }), el('option', { value: 'wav', textContent: 'WAV 24 bits' }))), el('label', { class: 'champ' }, 'Finition du volume', el('select', { id: 'finition' }, [['-14', 'Streaming (−14 LUFS)'], ['-9', 'Fort, façon club (−9)'], ['non', 'Aucune']].map(([v, t]) => el('option', { value: v, textContent: t }))))), s ? el('label', { class: 'bascule' }, el('input', { type: 'checkbox', id: 'passage' }), ` Seulement la sélection (${mmss(s[0])} à ${mmss(s[1])})`) : null], [['Annuler'], ['Exporter', () => { const o = { quoi: coche('quoi'), format: $('#format').value, fin: $('#finition').value, passage: $('#passage')?.checked && s }; setTimeout(() => exporter(o)); }, true]]);
}
const exporter = proteger(async ({ quoi, format, fin, passage }) => {
  const P = etat.P, nom = X.nomFichier(P.nom), bornes = passage ? { de: passage[0], a: passage[1] } : { queue: P.pistes.some((t) => t.fx.reverb || t.fx.echo) ? 2.5 : 0.1 }; tache.debut('Export'); await new Promise((r) => setTimeout(r, 30));
  try {
    if (quoi === 'pistes') { const f = []; for (const [i, t] of P.pistes.entries()) { tache.etape(t.nom, i / P.pistes.length); f.push({ nom: `${String(i + 1).padStart(2, '0')} ${X.nomFichier(t.nom)}.wav`, blob: X.wav(await rendre(P, son, { filtre: (q) => q.id === t.id, ...bornes })) }); } return X.telecharger(await X.zip(f), `${nom} (pistes).zip`); }
    const voix = (t) => t.type === 'voix', b = await rendre(P, son, { filtre: quoi === 'instru' ? (t) => !voix(t) && !t.muet : quoi === 'acap' ? voix : undefined, ...bornes }); let m = 0; for (let c = 0; c < 2; c++) for (const v of b.getChannelData(c)) m = Math.max(m, Math.abs(v)); if (m < 1e-5) throw new Error('Il n’y a rien à entendre dans cet export. Vérifie les boutons Muet et Solo.');
    let r = null; if (fin !== 'non') { tache.etape('Finition du volume'); await new Promise((q) => setTimeout(q, 30)); r = finir(b, A.lufs, +fin); } else if (m > 0.999) for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] *= 0.98 / m; }
    const blob = format === 'wav' ? X.wav(b) : await X.mp3(b, (p) => tache.etape('Écriture du MP3', p)), suf = { mix: '', instru: ' (instrumental)', acap: ' (a cappella)' }[quoi]; X.telecharger(blob, `${nom}${suf}.${format}`); dire('Fichier enregistré dans tes téléchargements' + (r ? `, à ${r.apres.toFixed(1).replace('.', ',')} LUFS.` : '.'));
  } finally { tache.fin(); }
});

/* ---------- Transport, outils, clavier ---------- */
async function jouer(de) { await assurer(); await lecteur.jouer(jouable(), de); $('#lecture').textContent = 'Pause'; }
const basculeLecture = () => { if (lecteur.joue) { lecteur.arreter(); $('#lecture').textContent = 'Lecture'; toile.dessiner(); } else jouer(); };
function afficherTemps() { if (!etat.P) return; const t = S.temps(), P = etat.P, k = Math.floor((t - P.decalage) / (60 / P.bpm) + 1e-3); $('#temps').textContent = mmss(t / P.vitesse); $('#position').textContent = k < 0 ? 'Levée' : `Mesure ${Math.floor(k / 4) + 1}, temps ${(k % 4) + 1}`; }
const vu = $('#vu').getContext('2d'), td = new Float32Array(1024), ret = [0, 0];
(function battre() { requestAnimationFrame(battre); if (!etat.P || $('#studio').hidden) return; if (lecteur.joue) { if (etat.original) lecteur.p = jouable(); afficherTemps(); if (!toile.geste) toile.suivre(S.temps()); toile.dessiner(); const t = S.temps(), l = etat.P.paroles.find((x) => t >= x.t0 - 0.05 && t < x.t1 + 0.1); if (etat.volet === 'paroles') for (const v of $$('.vers')) v.classList.toggle('ici', v.dataset.id === l?.id); } vu.clearRect(0, 0, 120, 24); for (let c = 0; c < 2; c++) { let m = 0; if (lecteur.joue) { lecteur.an[c].getFloatTimeDomainData(td); for (const v of td) m = Math.max(m, Math.abs(v)); } ret[c] = Math.max(m, ret[c] * 0.9); const x = Math.max(0, 1 + Math.log10(ret[c] + 1e-6) * 20 / 48) * 120; vu.fillStyle = '#222d33'; vu.fillRect(0, 4 + c * 9, 120, 6); vu.fillStyle = ret[c] > 0.93 ? '#e8705c' : '#ff9d4d'; vu.fillRect(0, 4 + c * 9, x, 6); } })();
const besoinSel = () => { if (toile.sel) return toile.sel; dire('Sélectionne d’abord un passage : glisse sur une piste.'); return null; };
const outils = {
  couper() { const t = etat.P.pistes.find((p) => p.id === toile.piste); if (t) modifier('Coupe', () => { for (const x of toile.sel || [S.temps()]) M.couperPiste(t, x); }); },
  supprimer() { const t = etat.P.pistes.find((p) => p.id === toile.piste); if (!t) return; if (toile.sel) modifier('Effacement', () => { const [a, b] = toile.sel; M.extraire(t, a, b); M.souder(t, a); M.souder(t, b); }); else if (toile.clip) modifier('Clip effacé', () => { t.clips = t.clips.filter((c) => c.id !== toile.clip); }); else dire('Sélectionne un passage ou un clip.'); },
  dupliquer() { const t = etat.P.pistes.find((p) => p.id === toile.piste), s = toile.sel || (() => { const c = t?.clips.find((x) => x.id === toile.clip); return c && [c.debut, finClip(c)]; })(); if (!t || !s) return besoinSel(); const [a, b] = s, d = b - a; modifier('Copie du passage', () => { const copie = JSON.parse(JSON.stringify(t)), f = M.extraire(copie, a, b); M.extraire(t, b, b + d); t.clips.push(...f.map((c) => ({ ...c, id: uid(), debut: c.debut + d }))); M.souder(t, b); M.souder(t, b + d); }); if (toile.sel) { toile.sel = [b, b + d]; S.surSelection(); toile.dessiner(); } },
  repeter() { const s = besoinSel(); if (s) modifier('Passage répété', (P) => M.repeter(P, s[0], s[1], 1)); },
  retirer() { const s = besoinSel(); if (s) { modifier('Passage retiré', (P) => M.retirer(P, s[0], s[1])); toile.sel = null; S.surSelection(); S.aller(s[0]); } },
  moins: () => toile.zoomer(1 / 1.5), plus: () => toile.zoomer(1.5), tout: () => toile.toutVoir(),
};
$$('#outils [data-o]').forEach((b) => b.addEventListener('click', () => outils[b.dataset.o]()));
$('#aimant').onchange = (e) => { toile.aimant = e.target.checked; };
$('#lecture').onclick = basculeLecture; $('#debut').onclick = () => { S.aller(lecteur.boucle?.[0] ?? 0); toile.df.scrollLeft = 0; };
const basculeBoucle = () => { if (lecteur.boucle) lecteur.boucle = null; else { const s = besoinSel(); if (!s) return; lecteur.boucle = [...s]; } $('#boucler').setAttribute('aria-pressed', !!lecteur.boucle); relancer(); toile.dessiner(); };
$('#boucler').onclick = basculeBoucle;
$('#ab').onclick = () => { etat.original = !etat.original; $('#ab').setAttribute('aria-pressed', etat.original); relancer(); if (etat.original) dire('Tu écoutes le morceau d’origine.'); };
$('#annuler').onclick = () => voyager(passe, futur); $('#refaire').onclick = () => voyager(futur, passe);
$('#versions').onclick = dialogueVersions; $('#exporter').onclick = dialogueExport; $('#retour').onclick = proteger(accueil);
$('#titre').onchange = (e) => { etat.P.nom = e.target.value.trim() || etat.P.nom; e.target.value = etat.P.nom; sauver(); };
$$('.onglets button').forEach((b) => { b.onclick = () => ouvrirVolet(b.dataset.v); });
$('#tache-stop').onclick = () => { $('#tache-stop').textContent = 'Arrêter'; tache.stop?.(); };
addEventListener('keydown', (e) => {
  if (!etat.P || $('#boite').open || e.target.closest('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea,select')) return; const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  const f = c && k === 'z' && !e.shiftKey ? $('#annuler').onclick : c && (k === 'y' || (k === 'z' && e.shiftKey)) ? $('#refaire').onclick : c && k === 'd' ? outils.dupliquer : c ? null : k === ' ' ? basculeLecture : k === 's' ? outils.couper : k === 'delete' || k === 'backspace' ? outils.supprimer : k === 'l' ? basculeBoucle : k === 'home' ? $('#debut').onclick : k === '+' || k === '=' ? outils.plus : k === '-' ? outils.moins : k === 'escape' ? () => { toile.sel = null; S.surSelection(); toile.dessiner(); } : k === 'arrowleft' || k === 'arrowright' ? (e.target.type === 'range' ? null : () => S.aller(S.temps() + (k === 'arrowleft' ? -1 : 1) * 60 / etat.P.bpm)) : null;
  if (f) { e.preventDefault(); if (k === ' ') document.activeElement?.blur?.(); f(); }
});
$('#choisir').onclick = () => choisirFichiers(importer); $('#vierge').onclick = dialogueVierge;
toile.surDepot = (id, t) => poserSon(id, t);
for (const t of ['dragover', 'dragenter']) addEventListener(t, (e) => { e.preventDefault(); if (!e.dataTransfer?.types.includes('text/x-son')) $('#depot').classList.add('survol'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('#depot').classList.remove('survol'); });
addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.types.includes('text/x-son')) return; $('#depot').classList.remove('survol'); const f = [...e.dataTransfer.files]; if (!f.length) return; if (etat.P) ajouterFichiers(f); else importer(f); });
addEventListener('beforeunload', () => { if (etat.P) sauverMaintenant(); });
document.fonts?.ready.then(() => toile.dessiner());
async function sonde() { const v = IA.etat.vu; if (etat.P && !document.hidden && (localStorage.getItem('studio-ia') || IA.etat.vu)) { await IA.sonder(); if (IA.etat.vu) localStorage.setItem('studio-ia', '1'); if (v !== IA.etat.vu && !document.activeElement?.closest('textarea')) volet(); } }
setInterval(sonde, 6000);
navigator.storage?.persist?.(); if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('sans-sw')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { if (!crossOriginIsolated && !etat.P && !sessionStorage.getItem('isole')) { sessionStorage.setItem('isole', '1'); location.reload(); } }).catch(() => {});
Object.assign(window, { studio: { separer, etat, S, sons, derives, lecteur, toile, modifier, importer, lancerSeparation, transcrire, versionSuno, allonger, poserSon, creerVierge, changerVierge, ranger, lirePerso, ecouter, vueSons, changerTempo, exporter, activer, prisesIA, zoneMots, difference, dejaChantes, reprendreMot, outils, rendre: (o) => rendre(etat.P, son, o), IA, volet } });
lirePerso().catch(() => {});
accueil().then(signalerInterruption);
