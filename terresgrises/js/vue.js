// Version 7.2 : ne garder à l'écran que le décor visible
import { T } from './gfx.js';
const F = new T.Frustum(), Q = new T.Matrix4(), PAS = 1.2;
/** suit les groupes de décor d'une carte et n'envoie à la carte graphique que ce qui est dans le champ */
export function champVu() {
  const L = [], der = new T.Vector3(1e9, 0, 0); let asp = 0;
  /** à appeler sur un InstancedMesh vide, avant de le remplir */
  function suit(m) {
    const n = m.count, src = new Float32Array(n * 16), col = new Float32Array(n * 3).fill(1), s = new Float32Array(n * 4), g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const { center: c, radius: r } = g.boundingSphere, d0 = Math.hypot(c.x, c.z);
    m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; const o = { m, n, src, col, s, sale: 1 };
    m.setMatrixAt = (i, M) => { M.toArray(src, i * 16); const e = M.elements, k = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); s[i * 4] = e[12]; s[i * 4 + 1] = e[13] + c.y * k; s[i * 4 + 2] = e[14]; s[i * 4 + 3] = e[13] < -20 || k < .001 ? -1 : (r + d0) * k; o.sale = 1; };
    m.setColorAt = (i, q) => { q.toArray(col, i * 3); o.sale = 1; }; L.push(o); return m; }
  function trie(cam) {
    const bouge = der.distanceToSquared(cam.position) > PAS * PAS || asp !== cam.aspect; if (!bouge && !L.some((o) => o.sale)) return; if (bouge) { der.copy(cam.position); asp = cam.aspect; }
    F.setFromProjectionMatrix(Q.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const P = F.planes, [a, b, c, d] = P;
    for (const o of L) { if (!bouge && !o.sale) continue; o.sale = 0; const { m, n, src, col, s } = o, A = m.instanceMatrix.array, K = m.instanceColor.array, marge = PAS + .6 + (m.castShadow ? 4 : 0); let k = 0;
      for (let i = 0; i < n; i++) { const j = i * 4, r = s[j + 3]; if (r < 0) continue; const x = s[j], y = s[j + 1], z = s[j + 2], q = -(r + marge); if (a.normal.x * x + a.normal.y * y + a.normal.z * z + a.constant < q || b.normal.x * x + b.normal.y * y + b.normal.z * z + b.constant < q || c.normal.x * x + c.normal.y * y + c.normal.z * z + c.constant < q || d.normal.x * x + d.normal.y * y + d.normal.z * z + d.constant < q) continue; const u = i * 16, v = k * 16; for (let t = 0; t < 16; t++) A[v + t] = src[u + t]; K[k * 3] = col[i * 3]; K[k * 3 + 1] = col[i * 3 + 1]; K[k * 3 + 2] = col[i * 3 + 2]; k++; }
      m.count = k; m.visible = k > 0; if (k) for (const [t, w] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { t.clearUpdateRanges(); t.addUpdateRange(0, k * w); t.needsUpdate = true; } } }
  /** une sphère est-elle dans le champ de la caméra ? */
  const dans = (x, y, z, r) => { for (let i = 0; i < 4; i++) { const p = F.planes[i]; if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; } return true; };
  const cadre = (cam) => F.setFromProjectionMatrix(Q.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  return { suit, trie, dans, cadre, L, force() { der.x = 1e9; } };
}
