// The hands of those who are no longer there. They took hold on the night the sea went up, and hold on
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { bone as bones_, hand } from '../../anatomy.mjs';
import { GRIPS, HOLD, HOLDS, LAY, V, bar, clamp, hash, lerp, limb, mixIn, noise, smooth } from './_rig.mjs';
import { NAILS, PEOPLE, dressed } from './_people.mjs';
import { sleeve } from './hands.mjs';

const BONE = bones_({ seed: 3 });
// flesh that has been washed for a year: grey outside, and still a little red where it is deep
const FLESH = { c: [0.36, 0.25, 0.21], rough: 0.45, soft: 0.35, lay: LAY.slime, scl: 6,
  fine: (x, y, z) => 0.0014 * noise(x * 130, y * 130, z * 130, 5) + 0.0008 * noise(x * 330, y * 330, z * 330, 6),
  look(t, x, y, z) { const n = noise(x * 60, y * 60, z * 60, 7), k = clamp(0.4 + 0.9 * n - 0.5 * t.edge); for (let i = 0; i < 3; i++) t.c[i] = lerp([0.47, 0.41, 0.35][i], [0.24, 0.07, 0.06][i], k); mixIn(t, [0.13, 0.15, 0.08], 0.4 * smooth(0.2, 0.6, noise(x * 25, y * 25, z * 25, 8)), 0.35); } };
// who: PEOPLE. how it ends: a number is the cloth of the sleeve that hangs empty from it, null a wrist that was torn through
const WHO = [[0, 0], [4, null], [5, 1], [0, null], [3, 2], [2, null], [1, 5], [4, 4], [2, 3], [1, null]];
export const mm = 1.8;
export function one(n) {
  const { bone, Y, knuckles, ...h } = HOLD(n), [who, cloth] = WHO[n], P = PEOPLE[who], L = [...hand({ ...h, bones: { hand: bone, thumb: bone, fingers: GRIPS + n }, nails: NAILS, ...P, seed: 40 + n })], W = h.wrist, back = V.mul(Y, -1);
  void knuckles;
  // the forearm goes on where the hand came from, and hangs
  const d = V.norm(V.add(V.mul(back, 0.8), [0, -0.5, 0])), long = cloth === null ? 0.085 + 0.05 * hash(n, 2, 1, 6) : 0.12, X = V.cross(d, h.palm), end = V.mad(W, d, long), k = h.size / 0.19;
  L.push(limb(V.mad(W, d, -0.012), end, [[0, 0.027 * k, 0.02 * k], [0.35, 0.029 * k, 0.0235 * k], [1, 0.036 * k, 0.031 * k]], { side: X, paint: P.skin, k: 0.01, bone }));
  if (cloth === null) {
    // two bones broken off short, and what is left round them
    L.push(limb(V.mad(W, d, long * 0.8), V.mad(end, d, 0.012), [[0, 0.029 * k, 0.025 * k], [0.7, 0.0315 * k, 0.027 * k], [1, 0.021 * k, 0.017 * k]], { side: X, paint: FLESH, k: 0.005, bone }));
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + n, r = 0.024 * k, p = V.mad(V.mad(end, X, Math.sin(a) * r), V.cross(X, d), Math.cos(a) * r * 0.8); L.push(bar(p, V.add(V.mad(p, d, 0.016 + 0.02 * hash(n, i, 3, 6)), [0, -0.012, 0]), 0.0075, 0.0022, { paint: i % 2 ? P.skin : FLESH, k: 0.006, bone })); }
    for (const s of [1, -1]) { const p = V.mad(end, X, s * 0.0125 * k), l = 0.03 + 0.035 * hash(n, s + 2, 4, 6); L.push(limb(V.mad(p, d, -0.02), V.mad(p, d, l), [[0, 0.0075 * k, 0.007 * k], [0.8, 0.0068 * k, 0.0062 * k], [1, 0.0045 * k, 0.0026 * k]], { side: X, paint: BONE, k: 0.002, bone })); }
  } else {
    const a = V.mad(W, d, 0.045), b = V.mad(W, d, 0.145), c = V.add(b, [0.03 * d[0], -0.09 - 0.05 * hash(n, 5, 1, 6), 0.03 * d[2]]);
    // the sleeve, full as far as there is somebody in it
    L.push(sleeve(W, V.mad(W, d, 0.12), 0.32, 1.0, 0.0405 * k, 0.046 * k, cloth, bone, n, 0.004));
    L.push(limb(V.mad(a, d, 0.05), b, [[0, 0.041 * k, 0.036 * k], [0.6, 0.045 * k, 0.034 * k], [1, 0.043 * k, 0.026 * k]], { side: X, paint: dressed(cloth, a, b, n, 0.006, [0.4, 1]), k: 0.012, bone }));
    L.push(limb(V.mad(b, d, -0.01), c, [[0, 0.043 * k, 0.026 * k], [0.5, 0.044 * k, 0.017 * k], [0.86, 0.049 * k, 0.012 * k], [1, 0.044 * k, 0.005 * k]], { side: X, paint: dressed(cloth, b, c, n + 3, 0.007, [1, 0.3]), k: 0.02, bone }));
  }
  return new Group(L.flat(9), { k: 0.003 });
}
export default () => coarse(make(new Group(HOLDS.map((_, n) => one(n)), { k: 0.002 }), { h: 0.0042, tris: 2700, tris2: 0, name: 'gleaner, clutch', edge: 0.07, hue: 0, melt: 0.03 }), 0.034, 330, { sticks: true });
export { bones } from './_rig.mjs';
