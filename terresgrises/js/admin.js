// Code Admin : seule une empreinte est stockée, jamais le code.
const SEL = 'd2dc0bf18835acbbc22b7c65';
const EMP = 'b98474a9863f44ce8dd12346ccf342ba317bc6656704f29b52d01926f4711d1f';
export async function bonCode(c) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(c.toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(SEL.match(/../g), (x) => parseInt(x, 16)), iterations: 600000 }, k, 256); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('') === EMP; }
