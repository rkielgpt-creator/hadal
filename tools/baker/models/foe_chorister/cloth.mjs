// What is left of the habit: the skirt, torn into four long parts that hang on their own chains of bones (39 to 54) under a double girdle of rope, the stole
// of oxblood velvet round the neck and down both sides of the opened chest, the wet tail of the veil down the back (55 to 58), and the hymn book at the hip.
import { Group, V, ball, bar, box, clamp, fbm, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make, sheet, join } from '../../mesh.mjs';
import { skirt, stole, stolePath, girdle, band, banner, strands } from '../../drape.mjs';
import { leather, vellum, brass, onSheet } from '../../matter.mjs';
import { B, P, HOOD, ROPE, LAY } from './frame.mjs';
const { abs, max, min, sin, cos, hypot, PI } = Math;

// what the cloth hangs on: the body in a few plain shapes, a little fuller than it is
export const dummy = () => new Group([
  limb(P(1), [0, 1.62, -0.02], [[0, 0.135, 0.1], [0.3, 0.105, 0.078], [0.7, 0.14, 0.1], [1, 0.15, 0.09]], { bone: [[1, 0], [2, 0.35], [3, 0.75]] }),
  ball([0, 1.08, 0], [0.15, 0.08, 0.1], { bone: 1 }),
  // the hood on the shoulders, and the neck in it
  ball([0, 1.935, -0.012], [0.116, 0.148, 0.118], { bone: 5 }),
  limb([0, 1.9, -0.03], [0, 1.6, -0.06], [[0, 0.1, 0.1], [0.45, 0.092, 0.088], [0.75, 0.14, 0.085], [1, 0.19, 0.06]], { bone: [[5, 0], [4, 0.45], [3, 0.8]] }),
  ...[1, -1].flatMap((s, i) => [limb(P(7 + i * 4), P(8 + i * 4), [[0, 0.05, 0.05], [1, 0.035, 0.035]], { bone: 7 + i * 4 })]),
  ...[1, -1].map((s, i) => limb([s * 0.05, 1.7, -0.045], [s * 0.245, 1.6, -0.03], [[0, 0.07, 0.075], [0.6, 0.062, 0.075], [1, 0.045, 0.06]], { bone: 3 })),
  // the ribs that stand open either side of the breast
  ...[1, -1].map(s => box([s * 0.088, 1.47, 0.098], [0.02, 0.1, 0.012], 0.01, { bone: 3 })),
  ...[1, -1].flatMap((s, i) => [limb(P(14 + i * 4), P(15 + i * 4), [[0, 0.06, 0.065], [1, 0.04, 0.04]], { bone: 14 + i * 4 }), limb(P(15 + i * 4), P(16 + i * 4), [[0, 0.04, 0.04], [1, 0.028, 0.03]], { bone: 15 + i * 4 })]),
]);

// four parts: front left, front right, back left, back right; each as long as its chain
const LONG = [0.68, 0.585, 0.84, 0.78], CHAINS = [39, 43, 47, 51].map(b => [0, 1, 2, 3].map(i => [b + i, P(b + i)]));
const part = u => (u < 0.25 ? 3 : u < 0.5 ? 1 : u < 0.75 ? 0 : 2);
const W = 2.0; // metres of cloth round, roughly: only the tears' width follows from it
const gone = (u, v, s, t) => {
  const L = LONG[part(u)] * (1 + 0.05 * noise(u * 9, 2, 1, 3)) - 0.035 * abs(noise(u * 60, 1, 4, 5)) - 0.05 * smooth(0.5, 1, abs(noise(u * 23, 7, 4, 8)));
  const e = min(abs(u - 0.25), abs(u - 0.5), abs(u - 0.75), u, 1 - u) * W, open = (0.01 + 0.07 * smooth(0.1, 0.7, t)) * smooth(0.06, 0.16, t) * (1 + 0.5 * noise(t * 14, u * 3, 2, 6));
  return max(t - L, open - e);
};

// The signs of the order, sewn in gold thread near both ends of the stole: the lamp, the wave, the anchor. Each is drawn in a square of 2 × 2, y downward
const seg = (x, y, ax, ay, bx, by) => { const u = bx - ax, v = by - ay, t = clamp(((x - ax) * u + (y - ay) * v) / (u * u + v * v)); return hypot(x - ax - u * t, y - ay - v * t); };
const SIGNS = [
  (x, y) => min(abs(hypot(x, y - 0.1) - 0.42), seg(x, y, -0.5, 0.62, 0.5, 0.62), seg(x, y, -0.5, -0.42, 0.5, -0.42), seg(x, y, -0.5, -0.42, -0.5, 0.62), seg(x, y, 0.5, -0.42, 0.5, 0.62), abs(hypot(x, y + 0.66) - 0.2) + (y > -0.5 ? 1 : 0), hypot(x, (y - 0.12) * 0.6) - 0.1),
  (x, y) => (abs(x) > 0.85 ? 1 : min(abs(y + 0.45 - 0.2 * sin(x * 5)), abs(y - 0.2 * sin(x * 5)), abs(y - 0.45 - 0.2 * sin(x * 5)))),
  (x, y) => min(seg(x, y, 0, -0.5, 0, 0.75), seg(x, y, -0.32, -0.28, 0.32, -0.28), abs(hypot(x, y + 0.68) - 0.16), abs(hypot(x, y - 0.2) - 0.55) + (y < 0.3 ? 1 : 0), seg(x, y, -0.55, 0.2, -0.4, 0.42), seg(x, y, 0.55, 0.2, 0.4, 0.42)),
];
const signs = (L, c) => k => {
  for (let e = 0; e < 2; e++) for (let i = 0; i < 3; i++) {
    const t0 = 0.1 + i * 0.12, R = 0.024, y = ((e ? L - k.t : k.t) - t0) / R, x = k.s / R;
    if (abs(x) > 1.2 || abs(y) > 1.2) continue;
    const d = SIGNS[i](x, y) * R, a = smooth(0.0022, 0.0011, d);
    if (a > 0) return { a, c, h: 0.0005, metal: 0.7, rough: 0.42 };
  }
  return { a: 0, c };
};

