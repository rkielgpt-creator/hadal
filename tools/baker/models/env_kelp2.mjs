// More of the Long Kelp: a loom, a house hung in a stalk, sponges, and the flower at the bottom of the forest.
import { Group, V, TAU, ball, bar, box, cut, drum, fbm, lathe, lerp, limb, noise, plate, ring, rope, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { distant } from '../far.mjs';
const { sin, cos, abs, max, PI } = Math;
const WOOD = 10, KELP = 13, ROPE = 14, SKIN = 7, REEF = 9, LEAF = 30, MEMBRANE = 33;
const mottled = s => (x, y, z) => 0.8 + 0.45 * fbm(x * 1.7, y * 1.7, z * 1.7, 3, s);
const STALK = { c: [0.23, 0.2, 0.09], rough: 0.62, soft: 0.1, lay: KELP, scl: 2, tone: mottled(3), amp: 0.02, bump: (x, y, z) => 0.014 * fbm(x * 5, y * 1.6, z * 5, 2, 4) };
const DRIFT = { c: [0.38, 0.32, 0.23], rough: 0.82, lay: WOOD, scl: 2.2, tone: mottled(8) };
const HEMP = { c: [0.44, 0.38, 0.22], rough: 0.92, lay: ROPE, scl: 5 };
const M = {};
// The flower. Petals open flat on the floor and the throat of it is lit
{
  const petals = [], G1 = { c: [0.56, 0.1, 0.36], rough: 0.4, soft: 0.8, lay: MEMBRANE, scl: 2 };
  for (const [n, len, rise, off, w] of [[9, 2.5, 0.35, 0, 0.62], [8, 1.75, 1.05, 0.35, 0.5], [6, 1.05, 1.5, 0.1, 0.36]]) for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU + 0.08 * noise(i, n, 1), f = (u, v) => { const t = 0.12 + v * 0.98, r = len * (0.14 + 0.86 * t), s = (u - 0.5) * 2 * w * Math.pow(sin(PI * Math.min(0.97, 0.12 + v * 0.86)), 0.7), y = 0.18 + rise * sin(t * 1.9) - 0.32 * t * t * (rise < 0.5 ? 0.6 : 0.2) + 0.2 * (u - 0.5) ** 2 * 4 * w + 0.05 * sin(v * 9 + i) * abs(u - 0.5); return [sin(a) * r + cos(a) * s, y, cos(a) * r - sin(a) * s]; };
    petals.push(sheet(5, 8, f, (u, v, s) => { const e = smooth(0.25, 0.5, abs(u - 0.5)), k = smooth(0.35, 1, v), vein = smooth(0.8, 1, cos((u - 0.5) * 24)); return { c: [lerp(0.3, 0.86, k) * (s ? 0.65 : 1), lerp(0.05, 0.3, k * k), lerp(0.24, 0.52, k)], rough: 0.42, soft: 0.85, glow: (s ? 0.05 : 0.16) * (1 - v) + 0.32 * e * k + 0.16 * vein * (1 - k), ao: 0.45 + 0.55 * v, lay: MEMBRANE, scl: 2 }; }, 0.018));
  }
  const heart = make(new Group([
    lathe([0, 0, 0], [[0.62, 0], [0.4, 0.3], [0.52, 0.62]], 0.09, { warp: a => 0.05 * cos(a * 9), reach: 0.08, paint: G1 }), ball([0, 0.36, 0], [0.4, 0.14, 0.4], { k: 0.05, paint: { c: [1, 0.85, 0.35], rough: 0.4, glow: 1, lay: REEF, scl: 5 } }),
    Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 0.09 * Math.sqrt(i) + 0.03, h = 1.05 + 0.3 * noise(i, 3, 2); return [rope([[sin(a) * r, 0.35, cos(a) * r], [sin(a) * r * 1.5, h * 0.65, cos(a) * r * 1.5], [sin(a) * r * 2.6, h, cos(a) * r * 2.6]], [0.026, 0.018, 0.014], { n: 5, k: 0.01, paint: { ...G1, c: [0.75, 0.8, 0.35], glow: 0.35 } }), ball([sin(a) * r * 2.6, h + 0.03, cos(a) * r * 2.6], 0.055, { k: 0.01, paint: { c: [0.95, 1, 0.45], rough: 0.4, glow: 1 } })]; }),
  ]), { name: 'kel_bloom heart', h: 0.024, tris: 1900, tris2: 420, ao: 0.4 });
  M.kel_bloom = () => join(heart, petals);
}
// The loom, with a length on it that nobody has cut down
{
  const post = (x, z) => limb([x, -0.15, z], [x * 0.96, 2.5, z * 0.4], [[0, 0.085], [1, 0.06]], { paint: DRIFT });
  const frame = make(new Group([
    [-1.25, 1.25].map(x => [post(x, 0.5), post(x, -0.5), bar([x, 0.55, 0.42], [x, 0.55, -0.42], 0.045, 0.045, { paint: DRIFT })]), bar([-1.55, 2.42, 0], [1.55, 2.42, 0], 0.085, 0.085, { paint: DRIFT }), bar([-1.5, 0.62, 0.36], [1.5, 0.62, 0.36], 0.09, 0.09, { paint: DRIFT }), bar([-1.35, 1.55, 0.1], [1.35, 1.55, 0.1], 0.03, 0.03, { paint: DRIFT }),
    Array.from({ length: 8 }, (_, i) => { const x = -0.98 + i * 0.28; return ball([x, 0.12 + 0.03 * (i % 2), -0.02], [0.055, 0.085, 0.055], { paint: { c: [0.42, 0.42, 0.4], rough: 0.9, lay: 0, scl: 5 } }); }),
    limb([1.75, 0.16, 0.7], [1.75, 0.5, 0.7], [[0, 0.27], [0.8, 0.3], [1, 0.26]], { paint: { ...HEMP, amp: 0.015, bump: (x, y) => 0.012 * sin(y * 80) } }), [[1.68, 0.56, 0.66, 0.12], [1.85, 0.58, 0.78, 0.11]].map(([x, y, z, r], i) => ball([x, y, z], r, { paint: { ...HEMP, c: i ? [0.6, 0.18, 0.3] : [0.4, 0.62, 0.2] } })),
  ]), { name: 'kel_loom frame', h: 0.03, tris: 1700, tris2: 420, ao: 0.4 });
  const f = (u, v) => [lerp(-1.02, 1.02, u), lerp(2.36, 0.68, v), 0.09 + 0.24 * v + 0.035 * sin(u * 7 + v * 3)], done = v => smooth(0.3, 0.36, v);
  // finished below, bare threads above. The pattern is a stair going down
  M.kel_loom = () => join(frame, sheet(26, 22, f, (u, v) => { const i = Math.floor(u * 13), j = Math.floor(v * 16), step = (i + j) % 5 === 0 || abs(i - 6) + abs(j - 10) < 3, d = done(v); return { c: d > 0.5 ? (step ? [0.6, 0.47, 0.24] : j % 4 === 0 ? [0.42, 0.16, 0.2] : [0.2, 0.25, 0.14]) : [0.5, 0.47, 0.33], rough: 0.9, soft: 0.5, glow: step && d > 0.5 ? 0.1 : 0, lay: 5, scl: 5 }; }, 0.02), Array.from({ length: 8 }, (_, i) => sheet(1, 3, (u, v) => [-0.98 + i * 0.28 + (u - 0.5) * 0.02, lerp(0.7, 0.2, v), lerp(0.33, -0.02, v)], () => ({ c: [0.5, 0.47, 0.33], rough: 0.9, lay: ROPE, scl: 5 }), 0.01)));
}
// a house woven round a stalk, with a lamp in it and the ladder drawn up
M.kel_nest = () => make(new Group([
  rope([[0, -1.1, 0], [0.04, 0.3, 0.02], [-0.03, 1.6, 0], [0.02, 2.5, 0.03]], [0.13, 0.26, 0.26, 0.13], { n: 10, paint: STALK }),
  lathe([0, 0, 0], [[0.35, -0.85], [1.05, -0.45], [1.32, 0.3], [1.1, 1.1], [0.6, 1.65], [0.25, 1.95]], 0.085, { paint: { ...HEMP, amp: 0.035, bump: (x, y, z) => { const a = Math.atan2(x, z) * 14; return 0.026 * sin(a + (Math.floor(y / 0.11) % 2) * PI) * sin(y * 28.5); }, tone: (x, y, z) => 0.8 + 0.35 * noise(x * 4, y * 8, z * 4, 5) } }),
  cut(ball([0, 0.35, 1.25], [0.42, 0.56, 0.5], { k: 0.04, paint: { ...HEMP, c: [0.6, 0.42, 0.18], glow: 0.2 } })), ring([0, 0.35, 1.22], 0.47, 0.055, { to: [0, 0.1, 1], paint: STALK }), ball([0.05, 0.25, 0.4], [0.2, 0.24, 0.2], { paint: { c: [0.98, 0.9, 0.4], rough: 0.3, glow: 1 } }), drum([0, -0.35, 0], 1, 0.05, 0.02, { paint: DRIFT }),
  [-0.2, 0.2].map(x => rope([[x, -0.4, 1.15], [x, -1.3, 1.32], [x, -2, 1.25]], 0.018, { n: 6, paint: HEMP })), [0, 1, 2, 3, 4].map(i => bar([-0.22, -0.65 - i * 0.29, 1.21 + 0.03 * i], [0.22, -0.65 - i * 0.29, 1.21 + 0.03 * i], 0.022, 0.022, { paint: DRIFT })),
  [[-0.45, 1.09], [-0.1, 1.24], [0.95, 1.2], [1.3, 0.98], [1.62, 0.68]].map(([y, r]) => ring([0, y, 0], r, 0.05, { k: 0.03, paint: DRIFT })), Array.from({ length: 9 }, (_, i) => { const a = 0.35 + i * 0.698; return rope([[sin(a) * 1.07, -0.48, cos(a) * 1.07], [sin(a) * 1.38, 0.3, cos(a) * 1.38], [sin(a) * 1.16, 1.1, cos(a) * 1.16], [sin(a) * 0.62, 1.68, cos(a) * 0.62]], 0.04, { n: 8, k: 0.03, paint: DRIFT }); }), [0.7, 2.5, 4.4].map(a => rope([[sin(a) * 1.1, 1, cos(a) * 1.1], [sin(a) * 0.5, 1.9, cos(a) * 0.5], [0.03, 2.45, 0.05]], 0.022, { n: 6, paint: HEMP })),
]), { name: 'kel_nest', h: 0.04, tris: 4600, tris2: 900, ao: 0.6 });
// barrel sponges, tall enough to stand in
M.kel_sponge = () => make(new Group([[0, 0, 1], [1.05, 0.25, 0.72], [0.35, 0.95, 0.5], [-0.75, 0.6, 0.42]].map(([x, z, s], i) => lathe([x, -0.1, z], [[0.34 * s, 0], [0.55 * s, 0.7 * s], [0.6 * s, 1.5 * s], [0.46 * s, 2.15 * s]], 0.1 * s, { k: 0.08, reach: 0.12, warp: a => 0.085 * s * cos(a * 9 + i), paint: { c: [[0.5, 0.26, 0.4], [0.62, 0.42, 0.24], [0.44, 0.3, 0.5], [0.6, 0.34, 0.3]][i], rough: 0.85, soft: 0.3, lay: REEF, scl: 2.4, tone: (a, y, c) => 0.62 + 0.55 * smooth(0, 2 * s, y), glow: (a, y) => 0.22 * smooth(1.7 * s, 2.15 * s, y) } }))), { name: 'kel_sponge', h: 0.036, tris: 3400, tris2: 680, ao: 0.6 });
// how far off each of them takes its far version, as its kit has it
const lod = { kel_bloom: 18, kel_loom: 14, kel_nest: 20, kel_sponge: 14 };
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, distant(f(), { name: k, lod: lod[k] })]));
