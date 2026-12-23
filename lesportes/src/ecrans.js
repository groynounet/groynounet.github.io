// Écrans ajoutés : choix de classe, arbre de talents, héros, quêtes, grand miroir, mode admin.
import * as L from './loot.js';
import { CLASSES, SK, FAMILLES, NOEUDS, rang, dansBranche, pointsLibres, peutPrendre, apprises, place, nomClasse } from './classes.js';
import { icone, icPassif } from './icones.js';
import { CHAPITRES, QUETES, NOMS, PORTES } from './histoire.js';
import { FLEAUX, ECHOS, nivEcho, conseil } from './game.js';
const $ = (s) => document.querySelector(s), val = (p, r) => p[1].replace('#', Object.values(p[2])[0] * Math.max(1, r)), DIF = ['', 'Facile à prendre en main', 'Demande un peu de technique', 'Pour joueurs patients'];
export const BOSS_NOM = { cerf: 'le Cerf-Roi', peager: 'le Péager', veuve: 'la Veuve aux Corbeaux', vase: 'la Mère des Vases', batisseur: 'le Bâtisseur', reflet: 'ton Reflet', sansseuil: 'le Sans-Seuil' };
const ICE = $('#cAtt span').innerHTML, MAJ = (t) => t[0].toUpperCase() + t.slice(1);

