// Its trunk: a hawser for the spine, hoops of rope for ribs, and the light it carries between them
import { Group, ball, bar, cut, drum, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BACK, BRASS, CHEST, HEART, HEMP, HIPS, IRON, LAY, LOIN, NECK, OAKUM, SERVED, SLACK, STRAND, TARRED, TAU, V, clamp, curve, fan, hash, hawser, lash, lerp, line, noise, over, smooth } from './_rig.mjs';
const { sin, cos, abs, max, min, PI, sqrt } = Math;

// the spine from the root of the tail to the withers, and which bone has it where
export const SPINE = [[0, 0.752, -0.5], [0, 0.773, -0.42], [0, 0.805, -0.3], [0, 0.822, -0.17], [0, 0.822, -0.03], [0, 0.813, 0.1], [0, 0.81, 0.21], [0, 0.812, 0.29]];
const ALONG = [[HIPS, 0], [HIPS, 0.14], [LOIN, 0.36], [BACK, 0.56], [CHEST, 0.8], [CHEST, 1]];
// the hoops: where each leaves the spine, how far out it stands and how low it goes
const N = 9, RIB = i => ({ z: 0.285 - i * 0.0435, w: [0.074, 0.098, 0.114, 0.123, 0.127, 0.125, 0.118, 0.106, 0.092][i], low: [0.515, 0.462, 0.43, 0.414, 0.41, 0.42, 0.443, 0.476, 0.52][i], back: [0.0, 0.012, 0.02, 0.03, 0.038, 0.046, 0.052, 0.056, 0.058][i] });
export const hoop = (i, s, to = 1) => {
  const { z, w, low, back } = RIB(i), top = 0.822, P = [];
  for (let k = 0; k <= 10; k++) {
    const u = (k / 10) * to, a = u * PI, y = lerp(top, low, (1 - cos(a)) / 2) + 0.012 * sin(a), x = w * Math.pow(sin(a * 0.97 + 0.045), 0.72);
    P.push([s * max(x, 0.012), y, z - back * sin(a * 0.75) - 0.018 * smooth(0.3, 1, u) * (i / 8)]);
  }
  return P;
};
const has = i => (i < 1 ? CHEST : i < 5 ? CHEST : BACK), ribBone = i => (i < 4 ? [[CHEST, 0], [CHEST, 1]] : i < 6 ? [[CHEST, 0], [BACK, i === 4 ? 6 : 1.6]] : [[BACK, 0], [BACK, 1]]);
export const mm = 1.6;
export default () => {
  const G = [];
  // ───── what the ribs are wound round: tarred oakum, hollowed on both sides for the light
  G.push(limb([0, 0.665, 0.3], [0, 0.655, -0.075], [[0, 0.052, 0.088], [0.3, 0.09, 0.172], [0.62, 0.1, 0.2], [0.86, 0.088, 0.16], [1, 0.06, 0.1]], { paint: OAKUM, k: 0.02, bone: [[CHEST, 0], [CHEST, 0.6], [BACK, 1]] }));
  G.push(limb([0, 0.765, 0.2], [0, 0.78, -0.13], [[0, 0.05, 0.05], [0.5, 0.062, 0.05], [1, 0.03, 0.03]], { paint: OAKUM, k: 0.03, bone: [[CHEST, 0], [CHEST, 0.4], [BACK, 1]] }));
  for (const s of [1, -1]) G.push(cut(ball([s * 0.092, 0.612, 0.035], [0.08, 0.094, 0.105], { paint: OAKUM, k: 0.02 })));
  // the float, in its own net
  const F = [0, 0.61, 0.035], R = 0.068;
  G.push(ball(F, R, { bone: HEART, stiff: true, k: 0.001, paint: { c: [0.9, 0.52, 0.17], rough: 0.12, glow: 1, soft: 0.5, lay: LAY.glass, scl: 6, look(t, x, y, z) {
    // green glass with a flame a long way inside it
    const q = V.sub([x, y, z], F), n = noise(x * 34, y * 34, z * 34, 4), k = clamp(1 - abs(q[1] + 0.012) / 0.05);
    for (let i = 0; i < 3; i++) t.c[i] = lerp([0.36, 0.25, 0.09][i], [1, 0.5, 0.12][i], clamp(k + 0.3 * n));
    t.rough = 0.12 + 0.1 * clamp(n);
  } } }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * PI + 0.3; G.push(ring(F, R + 0.002, 0.0042, { to: [cos(a), 0, sin(a)], paint: TARRED(0.0042), bone: HEART, k: 0.001 })); }
  G.push(ring(F, R + 0.002, 0.0042, { to: [0, 1, 0], paint: TARRED(0.0042), bone: HEART, k: 0.001 }), ring(V.add(F, [0, 0.04, 0]), 0.0575, 0.0042, { to: [0, 1, 0], paint: TARRED(0.0042), bone: HEART, k: 0.001 }), ring(V.add(F, [0, -0.04, 0]), 0.0575, 0.0042, { to: [0, 1, 0], paint: TARRED(0.0042), bone: HEART, k: 0.001 }));
  // ───── the spine
  G.push(hawser(SPINE, [0.034, 0.043, 0.047, 0.045, 0.047, 0.051, 0.054, 0.05], ALONG, { turns: 5.4, n: 60 }));
  // ───── the ribs. Two have parted
  for (const s of [1, -1]) for (let i = 0; i < N; i++) {
    const gone = (s > 0 && i === 7) || (s < 0 && i === 5), P = hoop(i, s, gone ? 0.56 : 1), r = 0.0158 - 0.0004 * i;
    if (gone) P[P.length - 1] = V.add(P[P.length - 1], [s * 0.016, -0.012, -0.01]);
    G.push(line(P, r, ribBone(i), { n: 20, paint: { seed: 11 + i * 3 + (s > 0 ? 0 : 40), tar: (i * 5 + (s > 0 ? 0 : 2)) % 7 === 0 ? 0.8 : 0.08 } }));
    if (!gone && (i + (s > 0 ? 0 : 1)) % 4 === 1) { const a = P[4], b = P[5]; G.push(lash(V.lerp(a, b, 0.1), b, [[0, r * 1.32, r * 1.32], [1, r * 1.32, r * 1.32]], has(i), { pitch: 0.0046 })); }
  }
  // the keel they are made fast to, and the slack line that goes on to the groin where a belly should be
  G.push(line([[0, 0.61, 0.372], [0, 0.515, 0.33], [0, 0.44, 0.235], [0, 0.412, 0.13], [0, 0.42, 0.02], [0, 0.462, -0.07], [0, 0.515, -0.13]], [0.019, 0.023, 0.025, 0.025, 0.023, 0.02, 0.016], [[CHEST, 0], [CHEST, 0.6], [BACK, 1]], { n: 24, paint: { seed: 4, tar: 0.45 } }));
  for (const s of [1, -1]) {
    G.push(rope([[s * 0.008, 0.49, -0.1], [s * 0.018, 0.545, -0.17], [s * 0.02, 0.572, -0.245], [s * 0.032, 0.62, -0.335], [s * 0.04, 0.68, -0.4]], [0.0135, 0.0125, 0.0115, 0.0125, 0.0135], { paint: HEMP(0.0125, { seed: 51 + s }), k: 0.002, n: 16, bone: [[BACK, 0], [SLACK, 0.4], [SLACK, 0.6], [HIPS, 1]] }));
    // and one along each flank, from the last rib to the hip
    G.push(rope([[s * 0.088, 0.69, -0.07], [s * 0.07, 0.7, -0.16], [s * 0.062, 0.722, -0.25], [s * 0.07, 0.735, -0.36]], [0.0125, 0.0115, 0.0115, 0.013], { paint: HEMP(0.0115, { seed: 61 + s, tar: 0.5 }), k: 0.002, n: 14, bone: [[BACK, 0], [LOIN, 0.45], [HIPS, 0.9]] }));
  }
  // ───── the hips: a figure of eight lashed over a lump of oakum
  G.push(limb([0, 0.7, -0.33], [0, 0.695, -0.485], [[0, 0.05, 0.05], [0.45, 0.078, 0.076], [1, 0.05, 0.052]], { paint: OAKUM, k: 0.02, bone: HIPS }));
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
    const u = i / 4, z = -0.35 - 0.034 * i;
    G.push(rope([[-s * 0.012, 0.822 - 0.038 * u, z + 0.012], [s * 0.05, 0.795 - 0.03 * u, z], [s * 0.086, 0.73, z - 0.008], [s * 0.074, 0.655, z - 0.002], [s * 0.02, 0.622 + 0.012 * u, z + 0.01]], [0.013, 0.0145, 0.0155, 0.0145, 0.012], { paint: HEMP(0.0145, { seed: 71 + i + (s > 0 ? 0 : 9), tar: i === 2 ? 0.8 : 0.1 }), k: 0.003, n: 12, bone: HIPS }));
  }
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0042, tris: 5800, tris2: 520, name: 'hound, trunk', edge: 0.05, hue: 0, melt: 0.02 });
};
export { bones } from './_rig.mjs';
