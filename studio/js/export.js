// Fichiers de sortie : WAV 24 bits, MP3 320 kbit/s et archive ZIP.
export function wav(buf, bits = 24) {
  const n = buf.length, c = buf.numberOfChannels, o = bits / 8, v = new DataView(new ArrayBuffer(44 + n * c * o)), t = (p, s) => [...s].forEach((x, i) => v.setUint8(p + i, x.charCodeAt(0)));
  t(0, 'RIFF'); v.setUint32(4, 36 + n * c * o, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, c, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * c * o, true); v.setUint16(32, c * o, true); v.setUint16(34, bits, true); t(36, 'data'); v.setUint32(40, n * c * o, true);
  const ch = [...Array(c).keys()].map((i) => buf.getChannelData(i)); let p = 44;
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) { const x = Math.max(-1, Math.min(1, ch[k][i])); if (bits === 24) { const s = Math.round(x * 8388607); v.setUint8(p, s & 255); v.setUint8(p + 1, (s >> 8) & 255); v.setUint8(p + 2, (s >> 16) & 255); p += 3; } else { v.setInt16(p, Math.round(x * 32767), true); p += 2; } }
  return new Blob([v], { type: 'audio/wav' });
}
export function mp3(buf, surP = () => {}) {
  return new Promise((ok, ko) => {
    const w = new Worker(new URL('./mp3.worker.js', import.meta.url)), L = buf.getChannelData(0).slice(), R = (buf.numberOfChannels > 1 ? buf.getChannelData(1) : buf.getChannelData(0)).slice();
    w.onmessage = (e) => { if (e.data.p !== undefined) surP(e.data.p); else { w.terminate(); ok(new Blob(e.data.morceaux, { type: 'audio/mpeg' })); } }; w.onerror = (e) => { w.terminate(); ko(new Error(e.message)); };
    w.postMessage({ L, R, sr: buf.sampleRate }, [L.buffer, R.buffer]);
  });
}
const CRC = Uint32Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i >>> 0; });
export async function zip(fichiers) {
  const parts = [], dir = [], enc = new TextEncoder(); let pos = 0;
  for (const { nom, blob } of fichiers) {
    const d = new Uint8Array(await blob.arrayBuffer()), nm = enc.encode(nom); let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ 0xffffffff) >>> 0;
    const h = new DataView(new ArrayBuffer(30)), e = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
    e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint16(14, 0x21, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, nm.length, true); e.setUint32(42, pos, true);
    parts.push(h, nm, d); dir.push(e, nm); pos += 30 + nm.length + d.length;
  }
  const t = dir.reduce((s, x) => s + x.byteLength, 0), f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, fichiers.length, true); f.setUint16(10, fichiers.length, true); f.setUint32(12, t, true); f.setUint32(16, pos, true);
  return new Blob([...parts, ...dir, f], { type: 'application/zip' });
}
export const nomFichier = (s) => s.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Morceau';
export function telecharger(blob, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