// Le code admin n'est pas dans le jeu : seulement son empreinte
const SEL = 'd2dc0bf18835acbbc22b7c65', EMP = 'b98474a9863f44ce8dd12346ccf342ba317bc6656704f29b52d01926f4711d1f';
async function bonCode(c) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(c.toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(SEL.match(/../g), (x) => parseInt(x, 16)), iterations: 600000 }, k, 256); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('') === EMP; }
export const ecrans = {
  codeAdmin(msg = '') {
    this.verrou = true; this.ouvre(`<div class="tete"><h2>Accès réservé</h2><button class="ferme" data-a="hretour">Fermer</button></div><p>${msg || 'Entre ton code.'}</p><input id="codeA" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="12" aria-label="Code"><div class="bas"><button class="prim" data-a="codeok">Valider</button></div>`, 'dessus'); const i = $('#codeA'); for (const k of ['keydown', 'keyup']) i.addEventListener(k, (e) => { e.stopPropagation(); if (k === 'keydown' && e.key === 'Enter') this.actionE('codeok'); }); i.focus();
  },
  /* --- titre et héros --- */
  titre(msg) {
    const { H, ADM } = this.j; $('#jouer').textContent = H.intro ? 'Continuer' : 'Jouer'; $('#version').textContent = msg || `Version d’essai 4.1${ADM.on ? ' · Admin' : ''}`;
    $('#heroT').innerHTML = H.classe ? `${nomClasse(H)}, niveau ${H.niv}` : ''; const b = $('#bHeros'); b.hidden = !H.classe; b.onclick = () => this.heros(true);
  },
  heros(titre) {
    this.verrou = !!titre; this.deTitre = titre; const c = (h) => h.vide ? `<div class="her vide"><div><b>Place libre</b></div><button data-a="hneuf" data-v="${h.i}">Nouveau héros</button></div>` : `<div class="her ${h.actif ? 'on' : ''}" style="--c:${h.classe ? CLASSES[h.classe].br[0].c : '#999'}"><i>${icone(h.classe ? SK[CLASSES[h.classe].br[0].s1].ic : 'p_deg')}</i><div><b>${h.classe ? nomClasse(h) : 'Sans classe'}</b><p>Niveau ${h.niv} · ${h.chap > CHAPITRES.length ? 'Histoire terminée' : 'Chapitre ' + h.chap}</p></div>${h.actif ? `<button data-a="${titre ? 'hjoue' : 'ferme'}" class="prim">Jouer</button>` : `<button data-a="hprend" data-v="${h.i}">Choisir</button>`}<button class="x" data-a="heff" data-v="${h.i}" aria-label="Effacer ce héros">${this.surH === h.i ? 'Sûr ?' : 'Effacer'}</button></div>`;
    this.ouvre(`<div class="tete"><h2>Mes héros</h2><button class="ferme" data-a="${titre ? 'hretour' : 'ferme'}">Fermer</button></div><div class="defile"><p>Chaque héros a son histoire, son sac et ses talents.</p>${this.j.heros().map(c).join('')}</div>`, 'plein dessus');
  },
  /* --- choix de la classe --- */
  classes(k, admin) {
    this.verrou = true; this.adminC = admin ?? this.adminC; k = k || this.cl || 'guerrier'; const neuf = k !== this.cl || !this.vuCl; this.cl = k; this.vuCl = 1; this.fille = this.fille || 0; const C = CLASSES[k]; if (neuf || this.vuF !== this.fille) { this.vuF = this.fille; this.j.apercu(k, this.fille); }
    this.ouvre(`<div class="tete"><div><h2>${this.fille ? C.fem : C.nom}</h2><small style="color:${C.br[0].c}">${C.acc}</small></div><div class="genre"><button data-a="gen" data-v="0" class="${this.fille ? '' : 'on'}">Homme</button><button data-a="gen" data-v="1" class="${this.fille ? 'on' : ''}">Femme</button></div></div>
      <div class="rgcl">${Object.keys(CLASSES).map((c) => `<button data-a="cl" data-v="${c}" class="${c === k ? 'on' : ''}" style="--c:${CLASSES[c].br[0].c}"><i>${icone(SK[CLASSES[c].br[0].s1].ic)}</i>${CLASSES[c].nom}</button>`).join('')}</div>
      <div class="defile"><p>${C.txt}</p><p class="gris">${DIF[C.dif]} · ${C.armes.map((a) => L.BASES.arme.find((b) => b.id === a).nom).join(', ')}</p>
      ${C.br.map((b) => `<div class="brc" style="--c:${b.c}"><b>${b.nom}</b>${[b.s1, b.s2].map((s) => `<div><i>${icone(SK[s].ic)}</i><p><strong>${SK[s].nom}</strong> ${SK[s].txt}</p></div>`).join('')}</div>`).join('')}</div>
      <div class="bas">${this.adminC ? '<button data-a="ferme">Annuler</button>' : ''}<button class="prim" data-a="clok">Jouer ${this.fille ? C.fem : C.nom}</button></div>`, 'classe', true); const e = this.p.querySelector('.rgcl .on'); if (e) e.scrollIntoView({ inline: 'center', block: 'nearest' });
  },
  /* --- arbre de talents --- */
  talents() {
    const { H } = this.j, C = CLASSES[H.classe]; if (!C) return '<p>Choisis d’abord une classe.</p>'; const pl = pointsLibres(H), sel = this.tal || [0, 's1'];
    const noeud = (b, [n, t, m, req]) => { const B = C.br[b], r = rang(H, b, n), ouvert = peutPrendre(H, b, n), dispo = dansBranche(H, b) >= req, i = n[1], ic = t === 'comp' || t === 'plus' ? SK[B['s' + i]].ic : t === 'passif' ? icPassif(B[n]) : 'cle'; return `<button class="no ${t} ${r ? 'pris' : ''} ${ouvert ? 'ouv' : ''} ${dispo ? '' : 'ferm'} ${sel[0] === b && sel[1] === n ? 'sel' : ''}" data-a="noeud" data-v="${b}:${n}" aria-label="${this.nomNoeud(C, b, n)}"><i>${icone(ic)}</i>${t === 'plus' ? '<u>+</u>' : m > 1 ? `<em>${r}/${m}</em>` : ''}</button>`; };
    const comps = H.comp.map((k, i) => `<div class="pc" ${k ? `style="--c:${C.br[place(H.classe, k)[0]].c}"` : ''}><i>${k ? icone(SK[k].ic) : i + 1}</i><span>${k ? SK[k].nom : 'Vide'}</span></div>`).join('');
    return `<div class="barre"><b class="${pl ? 'or' : ''}">${pl} point${pl > 1 ? 's' : ''} à placer</b><span class="sp"></span><button class="pt" data-a="treset">${this.surT ? 'Vraiment tout reprendre ?' : 'Tout reprendre'}</button></div><div class="pcs">${comps}</div>
      <div class="arbre">${C.br.map((B, b) => `<div class="br" style="--c:${B.c}"><h4>${B.nom}<small>${dansBranche(H, b)}</small></h4>${NOEUDS.map((n) => noeud(b, n)).join('')}</div>`).join('')}</div>${this.detail(C, ...sel)}`;
  },
  nomNoeud(C, b, n) { const B = C.br[b]; return n[0] === 's' ? SK[B[n]].nom : n[0] === 'u' ? SK[B['s' + n[1]]].nom + ' améliorée' : n === 'cle' ? B.cn : B[n][0]; },
  detail(C, b, n) {
    const { H } = this.j, B = C.br[b], d = NOEUDS.find((x) => x[0] === n), r = rang(H, b, n), t = d[1], S = t === 'comp' ? SK[B[n]] : t === 'plus' ? SK[B['s' + n[1]]] : null, manque = d[3] - dansBranche(H, b); let txt = '', sous = '';
    if (t === 'comp') { sous = `${FAMILLES[S.fam]} · recharge ${S.cd} s · rang ${r} sur 5`; txt = S.txt + (r && r < 5 ? ` Rang suivant : +15 % de dégâts.` : ''); } if (t === 'plus') { sous = 'Amélioration'; txt = S.up; } if (t === 'passif') { sous = `Passif · rang ${r} sur 3`; txt = r ? `${val(B[n], r)}${r < 3 ? `, puis ${val(B[n], r + 1)}` : ''}` : val(B[n], 1) + ' par rang'; } if (t === 'cle') { sous = 'Talent maître'; txt = B.ct; }
    const pris = t === 'comp' && r ? `<div class="pose"><span>Placer sur :</span>${[0, 1, 2].map((i) => `<button data-a="pose" data-v="${B[n]}:${i}" class="${H.comp[i] === B[n] ? 'on' : ''}">${i + 1}</button>`).join('')}</div>` : '', ok = peutPrendre(H, b, n);
    return `<div class="det" style="--c:${B.c}"><div class="dt"><div><b>${t === 'plus' ? S.nom + ' +' : this.nomNoeud(C, b, n)}</b><small>${sous}</small></div>${r < d[2] ? `<button class="prim" data-a="tprend" ${ok ? '' : 'disabled'}>${r ? 'Monter' : 'Apprendre'}</button>` : '<em>Au maximum</em>'}</div><p>${txt}</p>${manque > 0 ? `<p class="gris">Encore ${manque} point${manque > 1 ? 's' : ''} à placer dans ${B.nom}.</p>` : n[0] === 'u' && !rang(H, b, 's' + n[1]) ? '<p class="gris">Apprends d’abord la compétence.</p>' : ''}${pris}</div>`;
  },
  /* --- quêtes --- */
  quetes() {
    const { H } = this.j, c = this.j.chapitre(), e = this.j.etape(), l = QUETES.filter((q) => H.quetes[q.id] && !H.quetes[q.id].fini), f = QUETES.filter((q) => H.quetes[q.id]?.fini).length, a = QUETES.filter((q) => !H.quetes[q.id] && H.chap >= q.chap);
    this.ouvre(`${this.tete('Quêtes')}<div class="defile"><h3 class="sst">Histoire</h3>${c ? `<div class="qu on"><b>Chapitre ${c.n} · ${c.titre}</b><p>${e.q}</p></div>` : '<p>Terminée. Le grand miroir et les portes n’ont pas de fin.</p>'}
      <h3 class="sst">Habitants</h3>${l.map((q) => { const n = Math.min(q.n, H.quetes[q.id].n); return `<div class="qu ${n >= q.n ? 'on' : ''}"><b>${q.titre}</b><p>${q.q} : ${n} sur ${q.n}</p><u><i style="transform:scaleX(${n / q.n})"></i></u>${n >= q.n ? `<p class="plus">Va voir ${NOMS[q.pnj].split(',')[0]} au manoir</p>` : ''}</div>`; }).join('') || '<p>Aucune quête en cours.</p>'}${a.length ? `<p class="or">${[...new Set(a.map((q) => NOMS[q.pnj].split(',')[0]))].join(', ')} ${a.length > 1 ? 'ont' : 'a'} quelque chose à te demander.</p>` : ''}<p class="gris">${f} terminée${f > 1 ? 's' : ''} sur ${QUETES.length}</p></div>`, 'plein');
  },
  /* --- grand miroir --- */
  temps: (t) => (t ? `${Math.floor(t / 60)} min ${String(Math.floor(t % 60)).padStart(2, '0')} s` : 'aucun'),
  miroir(o) {
    this.om = o = o || this.om || 'defi'; const { H, S } = this.j, tab = (k, n) => `<button data-a="mir" data-v="${k}" class="${o === k ? 'on' : ''}">${n}</button>`; let c, bas = '';
    if (o === 'defi') { const d = this.j.defiSemaine(), E = L.ENSEMBLES[d.ens], pc = conseil(d.niv + 1); c = `<h3 class="sst">${PORTES[d.porte].nom}</h3><p>Bats ${d.tues} ennemis, puis le boss, le plus vite possible. Le miroir change dans ${d.reste} jour${d.reste > 1 ? 's' : ''}.</p>${d.fleaux.map((k) => `<div class="pouv" style="--c:#ff7a6a"><b>${FLEAUX[k].nom}</b> : ${FLEAUX[k].txt}</div>`).join('')}<table><tr><td>Boss</td><td>${MAJ(BOSS_NOM[PORTES[d.porte].boss])}</td></tr><tr><td>Puissance conseillée</td><td class="${S.puissance >= pc ? 'plus' : 'moins'}">${pc}</td></tr><tr><td>Ta puissance</td><td>${S.puissance}</td></tr><tr><td>Ton meilleur temps</td><td>${this.temps(H.defi.temps)}</td></tr></table><p><b style="color:${L.VERT}">Première victoire de la semaine :</b> 2 pièces de l’ensemble ${E.nom}, un légendaire, 80 éclats, un point de talent, et 12 % de chance de mythique. Ensuite, 1 pièce à chaque victoire.${H.defi.faits ? ' <b>Déjà obtenue.</b>' : ''}</p>`; bas = '<button class="prim" data-a="defi">Relever le défi</button>'; }
    else if (o === 'echo') { const B = Object.keys(ECHOS).filter((b) => H.decouv['boss_' + b] || H.echos[b] || CHAPITRES.some((x) => x.boss === b && H.chap > x.n) || (b === 'cerf' && H.nbBoss > 1)); c = `<p>Les boss que tu as vaincus reviennent, plus forts à chaque palier. Chaque victoire donne une pièce d’ensemble.</p>${B.map((b) => { const n = (H.echos[b] || 0) + 1, pc = conseil(nivEcho(b, n)); return `<div class="chap"><div><b>${MAJ(BOSS_NOM[b])}</b><p>Palier ${n} · puissance conseillée <b class="${S.puissance >= pc ? 'plus' : 'moins'}">${pc}</b></p></div>${n > 1 ? `<button data-a="echo" data-v="${b}:${n - 1}">Palier ${n - 1}</button>` : ''}<button class="prim" data-a="echo" data-v="${b}:${n}">Affronter</button></div>`; }).join('') || '<p>Bats d’abord un boss.</p>'}`; }
    else c = `<p>Cinq pièces par ensemble. Les bonus s’activent avec 2 et 4 pièces portées.</p>${Object.entries(L.ENSEMBLES).map(([k, E]) => `<div class="pouv" style="--c:${L.VERT}"><b>Ensemble ${E.nom}</b> (${S.ens[k] || 0} portée${(S.ens[k] || 0) > 1 ? 's' : ''})<br><span class="${(S.ens[k] || 0) >= 2 ? 'plus' : 'gris'}">2 pièces : ${E.t2}</span><br><span class="${(S.ens[k] || 0) >= 4 ? 'plus' : 'gris'}">4 pièces : ${E.t4}</span></div>`).join('')}`;
    this.ouvre(`${this.tete('Le grand miroir')}<div class="onglets large">${tab('defi', 'Défi')}${tab('echo', 'Boss renforcés')}${tab('ens', 'Ensembles')}</div><div class="defile">${c}</div>${bas ? `<div class="bas">${bas}</div>` : ''}`, 'plein');
  },
  /* --- mode admin --- */
  admin(o) {
    this.oa = o = o || this.oa || 'jeu'; const { H, ADM } = this.j, tab = (k, n) => `<button data-a="adm" data-v="${k}" class="${o === k ? 'on' : ''}">${n}</button>`, b = (n, a, v = '', on) => `<button class="pt ${on ? 'on' : ''}" data-a="ad" data-v="${a}|${v}">${n}</button>`; let c = '';
    if (o === 'jeu') c = `<div class="adg">${b('Invincible', 't', 'inv', ADM.inv)}${b('Un coup suffit', 't', 'tue', ADM.tue)}${b('Sans recharge', 't', 'cd', ADM.cd)}${b('Vitesse × 2', 't', 'vite', ADM.vite)}${b('Tout soigner', 'soin')}${b('Vaincre tout, boss compris', 'tuer')}</div><h3 class="sst">Héros : niveau ${H.niv}</h3><div class="adg">${b('Niveau −1', 'niv', -1)}${b('Niveau +1', 'niv', 1)}${b('Niveau +10', 'niv', 10)}${b('+10 talents', 'tal', 10)}${b('+500 éclats', 'eclats', 500)}${b('+9 clés', 'cles', 9)}${b('Changer de classe', 'classe')}</div>`;
    if (o === 'hist') c = `<h3 class="sst">Chapitre ${H.chap}, étape ${H.etape + 1}</h3><div class="adg">${CHAPITRES.map((x) => b('Chapitre ' + x.n, 'chap', x.n, H.chap === x.n)).join('')}${b('Histoire finie', 'chap', CHAPITRES.length + 1, H.chap > CHAPITRES.length)}${b('Passer l’étape', 'etape')}${b('Finir mes quêtes', 'quetes')}</div><h3 class="sst">Portes : rang ${H.rangMax}</h3><div class="adg">${b('Ouvrir les portes', 'portes')}${b('Rang +1', 'rang', 1)}${b('Rang +10', 'rang', 10)}${b('Nouveau défi', 'defi')}</div>`;
    if (o === 'lieu') c = `<h3 class="sst">Aller dans un lieu</h3><div class="adg">${b('Manoir', 'va', 'hall')}${CHAPITRES.map((x) => b(x.titre, 'va', 'h' + x.n)).join('')}${Object.keys(PORTES).map((p) => b(PORTES[p].nom, 'va', 'p' + p)).join('')}</div><h3 class="sst">Affronter un boss</h3><div class="adg">${Object.keys(ECHOS).map((x) => b(MAJ(BOSS_NOM[x]), 'va', 'e' + x)).join('')}</div>`;
    if (o === 'obj') c = `<h3 class="sst">Objet au hasard, niveau ${H.niv + 1}</h3><div class="adg">${L.RARETES.map((r) => b(`<span style="color:${r.coul}">${r.nom}</span>`, 'rar', r.id)).join('')}</div><h3 class="sst">Ensembles complets</h3><div class="adg">${Object.keys(L.ENSEMBLES).map((k) => b(MAJ(L.ENSEMBLES[k].nom), 'ens', k)).join('')}</div>${[['Mythiques', L.MYTHIQUES, 4], ['Trésors de boss', L.POUVOIRS_BOSS, 3], ['Légendaires de classe', Object.fromEntries(Object.entries(L.POUVOIRS_CLASSE).filter(([, p]) => p.cl === H.classe)), 3], ['Légendaires', L.POUVOIRS, 3]].map(([t, l, r]) => `<h3 class="sst">${t}</h3><div class="adg">${Object.keys(l).map((k) => b(`<span style="color:${L.RARETES[r].coul}">${MAJ(l[k].nom)}</span>`, 'pou', k + ':' + r)).join('')}</div>`).join('')}<div class="adg" style="margin-top:14px">${b('Codex complet', 'codex')}</div>`;
    this.ouvre(`${this.tete('Mode Admin')}<div class="onglets large">${tab('jeu', 'Héros')}${tab('hist', 'Histoire')}${tab('lieu', 'Lieux')}${tab('obj', 'Objets')}</div><div class="defile">${c}</div>`, 'plein');
  },
  actionAdmin(a, v) {
    const j = this.j, { H, ADM } = j; if (a === 't') { ADM[v] = !ADM[v]; j.ecrisAdm(); return this.admin(); } if (a === 'classe') return this.classes(H.classe, 1);
    if (a === 'va') { this.p.hidden = true; this.verrou = false; return j.entre(v === 'hall' ? { nom: 'hall' } : v[0] === 'h' ? { nom: 'histoire', chap: +v.slice(1) } : v[0] === 'p' ? { nom: 'porte', porte: v.slice(1), rang: Math.min(H.rang, H.rangMax) } : { nom: 'echo', boss: v.slice(1), n: 1 }); }
    if (a === 'rar') j.admin('objet', { rar: +v }); else if (a === 'ens') for (const s of ['casque', 'armure', 'gants', 'bottes', 'cape']) j.admin('objet', { rar: 3, opt: { ens: v, slot: s } }); else if (a === 'pou') { const [k, r] = v.split(':'); j.admin('objet', { rar: +r, opt: { pouvoir: k } }); } else { if (a === 'chap' || a === 'etape') { this.p.hidden = true; j.pauseJeu(false); } j.admin(a, v === '' ? undefined : +v); if (a === 'chap' || a === 'etape') { if ($('#dialogue').hidden && this.p.hidden && a === 'chap') this.admin('hist'); return; } }
    if (['rar', 'ens', 'pou'].includes(a)) this.prise('Ajouté au sac', '#ffe36a'); this.admin();
  },
  actionE(a, v) {
    const j = this.j, H = j.H;
    if (a === 'codeok') { const c = $('#codeA').value; bonCode(c).then((ok) => { if (!ok) return this.codeAdmin('Ce n’est pas le bon code.'); j.ADM.on = true; j.ecrisAdm(); this.verrou = false; this.p.hidden = true; this.titre('Mode Admin activé'); }); }
    if (a === 'cl') this.classes(v); if (a === 'gen') { this.fille = +v; this.classes(this.cl); } if (a === 'clok') { this.verrou = false; const adm = this.adminC; this.adminC = 0; j.apercu(null); j.choisitClasse(this.cl, this.fille); this.vuCl = 0; this.ferme(); this.icones(true); if (!adm) j.debut(); }
    if (a === 'noeud') { const [b, n] = v.split(':'); this.tal = [+b, n]; this.sac(); } if (a === 'tprend') { const [b, n] = this.tal || [0, 's1']; j.prendTalent(b, n); this.icones(true); this.sac(); } if (a === 'treset') { if (this.surT) { this.surT = 0; j.resetTalents(); this.icones(true); } else this.surT = 1; this.sac(); } else if (a !== 'noeud') this.surT = 0; if (a === 'pose') { const [k, i] = v.split(':'); j.placeComp(k, +i); this.icones(true); this.sac(); }
    if (a === 'quetes') this.quetes(); if (a === 'mir') this.miroir(v); if (a === 'defi') { this.p.hidden = true; j.entre({ nom: 'defi' }); } if (a === 'echo') { const [b, n] = v.split(':'); this.p.hidden = true; j.entre({ nom: 'echo', boss: b, n: +n }); }
    if (a === 'adm') this.admin(v); if (a === 'ad') { const i = v.indexOf('|'); this.actionAdmin(v.slice(0, i), v.slice(i + 1)); }
    if (a !== 'heff') this.surH = null; if (a === 'heros') this.heros(); if (a === 'hretour') { this.verrou = false; this.p.hidden = true; } if (a === 'hjoue') { this.verrou = false; this.p.hidden = true; $('#jouer').click(); }
    if (a === 'hprend' || a === 'hneuf') { const t = this.deTitre; j.prendHeros(+v); this.r = 1; this.icones(true); this.titre(); if (t) this.heros(true); else if (H.classe) { this.verrou = false; this.ferme(); } if (!H.classe) { if (t) { this.p.hidden = true; $('#jouer').click(); } else this.classes('guerrier', 0); } }
    if (a === 'heff') { if (this.surH !== +v) { this.surH = +v; this.heros(this.deTitre); } else { this.surH = null; j.effaceHeros(+v); this.titre(); this.icones(true); if (!H.classe && !this.deTitre) this.classes('guerrier', 0); else this.heros(this.deTitre); } }
  },
  // Pictogrammes des trois boutons de compétence
  icones(force) { const { H, S } = this.j; this.set('ar', S.tir || '', (v) => { const b = $('#cAtt span'); b.innerHTML = v ? icone(v === 'orbe' ? 'p_comp' : 'fleche') : ICE; }); H.comp.forEach((k, i) => { if (force || this.icc?.[i] !== k) { (this.icc = this.icc || [])[i] = k; const s = $('#cS' + (i + 1) + ' span'); s.innerHTML = k ? icone(SK[k].ic) : ''; s.style.color = k && H.classe ? CLASSES[H.classe].br[place(H.classe, k)[0]].c : ''; $('#cS' + (i + 1)).setAttribute('aria-label', k ? SK[k].nom : 'Compétence vide'); } }); },
  // Conversation avec un habitant qui a une quête
  parleQuete(k, { q, etat, n }) {
    const j = this.j; if (etat === 'offre') return this.dit(NOMS[k], `${q.d}\n\n${q.q} : ${q.n}`, 'Accepter', () => { j.focus(null); j.pauseJeu(false); j.accepteQuete(q); this.annonce(q.titre, 'Quête acceptée', 1.8); });
    if (etat === 'pret') return this.dit(NOMS[k], q.fin, 'Merci', () => { j.focus(null); j.pauseJeu(false); j.rendQuete(q); this.annonce('Quête terminée', q.titre, 2); }); return false;
  },
};
export { apprises };
