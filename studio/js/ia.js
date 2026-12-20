// Dialogue avec le moteur IA local (ACE-Step 1.5), s'il tourne sur le PC.
const URL_ = localStorage.getItem('studio-moteur') || 'http://127.0.0.1:8001';
export const etat = { vu: false, pret: false };
export async function sonder() {
  try { const c = new AbortController(), t = setTimeout(() => c.abort(), 2500), r = await fetch(URL_ + '/studio', { signal: c.signal }); clearTimeout(t); const d = await r.json(); etat.vu = d.moteur === 'studio-resonix'; etat.pret = !!d.pret; etat.erreur = d.erreur; }
  catch { etat.vu = false; etat.pret = false; }
  return etat;
}
const poster = async (chemin, corps, json) => { const r = await fetch(URL_ + chemin, { method: 'POST', body: json ? JSON.stringify(corps) : corps, headers: json ? { 'content-type': 'application/json' } : {} }); if (!r.ok) throw new Error('Le moteur IA a répondu ' + r.status); return r.json(); };
export async function generer(audio, champs, reglages, surEtape = () => {}, signal) {
  const f = new FormData(); f.append('src_audio', audio, 'extrait.wav');
  const c = { thinking: false, batch_size: 1, audio_format: 'wav', use_cot_caption: false, use_cot_language: false, use_random_seed: true, inference_steps: 8, ...champs };
  if (reglages) c.global_caption = 'STUDIO:' + JSON.stringify(reglages);
  for (const [k, v] of Object.entries(c)) if (v !== null && v !== undefined && v !== '') f.append(k, String(v));
  const { data, error } = await poster('/release_task', f); if (!data?.task_id) throw new Error(error || 'Le moteur IA a refusé la demande');
  const t0 = Date.now();
  for (;;) {
    await new Promise((r) => setTimeout(r, 1500)); if (signal?.aborted) throw new DOMException('Annulé', 'AbortError');
    const q = (await poster('/query_result', { task_id_list: [data.task_id] }, true)).data?.[0]; surEtape((Date.now() - t0) / 1000);
    if (!q || q.status === 0) continue;
    let res = []; try { res = JSON.parse(q.result); } catch {}
    if (q.status === 2 || !res[0]?.file) throw new Error('La génération a échoué : ' + (res[0]?.error || res[0]?.generation_info || 'regarde la fenêtre du moteur IA'));
    const r = await fetch(URL_ + res[0].file); if (!r.ok) throw new Error('Résultat introuvable'); return r.arrayBuffer();
  }
}
export const INSTRUMENTS = [['synth', 'Synthé'], ['guitar', 'Guitare'], ['strings', 'Cordes'], ['keyboard', 'Claviers'], ['bass', 'Basse'], ['drums', 'Batterie'], ['percussion', 'Percussions'], ['brass', 'Cuivres'], ['woodwinds', 'Bois'], ['fx', 'Effets'], ['backing_vocals', 'Chœurs']];
