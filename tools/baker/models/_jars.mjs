// Jars of lamp oil that pilgrims set down before the saints of the Shoal: a tall one with two ears, a jug with a cork in it, a wide pot with a dipper's worth
// left. Whole they are sho_jars (env_shoal2.mjs), in pieces x_jars (brk_shoal.mjs).
import { Group, V, ball, clamp, drum, fbm, lathe, noise, ring, rope, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { LAY } from './_parts.mjs';
const { sin, abs, max, atan2 } = Math;

// glazed above, bare clay below, and the glaze has run
export const DRY = { c: [0.55, 0.3, 0.19], rough: 0.93, lay: LAY.plaster, scl: 6, tone: (x, y, z) => 0.75 + 0.5 * noise(x * 45, y * 45, z * 45, 3) };
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// P(p) → [how high on the jar (0 to 1), which side]
const ware = (P, s, hue) => ({
  c: [1, 1, 1], rough: 0.36, lay: LAY.plaster, scl: 3.2,
  tone: (x, y, z) => {
    const [t, a] = P([x, y, z]), n = noise(x * 9, y * 9, z * 9, s), run = 0.5 - 0.1 * noise(a * 2.2, s, 3, 5) - 0.26 * smooth(0.52, 0.86, noise(a * 5.5 + s, 7, s, 9)), k = smooth(run - 0.012, run + 0.012, t);
    const clay = [0.4, 0.205, 0.125].map(v => v * (0.72 + 0.55 * n) * (1 - 0.35 * smooth(0.18, 0, t))), thick = smooth(run + 0.12, run, t); // darkest where it has gathered
    let g = hue.map(v => v * (0.75 + 0.6 * n) * (1 - 0.4 * thick));
    const line = max(smooth(0.014, 0.007, abs(t - 0.79)), smooth(0.016, 0.008, abs(t - 0.68 - 0.028 * sin(a * 8 + s))), smooth(0.012, 0.006, abs(t - 0.58)));
    g = lerp3(g, [0.56, 0.5, 0.37], 0.85 * line * k);
    return lerp3(clay, g, k);
  },
});
const LINEN = { c: [0.47, 0.41, 0.3], rough: 0.95, lay: LAY.cloth, scl: 6, tone: (x, y, z) => 0.75 + 0.5 * fbm(x * 9, y * 9, z * 9, 3, 5) }, CORD = { c: [0.24, 0.17, 0.1], rough: 0.95, lay: LAY.rope, scl: 12 };
const CORK = { c: [0.4, 0.28, 0.17], rough: 0.95, lay: LAY.wood, scl: 9, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 80, y * 80, z * 80, 4) }, OIL = { c: [0.05, 0.034, 0.012], rough: 0.06, lay: LAY.slime, scl: 3 };
export const JARS = [
  { // two ears, a mouth tied over with linen
    at: [0, 0, 0], H: 0.78, hue: [0.055, 0.27, 0.25], s: 3, tris: 1700, pieces: [[0.3, 5], [0.52, 6]],
    line: [[0.03, 0.03], [0.1, 0.02], [0.13, 0.1], [0.205, 0.32], [0.222, 0.44], [0.19, 0.56], [0.1, 0.65], [0.078, 0.7], [0.1, 0.77]],
    more: (C, m) => [0, 1].map(i => { const q = i ? -1 : 1, d = V.norm([0.9 * q, 0, 0.42 * q]); return rope([V.add(C, V.mad([0, 0.72, 0], d, 0.085)), V.add(C, V.mad([0, 0.735, 0], d, 0.17)), V.add(C, V.mad([0, 0.65, 0], d, 0.2)), V.add(C, V.mad([0, 0.55, 0], d, 0.185))], 0.017, { k: 0.014, n: 5, paint: m }); }),
  },
  { // a jug with a cork in it
    at: [0.43, 0, 0.11], H: 0.52, hue: [0.2, 0.13, 0.05], s: 8, tris: 1300, pieces: [[0.24, 5]],
    line: [[0.03, 0.025], [0.12, 0.02], [0.16, 0.09], [0.195, 0.2], [0.18, 0.31], [0.1, 0.4], [0.055, 0.44], [0.07, 0.5]],
    more: (C, m) => { const d = V.norm([0.6, 0, -0.8]); return [rope([V.add(C, V.mad([0, 0.47, 0], d, 0.06)), V.add(C, V.mad([0, 0.485, 0], d, 0.15)), V.add(C, V.mad([0, 0.4, 0], d, 0.19)), V.add(C, V.mad([0, 0.29, 0], d, 0.175))], 0.016, { k: 0.014, n: 5, paint: m })]; },
  },
  { // a wide pot with a dipper's worth left in it
    at: [0.12, 0, 0.42], H: 0.3, hue: [0.06, 0.17, 0.28], s: 13, tris: 1000, pieces: [[0.15, 5]],
    line: [[0.03, 0.025], [0.1, 0.02], [0.15, 0.08], [0.175, 0.16], [0.165, 0.23], [0.135, 0.265], [0.145, 0.295]],
    more: () => [],
  },
];
const glaze = j => ware(p => [(p[1] - j.at[1]) / j.H, atan2(p[0] - j.at[0], p[2] - j.at[2])], j.s, j.hue);
const jar = j => lathe(j.at, j.line, [0.019, 0.013, 0.014], { paint: glaze(j), warp: (a, y) => 0.004 * sin(a * 2 + j.s) * smooth(0.05, 0.2, y) });
export const LID = [ball([0, 0.783, 0], [0.108, 0.035, 0.108], { paint: LINEN }), lathe([0, 0, 0], [[0.112, 0.775], [0.1, 0.735], [0.092, 0.71], [0.118, 0.665]], 0.008, { paint: LINEN, warp: a => 0.009 * sin(a * 7) }), ring([0, 0.712, 0], 0.099, 0.011, { paint: CORD })];
export const STOP = drum([0.43, 0.505, 0.11], 0.052, 0.035, 0.01, { paint: CORK }), POOL = drum([0.12, 0.185, 0.42], 0.158, 0.006, 0.003, { paint: OIL });
export const made = JARS.map(j => [jar(j), j.more(j.at, glaze(j))]);
// weed and lime where they stand in the wet
const age = v => {
  const [x, y, z] = v.p, w = smooth(0.17, 0.0, y + 0.13 * fbm(x * 9, y * 9, z * 9, 3, 21)), e = clamp(v.edge * 1.3) * 0.5;
  v.rough += (0.9 - v.rough) * w;
  v.c = v.c.map((c, i) => { c = c * (1 - 0.55 * w) + [0.05, 0.085, 0.04][i] * 0.55 * w; return c + ([0.5, 0.33, 0.22][i] - c) * e; });
};
export const one = (s, h, tris, others = [], o = {}) => make(new Group([s]), { h, tris, tris2: 0, ao: 0.6, touch: age, shade: new Group([others]), log: false, ...o });
export const cluster = () => make(new Group([made, LID, STOP, POOL]), { name: 'sho_jars', h: 0.014, tris: 2600, tris2: 620, ao: 0.6, touch: age });
