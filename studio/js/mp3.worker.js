importScripts('../lib/lamejs.iife.js');
onmessage = ({ data: { L, R, sr } }) => {
  const e = new lamejs.Mp3Encoder(2, sr, 320), q = (x) => { const y = new Int16Array(x.length); for (let i = 0; i < x.length; i++) y[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))); return y; };
  const l = q(L), r = q(R), out = [], B = 1152 * 40;
  for (let i = 0; i < l.length; i += B) { const m = e.encodeBuffer(l.subarray(i, i + B), r.subarray(i, i + B)); if (m.length) out.push(new Uint8Array(m)); postMessage({ p: Math.min(1, (i + B) / l.length) }); }
  const f = e.flush(); if (f.length) out.push(new Uint8Array(f)); postMessage({ morceaux: out });
};
