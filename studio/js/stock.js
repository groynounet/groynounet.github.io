// Stockage sur la machine (IndexedDB) : projets, sons et versions.
let base;
const ouvrir = () => base ??= new Promise((ok, ko) => { const r = indexedDB.open('studio-resonix', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('projets', { keyPath: 'id' }); d.createObjectStore('sons', { keyPath: 'id' }).createIndex('projet', 'projet'); d.createObjectStore('versions', { keyPath: 'id' }).createIndex('projet', 'projet'); }; r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
async function tx(m, mode, f) { const d = await ouvrir(); return new Promise((ok, ko) => { const t = d.transaction(m, mode), r = f(t.objectStore(m)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error || new Error('Écriture impossible')); }); }
export const lire = (m, id) => tx(m, 'readonly', (s) => s.get(id));
export const ecrire = (m, v) => tx(m, 'readwrite', (s) => s.put(v));
export const effacer = (m, id) => tx(m, 'readwrite', (s) => s.delete(id));
export const tout = (m) => tx(m, 'readonly', (s) => s.getAll());
export const duProjet = (m, p) => tx(m, 'readonly', (s) => s.index('projet').getAll(p));
export async function effacerProjet(id) { for (const m of ['sons', 'versions']) { const d = await ouvrir(); await new Promise((ok, ko) => { const t = d.transaction(m, 'readwrite'), r = t.objectStore(m).index('projet').openKeyCursor(id); r.onsuccess = () => { const c = r.result; if (c) { t.objectStore(m).delete(c.primaryKey); c.continue(); } }; t.oncomplete = ok; t.onerror = () => ko(t.error); }); } await effacer('projets', id); }
// 16 bits remis à l'échelle de la crête : deux fois moins d'espace, perte inaudible
export function coder(buf) { const can = []; let m = 1e-6; for (let c = 0; c < buf.numberOfChannels; c++) { const x = buf.getChannelData(c); for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } } for (let c = 0; c < buf.numberOfChannels; c++) { const x = buf.getChannelData(c), y = new Int16Array(x.length); for (let i = 0; i < x.length; i++) y[i] = Math.round(x[i] / m * 32767); can.push(y); } return { can, crete: m, sr: buf.sampleRate, n: buf.length }; }
export function decoder(s) { const b = new AudioBuffer({ numberOfChannels: s.can.length, length: s.n, sampleRate: s.sr }); s.can.forEach((y, c) => { const x = b.getChannelData(c), k = s.crete / 32767; for (let i = 0; i < x.length; i++) x[i] = y[i] * k; }); return b; }
