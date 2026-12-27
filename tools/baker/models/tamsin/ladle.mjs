// Her ladle: a bowl of iron lined with clay, on a shank with a cross handle at the end of it. She pours by rolling it. Its origin is where the hand has hold of it
import { Group, box, cut, drum, lathe } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, DARK, EMBER, HIDE, IRON, LAY, TAU, V, abs, ball, bar, clamp, cos, fbm, field, hash, hypot, lerp, limb, max, min, mix, noise, ring, rope, sin, smooth, stain } from './_rig.mjs';

const C = [0, 0, 0.76], CLAY = { c: [0.36, 0.29, 0.23], rough: 0.95, lay: LAY.plaster, scl: 6, tone: stain(0.6, 16, 5), fine: (x, y, z) => 0.0022 * fbm(x * 60, y * 60, z * 60, 2, 4), look: (t, x, y) => { const k = smooth(0.03, 0.1, y) * 0.75; for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.05, 0.03, 0.022][i], k); } };
export const fine = p => (p[2] > 0.5 ? 1.1 : 0.85);
export default () => {
  const L = [], lip = (a, y) => 0.034 * smooth(0.62, 0.05, abs(abs(a) - Math.PI / 2)) * smooth(-0.02, 0.1, y); // a spout either side
  L.push(lathe(C, [[0.004, -0.185], [0.1, -0.18], [0.143, -0.15], [0.166, 0.0], [0.178, 0.105]], [0.0125, 0.0125, 0.0135], { paint: mix(DARK, { c: [0.06, 0.055, 0.055] }), warp: lip, reach: 0.05 }));
  // the lining, and the glow that never quite leaves it
  L.push(lathe(C, [[0.004, -0.158], [0.09, -0.153], [0.122, -0.13], [0.144, 0.0], [0.158, 0.118]], [0.0135, 0.0125, 0.011], { paint: CLAY, k: 0.003, warp: lip, reach: 0.05 }));
  L.push(lathe(C, [[0.004, -0.146], [0.084, -0.142], [0.111, -0.124], [0.1325, 0.0], [0.142, 0.05]], [0.0065, 0.0065, 0.0035], { paint: mix(EMBER, { glow: 0.5 }), k: 0.002, warp: lip, reach: 0.05 }));
  // skulls: what has run over and frozen
  for (let i = 0; i < 17; i++) {
    const s = i % 2 ? 1 : -1, a = s * Math.PI / 2 + 0.9 * (hash(i, 1, 4) - 0.5), l = 0.04 + 0.15 * hash(i, 2, 4), q = 0.008 + 0.0085 * hash(i, 3, 4), R = y => 0.178 + 0.012 + lip(a, y) - 0.09 * max(0, 0.08 - y) * 0.9, P = y => V.add(C, [sin(a) * R(y), y, cos(a) * R(y)]);
    L.push(rope([V.add(C, [sin(a) * 0.17, 0.118, cos(a) * 0.17]), P(0.106), P(0.106 - l * 0.5), P(0.106 - l)], [q * 0.9, q, q * 0.7, q * 1.05], { n: 12, paint: i % 3 ? BRASS : mix(DARK, { c: [0.1, 0.06, 0.045] }), k: 0.007 }));
  }
  // the band that holds it, and the shank
  L.push(ring(V.add(C, [0, -0.005, 0]), 0.18, 0.0115, { paint: IRON, k: 0.003 }), field([...V.add(C, [0, -0.005, 0]), 0.2], (x, y, z) => max(abs(hypot(x, z - C[2]) - 0.18) - 0.0085, abs(y + 0.005) - 0.026) * 0.9, { paint: IRON, k: 0.003 }));
  L.push(rope([[0, 0, -0.74], [0, 0, 0.2], [0, 0.004, 0.45], [0, -0.004, 0.585]], [0.0205, 0.021, 0.0225, 0.028], { n: 22, paint: IRON, k: 0.006 }));
  for (const s of [1, -1]) L.push(rope([[0, 0, 0.47], [s * 0.1, 0, 0.56], [s * 0.176, -0.005, 0.7]], [0.0165, 0.0155, 0.013], { n: 10, paint: IRON, k: 0.007 }), ball([s * 0.186, -0.005, 0.715], [0.0135, 0.0165, 0.0165], { paint: IRON, k: 0.002 }));
  L.push(limb([0, 0, -0.16], [0, 0, 0.16], [[0, 0.0255], [0.5, 0.0275], [1, 0.026]], { paint: HIDE, k: 0.002, bump: (x, y, z) => 0.0034 * abs(sin(z * 82 + Math.atan2(x, y) * 0.5)) ** 0.6, amp: 0.005 }));
  // the cross handle, with wood on it
  L.push(bar([-0.17, 0, -0.75], [0.17, 0, -0.75], 0.0165, 0.0165, { paint: IRON, k: 0.008 }));
  for (const s of [1, -1]) L.push(limb([s * 0.055, 0, -0.75], [s * 0.165, 0, -0.75], [[0, 0.0225], [0.5, 0.0275], [1, 0.023]], { paint: { c: [0.2, 0.115, 0.06], rough: 0.55, lay: LAY.wood, scl: 7, tone: stain(0.5, 14, 4) }, k: 0.001 }), ball([s * 0.182, 0, -0.75], 0.0205, { paint: BRASS, k: 0.002 }));
  return make(new Group(L, { k: 0.003 }), { h: 0.0048, tris: 3400, tris2: 380, name: 'tamsin, ladle', edge: 0.16, hue: 0.4, ao: 0.25 });
};
