import { $, $$, el, mmss, duree, dire, curseur, boite, choix, coche, tache } from './ui.js';
import * as M from './projet.js';
import { TYPES, FX0, uid, nouvellePiste, nouveauClip, finClip, finProjet, mesure } from './projet.js';
import { Lecteur, rendre, finir, audible, couleur, SR } from './audio.js';
import * as A from './analyse.js';
import { BOUCLES, genererBoucle } from './boucles.js';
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
  choisirLigne(id, voir) { etat.ligne = id; const l = etat.P.paroles.find((x) => x.id === id); if (l) S.aller(Math.max(0, l.t0 - 0.05)); if (voir) ouvrirVolet('paroles'); else volet(); toile.dessiner(); $('.vers.choisi')?.scrollIntoView({ block: 'nearest' }); },
  surSelection() { const s = toile.sel; $('#info-selection').textContent = s ? `${mmss(s[0])} à ${mmss(s[1])} · ${((s[1] - s[0]) / mesure(etat.P)).toFixed(1).replace('.0', '').replace('.', ',')} mesures` : ''; if (lecteur.boucle) { lecteur.boucle = s ? [...s] : null; $('#boucler').setAttribute('aria-pressed', !!s); lecteur.relancer(etat.P); } },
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
const jouable = () => etat.original ? { ...etat.P, vitesse: 1, semis: 0, pistes: [{ ...nouvellePiste('mix'), clips: [nouveauClip(etat.P.original, 0, 0, sons.get(etat.P.original).duration)] }] } : etat.P;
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
function montrerStudio() { $('#accueil').hidden = true; $('#studio').hidden = false; $('#titre').value = etat.P.nom; document.title = etat.P.nom + ' – Studio ResoniX'; lecteur.boucle = null; lecteur.pos = 0; etat.ligne = null; etat.original = false; $('#ab').setAttribute('aria-pressed', false); toile.sel = null; toile.piste = etat.P.pistes[0]?.id; S.surSelection(); toile.tailler(); toile.toutVoir(); apres(false); afficherTemps(); }
const ouvrir = proteger(async (id) => { tache.debut('Ouverture du projet'); try { const p = await stock.lire('projets', id), l = await stock.duProjet('sons', id); sons.clear(); derives.clear(); for (const s of l) sons.set(s.id, stock.decoder(s)); etat.P = p; passe.length = futur.length = 0; } finally { tache.fin(); } await assurer(); montrerStudio(); });
async function accueil() { if (etat.P) { lecteur.arreter(); $('#lecture').textContent = 'Lecture'; clearTimeout(minuteurSauve); await sauverMaintenant(); await menage(); etat.P = null; sons.clear(); derives.clear(); } document.title = 'Studio ResoniX'; $('#studio').hidden = true; $('#accueil').hidden = false; const l = (await stock.tout('projets')).sort((a, b) => (b.modifie || 0) - (a.modifie || 0)); $('#mes-projets').hidden = !l.length;
  $('#liste-projets').replaceChildren(...l.map((p) => el('li', {}, el('button', { class: 'ouvrir', textContent: p.nom, onclick: () => ouvrir(p.id) }), el('span', { textContent: new Date(p.modifie || p.cree).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' · ' + mmss(finProjet(p), 0) }), el('button', { class: 'discret danger', textContent: 'Supprimer', onclick: () => boite('Supprimer ce projet ?', el('p', { textContent: `« ${p.nom} », ses pistes et ses versions seront effacés de cet ordinateur. Les fichiers que tu as exportés restent intacts.` }), [['Garder'], ['Supprimer le projet', async () => { await stock.effacerProjet(p.id); accueil(); }]]) })))); }
