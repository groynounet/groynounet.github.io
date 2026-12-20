// Transcription de la voix avec l'instant de chaque mot (Whisper, sur la machine).
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
env.allowLocalModels = false;
let tr, cle;
async function charger(forcer) {
  const gpu = forcer !== 'wasm' && navigator.gpu && await navigator.gpu.requestAdapter().catch(() => null), f16 = gpu && gpu.features?.has('shader-f16');
  const k = f16 ? 'turbo' : 'base'; if (cle === k) return; cle = k; const vus = {};
  const progress_callback = (e) => { if (e.status === 'progress' && e.total) { vus[e.file] = [e.loaded, e.total]; const v = Object.values(vus); postMessage({ type: 'etape', nom: 'telechargement', recu: v.reduce((s, x) => s + x[0], 0), total: v.reduce((s, x) => s + x[1], 0) }); } };
  tr = k === 'turbo'
    ? await pipeline('automatic-speech-recognition', 'onnx-community/whisper-large-v3-turbo_timestamped', { device: 'webgpu', dtype: { encoder_model: 'fp16', decoder_model_merged: 'q4f16' }, progress_callback })
    : await pipeline('automatic-speech-recognition', 'onnx-community/whisper-small_timestamped', { device: 'wasm', dtype: 'q8', progress_callback });
}
onmessage = async ({ data }) => { try { await ecouter(data); } catch (e) { if (cle !== 'turbo') return postMessage({ type: 'erreur', id: data.id, message: String(e?.message || e) }); console.warn('Reprise sur le processeur :', e); cle = null; try { await ecouter({ ...data, forcer: 'wasm' }); } catch (f) { postMessage({ type: 'erreur', id: data.id, message: String(f?.message || f) }); } } };
async function ecouter({ id, x, langue, zones, forcer }) {
  {
    await charger(forcer); const mots = [], sr = 16000, blocs = [];
    // Blocs de 28 s au plus, coupés dans les silences du chant
    for (const z of zones) { const d = blocs.at(-1); if (d && z.t1 - d.t0 < 28) d.t1 = z.t1; else for (let a = z.t0; a < z.t1; a += 28) blocs.push({ t0: a, t1: Math.min(z.t1, a + 28) }); }
    for (const [i, b] of blocs.entries()) {
      const a = Math.max(0, b.t0 - 0.3), seg = x.slice(Math.round(a * sr), Math.round((b.t1 + 0.4) * sr));
      const r = await tr(seg, { return_timestamps: 'word', language: langue, task: 'transcribe' });
      let neuf = true;
      for (const m of r.chunks) {
        const t = m.text.trim(); if (!t) continue; const t0 = a + m.timestamp[0], t1 = a + (m.timestamp[1] ?? m.timestamp[0] + 0.3), d = mots.at(-1);
        // « m » + « 'appelle » : même mot, même si le modèle l'a coupé en deux
        if (!neuf && d && (!/^\s/.test(m.text) || /^['’,.!?;:]/.test(t))) { d.m += t; d.t1 = Math.max(d.t1, t1); } else mots.push({ m: t, t0, t1 });
        neuf = false;
      }
      postMessage({ type: 'etape', nom: 'transcription', p: (i + 1) / blocs.length });
    }
    postMessage({ type: 'fini', id, mots });
  }
}