const COVER = seed => leather({ kind: 'black', wear: 0.7, cracks: 0.7, salt: 0.6, seed }), LEAVES = vellum({ text: 0, wash: 0.7 });
export default () => {
  const body = dummy();
  const habit = skirt({ body, at: [0, 1.105, 0], long: 0.88, full: 2.3, flare: 1.2, cloth: 'wool', stuff: { bend: 0.03 }, gone, seed: 3, log: false });
  const S = habit.mesh({ tris: 1800, tris2: 300, edge: 0.09, c: [0.31, 0.205, 0.095], rough: 0.92, lay: LAY.cloth, scl: 13, lining: { c: [0.17, 0.115, 0.06], rough: 0.95, lay: LAY.cloth }, wear: 0.6, damp: 0.8, slub: 1,
    dirt: { c: [0.05, 0.065, 0.045], top: 0.55, amount: 0.9 }, salt: { c: [0.7, 0.7, 0.62], at: [0.3, 0.52], amount: 0.6 }, bones: strands(CHAINS, { root: 1, hold: 0.1 }), fray: { every: 0.012, long: 0.03, wide: 0.002, c: [0.4, 0.3, 0.16] } });
  const path = stolePath({ body, neck: [0, 1.7, -0.03], foot: [0.74, 0.63], x: 0.142, wide: 0.08 });
  const gold = [0.72, 0.56, 0.24];
  let L = 0;
  for (let i = 1; i < path.length; i++) L += V.len(V.sub(path[i], path[i - 1]));
  const st = stole({ body, path, wide: 0.08, slack: 0.02, cloth: 'velvet', stuff: { bend: 0.02 }, current: [0.03, 0, -0.05], torn: { long: 0.07, wide: 0.02, seed: 4 }, log: false }).mesh({ tris: 800, tris2: 170, c: [0.27, 0.034, 0.04], rough: 0.8, lay: LAY.velvet, scl: 12, lining: { c: [0.14, 0.024, 0.026], rough: 0.9, lay: LAY.cloth }, wear: 0.7, damp: 0.7,
    art: [band({ from: 's', at: 0.034, wide: 0.005, motif: 'plain', c: gold, metal: 0.7 }), signs(L, gold)],
    fringe: { every: 0.006, long: 0.035, wide: 0.0016, c: gold, metal: 0.6 } });
  // the two turns of rope the skirt is gathered under, and the book on its cord
  const R = 0.0095, hard = [
    ...[1.112, 1.092].map((y, i) => rope(girdle({ body, over: [habit] }, y, R), R, { paint: ROPE(3 + i, { r: R }), bone: 1, k: 0.001 })),
    rope([[0.118, 1.1, 0.06], [0.135, 1.06, 0.065], [0.15, 1.0, 0.06], [0.158, 0.985, 0.05]], 0.0035, { n: 8, paint: ROPE(6, { r: 0.0035 }), bone: 1, k: 0.001 }),
    // the hymn book: boards in black leather, the leaves swollen so that the clasp no longer shuts on them
    ...[0.147, 0.191].map((x, i) => box([x, 0.92, 0.04], [0.0032, 0.068, 0.048], 0.002, { paint: COVER(4 + i), bone: 39, k: 0.001, stiff: true })),
    box([0.169, 0.92, -0.0075], [0.0245, 0.068, 0.0035], 0.003, { paint: COVER(6), bone: 39, k: 0.002, stiff: true }),
    box([0.169, 0.92, 0.042], [0.0185, 0.063, 0.044], 0.003, { paint: LEAVES, bone: 39, k: 0.001, stiff: true, bump: (x, y, z) => 0.0022 * sin(x * 900 + 3 * noise(y * 20, z * 20, 1, 3)) * smooth(0.0, 0.03, z) + 0.004 * noise(x * 30, y * 14, z * 14, 5), amp: 0.007 }),
    ...[0.955, 0.885].map(y => box([0.169, y, 0.09], [0.0265, 0.0065, 0.0028], 0.0012, { paint: brass({ green: 0.75, brown: 0.6, polish: 0.2, seed: 3 }), bone: 39, k: 0.001, stiff: true })),
  ];
  const H = make(new Group(hard), { h: 0.003, tris: 560, tris2: 120, hue: 0, name: 'girdle and book' });
  // the tail of the veil: one long wet end, hung from under the veil's hem
  const tail = banner({ body, over: [habit], from: [-0.06, 1.6, -0.205], to: [0.06, 1.6, -0.205], long: 1.12, rings: 3, slack: 0.045, cloth: 'wool', stuff: { bend: 0.03 }, torn: { long: 0.4, wide: 0.04, holes: 5, size: 0.025, seed: 7 }, levels: 2, log: false })
    .mesh({ tris: 360, tris2: 90, edge: 0.12, c: [0.065, 0.095, 0.085], rough: 0.9, lay: LAY.cloth, scl: 14, lining: { c: [0.035, 0.05, 0.045], rough: 0.95, lay: LAY.cloth }, wear: 0.5, damp: 0.95,
      bones: strands([[[3, [0, 1.62, -0.15]], [55, P(55)], [56, P(56)], [57, P(57)], [58, P(58)]]], {}) });
  return [S, st, H, tail];
};
export const bones = B;
