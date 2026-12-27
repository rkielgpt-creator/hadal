// Vael's hair. It has gone white and it has never been cut: from under the hat it lies over the rail and hangs, with weed in it
import { Group, rope, limb } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { CHEST, HEAD, LAY, NECK, V, hash, kelp, lerp, noise, smooth, clamp } from './_rig.mjs';
import { HAIR } from './vael_chains.mjs';
const { sin, cos, abs, max, min, atan2, PI } = Math;

// each lock is some hundred hairs. They run along it, part and close again
const hairs = (a, l, x, y, z) => { const w = 1.4 * noise(l * 7, a, 3, 6), c = cos(a + w), s = sin(a + w); return 0.6 * noise(c * 5, s * 5, l * 4.5, 31) + 0.4 * noise(c * 13, s * 13, l * 7, 32); };
export const locks = (c, green = 0.4) => ({ c, rough: 0.42, soft: 0.25, lay: LAY.velvet, scl: 5,
  fine: (x, y, z, own) => { const [a, l] = own(); return 0.0016 * hairs(a, l, x, y, z); },
  look(t, x, y, z, own) {
    const [a, l] = own(), s = clamp(0.5 + 1.1 * hairs(a, l, x, y, z)), n = noise(x * 14, y * 5, z * 14, 7), low = smooth(1.75, 1.2, y), g = clamp(green * (low + 0.6 * n));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * lerp(0.42, 1.2, s) * (1 + 0.18 * n), [0.17, 0.18, 0.075][i] * lerp(0.5, 1.25, s), g);
    t.rough = lerp(0.36, 0.52, s);
  } });
export default () => {
  const G = [], W = locks([0.62, 0.6, 0.53]);
  HAIR.forEach(([, P], i) => {
    const b = 22 + i * 4, sx = Math.sign(P[0][0]), front = P[0][2] > 0, root = front ? [sx * 0.094, 1.955, 0.035] : [sx * 0.06, 1.95, -0.1], n = front ? 6 : 9, wide = front ? 0.036 : 0.075;
    for (let k = 0; k < n; k++) {
      const q = j => hash(i, k, j, 21) - 0.5, u = n > 1 ? k / (n - 1) - 0.5 : 0, across = front ? [sx * 0.4, 0, -0.9] : [1, 0, 0], long = 1 - 0.5 * hash(i, k, 9, 3), at = (p, j) => V.add(V.mad(p, V.norm(across), u * wide * [1, 1.1, 1.35, 1.5, 1.2][j]), [q(j) * 0.02, 0, q(j + 5) * 0.02]);
      const pts = [V.mad(root, V.norm(across), u * wide * 0.8), at(V.lerp(root, P[0], 0.55), 0), at(P[0], 1), at(P[1], 2), at(V.lerp(P[1], P[2], min(1, long * 1.4)), 3), at(V.lerp(P[2], P[3], long), 4), V.add(at(V.lerp(P[2], P[3], long), 4), [q(1) * 0.03, -0.1 * long, q(2) * 0.03])];
      pts[1][1] -= 0.012;
      G.push(rope(pts, [0.009, 0.0105, 0.0098, 0.0105, 0.009, 0.0065, 0.0012].map(r => r * (0.75 + 0.6 * hash(i, k, 7, 8))), { n: 22, k: 0.005, paint: W, bone: [[HEAD, 0.0], [HEAD, 0.08], [b, 0.24], [b + 1, 0.45], [b + 2, 0.66], [b + 3, 0.9]] }));
    }
    // a ribbon of weed in each
    const w = [0.02, 0.017, 0.026, 0.022][i];
    for (let q = 0; q < 3; q++) G.push(limb(V.add(P[q], [0, 0, front ? 0.014 : -0.014]), V.add(P[q + 1], [0.012 * sin(q * 2 + i), 0, front ? 0.012 : -0.014]), [[0, w * [0.5, 1, 0.8][q], 0.0025], [1, w * [1, 0.8, 0.1][q], 0.0022]], { side: V.norm([1, 0, 0.3 * sin(q * 1.7 + i)]), k: 0.005, paint: kelp({ width: w, wet: 0.9, c: [0.23, 0.2, 0.05], seed: i }), bone: [[b + q, 0], [b + q + 1, 1]] }));
  });
  return make(new Group(G, { k: 0.004 }), { h: 0.0042, tris: 5600, tris2: 900, name: 'vael, hair', edge: 0.06, hue: 0 });
};