// Les sons qui ne servent plus ni au projet ni à une version sont effacés à la fermeture
async function menage() { const v = await stock.duProjet('versions', etat.P.id), txt = S.photo() + v.map((x) => x.donnees).join(''); for (const id of sons.keys()) if (!txt.includes(id)) await stock.effacer('sons', id); }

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
      c ? section('Clip choisi', curseur('Niveau', { min: -24, max: 12, pas: 0.5, val: c.gain, fmt: db, sur: (v) => { avant ??= S.photo(); c.gain = v; toile.dessiner(); }, fin: finReg }), curseur('Fondu d’entrée', { min: 0, max: Math.min(12, c.duree / 2), pas: 0.05, val: c.fi, fmt: (v) => v.toFixed(1).replace('.', ',') + ' s', sur: (v) => { avant ??= S.photo(); c.fi = v; toile.dessiner(); }, fin: finReg }), curseur('Fondu de sortie', { min: 0, max: Math.min(12, c.duree / 2), pas: 0.05, val: c.fo, fmt: (v) => v.toFixed(1).replace('.', ',') + ' s', sur: (v) => { avant ??= S.photo(); c.fo = v; toile.dessiner(); }, fin: finReg }), bouton('Caler ce son sur le tempo du morceau', () => calerAuTempo(t.id, c.id))) : null,
      section('Cette piste', el('div', { class: 'rangee' }, bouton('Monter', () => bouger(t.id, -1)), bouton('Descendre', () => bouger(t.id, 1)), bouton('Copier la piste', () => modifier('Copie de piste', (P) => { const q = JSON.parse(JSON.stringify(t)); q.id = uid(); q.nom += ' (copie)'; q.clips.forEach((x) => { x.id = uid(); }); P.pistes.splice(P.pistes.indexOf(t) + 1, 0, q); })), bouton('Supprimer', () => modifier('Suppression de ' + t.nom, (P) => { P.pistes = P.pistes.filter((p) => p !== t); }), { class: 'danger' })), t.type === 'instruments' || t.type === 'ajout' ? bouton('Séparer cette piste…', () => lancerSeparation(TEL || TABLETTE ? 'quatre' : 'six', t.id)) : null),
    ];
  },
  paroles() {
    const P = etat.P, l = P.paroles;
    if (!l.length) return [section('Paroles', el('p', { textContent: 'Le studio écoute la voix, écrit les paroles et les cale au mot près. Tu pourras ensuite changer une phrase.' }), el('label', { class: 'champ' }, 'Langue du chant', langues()), bouton('Écrire les paroles', () => transcrire(), { class: 'plein' })), section('Tu as déjà le texte ?', el('p', { class: 'note', textContent: 'Colle les paroles de Suno : le calage sera le même, mais le texte sera exact.' }), el('textarea', { id: 'texte-suno', rows: 8, 'aria-label': 'Paroles de Suno' }), bouton('Caler ce texte', () => transcrire($('#texte-suno').value)))];
    const modif = l.filter((x) => x.nouveau && x.nouveau !== x.texte);
    return [section('', el('p', { class: 'note', textContent: 'Touche une phrase pour la réécrire.' }), el('div', { class: 'liste' }, l.flatMap((v) => [el('button', { class: `vers${v.id === etat.ligne ? ' choisi' : ''}${v.active || (v.nouveau && v.nouveau !== v.texte) ? ' change' : ''}`, 'data-id': v.id, onclick: () => S.choisirLigne(v.id) }, el('time', { textContent: mmss(v.t0 / P.vitesse, 0) }), el('span', { textContent: v.nouveau || v.texte })), v.id === etat.ligne ? edition(v) : null]))),
      modif.length ? section(`${modif.length} phrase${modif.length > 1 ? 's' : ''} réécrite${modif.length > 1 ? 's' : ''}`, bouton('Faire chanter par Suno…', dialogueSuno, { class: 'plein' }), el('p', { class: 'note', textContent: 'Une seule version Suno suffit pour toutes tes phrases.' })) : null,
      section('', el('div', { class: 'rangee' }, bouton('Copier toutes les paroles', () => { navigator.clipboard.writeText(texteComplet()); dire('Paroles copiées.'); }), bouton('Recommencer…', () => boite('Refaire les paroles ?', el('p', { textContent: 'Les phrases et leurs prises seront oubliées. Le son de la voix ne change pas, et tu peux annuler.' }), [['Garder'], ['Refaire', () => { modifier('Paroles effacées', (p) => { p.paroles = []; }); }]])))) ];
  },
  instruments() {
    const s = toile.sel, ou = s ? `de ${mmss(s[0])} à ${mmss(s[1])}` : 'sur tout le morceau', fam = [...new Set(BOUCLES.map((b) => b.famille))];
    return [
      section('Tes sons', el('div', { class: 'rangee' }, bouton('Importer un son…', () => choisirFichiers(ajouterFichiers)), bouton(enr ? 'Arrêter l’enregistrement' : 'Enregistrer au micro', () => enr ? enr.stop() : enregistrer(), enr ? { 'aria-pressed': 'true' } : {})), el('p', { class: 'note', textContent: 'Au micro : mets un casque, sinon la musique sera reprise dans l’enregistrement.' })),
      section('Instruments intégrés', el('p', { class: 'note', textContent: `Joués au tempo et sur les accords du morceau, ${ou}. Sélectionne un passage sur la frise pour choisir l’endroit.` }), fam.map((f) => el('div', { class: 'liste' }, el('b', { class: 'note', textContent: f }), BOUCLES.filter((b) => b.famille === f).map((b) => el('div', { class: 'boucle' }, el('span', { textContent: b.nom }), el('small', { textContent: b.info }), bouton('Ajouter', () => ajouterBoucle(b))))))),
      section('Instrument joué par l’IA', etatMoteur(), el('p', { class: 'note', textContent: `Une IA écoute ton morceau et joue une piste en plus, ${s ? ou : 'sur le passage sélectionné'}.` }), el('label', { class: 'champ' }, 'Instrument', el('select', { id: 'ia-inst' }, IA.INSTRUMENTS.map(([v, n]) => el('option', { value: v, textContent: n })))), el('label', { class: 'champ' }, 'Style (en anglais de préférence)', el('input', { type: 'text', id: 'ia-style', placeholder: 'warm analog synth lead, 80s, dark' })), bouton('Jouer cette piste', instrumentIA, { disabled: !IA.etat.vu })),
    ];
  },
  morceau() {
    const P = etat.P, voix = P.pistes.find((t) => t.type === 'voix'), bpm = el('input', { type: 'number', min: 40, max: 240, step: 0.1, value: +(P.bpm * P.vitesse).toFixed(1) }), dem = el('input', { type: 'number', min: -12, max: 12, step: 1, value: P.semis });
    const intro = voix && debutVoix(), cible = el('input', { type: 'number', min: 5, max: 90, value: 22 });
    const ton = P.ton && { ...P.ton, tonique: (P.ton.tonique + P.semis + 120) % 12 };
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
function recaler(bpm, zero) { modifier('Repères du tempo', (P) => { P.bpm = Math.round(bpm * 100) / 100; if (zero !== undefined) P.decalage = zero; P.decalage = ((P.decalage % mesure(P)) + mesure(P)) % mesure(P); const h = A.harmonie(A.mono(sons.get(P.original)), SR, P.bpm, P.decalage); P.accords = h.accords; }); }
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
function edition(l) {
  const t = el('textarea', { value: l.nouveau || l.texte, rows: 2, 'aria-label': 'Nouvelle phrase', spellcheck: true }), n0 = syllabes(l.texte), s = el('p', { class: 'syll' });
  const compter = () => { const n = syllabes(t.value), d = n - n0; s.textContent = `${n} syllabes, ${n0} à l’origine` + (Math.abs(d) > 2 ? (d > 0 ? ' : trop long, le chanteur va se presser.' : ' : court, il va étirer des mots.') : '.'); s.className = 'syll' + (Math.abs(d) > 2 ? ' trop' : ''); }; compter(); t.oninput = compter;
  const garder = () => { const v = t.value.trim().replace(/\s+/g, ' '); if (v && v !== (l.nouveau || l.texte)) modifier('Phrase réécrite', () => { l.nouveau = v === l.texte ? null : v; }); return etat.P.paroles.find((x) => x.id === l.id); };
  t.onchange = garder;
  return el('div', { class: 'edition' }, t, s,
    el('div', { class: 'rangee' }, bouton('Réécouter la phrase', () => ecouterLigne(l)), bouton('Chanter au micro', () => { const x = garder(); enregistrer(x.id); })),
    el('div', { class: 'rangee' }, bouton('Faire chanter par l’IA du PC', () => { const x = garder(); prisesIA(x.id); }, { class: 'plein', disabled: !IA.etat.vu }), el('select', { id: 'methode', 'aria-label': 'Méthode', style: 'width:auto;flex:1' }, el('option', { value: 'repaint', textContent: 'Phrase rechantée' }), el('option', { value: 'flow', textContent: 'Même mélodie (essai)' }))), etatMoteur(),
    l.prises.length ? el('div', {}, el('p', { class: 'note', textContent: 'Version entendue' }), el('div', { class: 'prises' }, bouton('Origine', () => activer(l.id, null), { 'aria-pressed': String(!l.active) }), l.prises.map((p) => bouton(p.nom + (p.note != null ? ` · ${Math.round(p.note * 100)} % compris` : ''), () => activer(l.id, p.id), { 'aria-pressed': String(l.active === p.id) })))) : null,
    l.active ? curseur('Décalage', { min: -300, max: 300, pas: 5, val: Math.round((l.prises.find((p) => p.id === l.active)?.glisse || 0) * 1000), fmt: (v) => v + ' ms', fin: (v) => { const p = etat.P.paroles.find((x) => x.id === l.id).prises.find((q) => q.id === l.active); activer(l.id, p.id, v / 1000); } }) : null);
}
function ecouterLigne(l) { const [a, b] = zone(l); lecteur.boucle = [Math.max(0, a - 0.4), b + 0.4]; toile.sel = [...lecteur.boucle]; $('#boucler').setAttribute('aria-pressed', true); S.surSelection(); jouer(lecteur.boucle[0]); }
function activer(ligneId, priseId, glisse) {
  modifier(priseId ? 'Prise choisie' : 'Voix d’origine', (P) => {
    const l = P.paroles.find((x) => x.id === ligneId), t = P.pistes.find((p) => p.type === 'voix'); if (!t) return; const [a, b] = l.zone ? [l.t0 + l.zone[0], l.t0 + l.zone[1]] : zone(l);
    if (!l.base) { const c = JSON.parse(JSON.stringify(t)), f = M.extraire(c, a, b); l.base = f.map((x) => ({ ...x, debut: x.debut - l.t0 })); l.zone = [a - l.t0, b - l.t0]; }
    // Retire d'abord la prise en place, fondus compris
    M.extraire(t, a, b); t.clips = t.clips.filter((c) => !(l.prises.some((x) => x.src === c.src) && c.debut > a - 0.06 && finClip(c) < b + 0.06));
    if (!priseId) { t.clips.push(...l.base.map((x) => ({ ...x, id: uid(), debut: x.debut + l.t0 }))); M.souder(t, a); M.souder(t, b); l.active = null; return; }
    const p = l.prises.find((x) => x.id === priseId); if (glisse !== undefined) p.glisse = glisse; l.active = priseId; M.poser(t, a, b, p.src, Math.max(0, p.dans + (a - l.t0) - (p.glisse || 0)), { nom: p.nom, gain: p.gain || 0 });
  });
}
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
  boite('Faire chanter par Suno', [el('p', { textContent: 'C’est la voie la plus fidèle pour un morceau né sur Suno : la mélodie et le timbre restent les mêmes.' }), el('ol', {}, el('li', { textContent: 'Ouvre ton morceau sur Suno : les trois points, puis Edit Lyrics.' }), el('li', { textContent: 'Colle les nouvelles paroles. Elles sont déjà copiées. Pense à remettre les repères [Verse] et [Chorus] si tu en avais.' }), el('li', { textContent: 'Télécharge la version obtenue, puis dépose-la ici.' })), el('p', { class: 'note', textContent: 'Le studio en extrait la voix et ne remplace que tes phrases réécrites. Tes pistes et tes réglages restent en place.' }), el('div', { class: 'rangee' }, bouton('Ouvrir Suno', () => window.open('https://suno.com/me', '_blank', 'noopener')), bouton('Recopier les paroles', () => { navigator.clipboard.writeText(texteComplet()); dire('Paroles copiées.'); }))], [['Fermer'], ['Choisir la version de Suno…', () => { choisirFichiers((f) => versionSuno(f[0])); }, true]]);
}
const versionSuno = proteger(async (f) => {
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
const ajouterBoucle = proteger(async (b) => {
  const P = etat.P, m = mesure(P), a = toile.sel?.[0] ?? P.decalage, z = toile.sel?.[1] ?? finProjet(P), i0 = (a - P.decalage) / m, ac = [], n = Math.ceil((z - a) / m) + 1; const base = P.accords.length ? P.accords : [{ r: P.ton?.tonique ?? 9, min: P.ton?.mineur ?? true }];
  const vers = carteAccords(); for (let i = 0; i < n; i++) ac.push(base[Math.max(0, Math.min(base.length - 1, vers(P.decalage + (Math.floor(i0 + 0.02) + i + 0.5) * m)))]);
  tache.debut(b.nom); let src; try { src = await ajouterSon(await genererBoucle(b.id, { bpm: P.bpm, accords: ac, ton: P.ton, duree: z - a })); if (cleDerive(src, 'ajout')) { /* calculé par assurer */ } } finally { tache.fin(); }
  const av = S.photo(), t = nouvellePiste(b.famille === 'Batterie' ? 'batterie' : 'ajout', b.nom); t.couleur = TYPES.ajout.couleur; t.vol = -6; t.clips.push(nouveauClip(src, a, 0, z - a, { fi: 0.002, fo: 0.02 })); P.pistes.push(t); toile.piste = t.id; await assurer(); S.valider(av, b.nom);
});
// Après un montage, retrouve quelle mesure du morceau d'origine joue à l'instant t
function carteAccords() { const P = etat.P, m = mesure(P), t = P.pistes.find((p) => ['basse', 'instruments', 'mix', 'piano', 'guitare'].includes(p.type) && p.clips.length); return (x) => { const c = t?.clips.find((q) => x >= q.debut && x < finClip(q)); return Math.floor(((c ? c.dans + x - c.debut : x) - P.decalage) / m); }; }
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
$('#choisir').onclick = () => choisirFichiers(importer);
for (const t of ['dragover', 'dragenter']) addEventListener(t, (e) => { e.preventDefault(); $('#depot').classList.add('survol'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('#depot').classList.remove('survol'); });
addEventListener('drop', (e) => { e.preventDefault(); $('#depot').classList.remove('survol'); const f = [...e.dataTransfer.files]; if (!f.length) return; if (etat.P) ajouterFichiers(f); else importer(f); });
addEventListener('beforeunload', () => { if (etat.P) sauverMaintenant(); });
document.fonts?.ready.then(() => toile.dessiner());
async function sonde() { const v = IA.etat.vu; if (etat.P && !document.hidden && (localStorage.getItem('studio-ia') || IA.etat.vu)) { await IA.sonder(); if (IA.etat.vu) localStorage.setItem('studio-ia', '1'); if (v !== IA.etat.vu && !document.activeElement?.closest('textarea')) volet(); } }
setInterval(sonde, 6000);
navigator.storage?.persist?.(); if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('sans-sw')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { if (!crossOriginIsolated && !etat.P && !sessionStorage.getItem('isole')) { sessionStorage.setItem('isole', '1'); location.reload(); } }).catch(() => {});
Object.assign(window, { studio: { separer, etat, S, sons, derives, lecteur, toile, modifier, importer, lancerSeparation, transcrire, versionSuno, allonger, ajouterBoucle, changerTempo, exporter, activer, prisesIA, outils, rendre: (o) => rendre(etat.P, son, o), IA, volet } });
accueil().then(signalerInterruption);
